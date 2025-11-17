/**
 * Parse AI chat responses to extract spending data for visualization
 * Enhanced with display intent recognition
 */

/**
 * Detect visualization type from text hints
 * @param {string} text - AI response text
 * @returns {string|null} Detected visualization type
 */
export const detectVisualizationType = (text) => {
  if (!text) return null;
  
  // Check for explicit visualization mentions
  if (/pie\s*chart/i.test(text)) return 'pie_chart';
  if (/bar\s*chart|bar\s*graph/i.test(text)) return 'bar_chart';
  if (/distribution|breakdown/i.test(text)) return 'mixed';
  if (/(top|merchants?|vendors?|where.*money.*go)/i.test(text)) return 'pie_chart';
  if (/timeline|chronological|recent|latest/i.test(text)) return 'timeline';
  if (/(total|count|summary|statistics)/i.test(text)) return 'summary_card';
  
  return 'default';
};

/**
 * Extract spending data from text response
 * @param {string} text - AI response text
 * @returns {Object} Parsed spending data
 */
export const parseSpendingData = (text) => {
  if (!text) return null;

  // Check if this is a spending-related response
  const hasSpendingKeywords = /spending|expense|transaction|purchase|paid|cost|category|categories|merchant/i.test(text);
  if (!hasSpendingKeywords) return null;
  
  // 🆕 Detect visualization type from text
  const visualizationType = detectVisualizationType(text);

  const data = {
    categories: [],
    transactions: [],
    merchants: [],  // 🆕 For merchant-based visualizations
    summary: {
      totalAmount: 0,
      transactionCount: 0,
      dateRange: null,
    },
    visualizationType,  // 🆕 Include detected visualization type
  };

  // Extract transaction count
  const countMatch = text.match(/(\d+)\s+transactions?/i);
  if (countMatch) {
    data.summary.transactionCount = parseInt(countMatch[1]);
  }

  // Extract date range - handle "between X and Y" format
  const dateRangeMatch1 = text.match(/between\s+(\d+[a-z]*\s+[A-Za-z]+\s+\d+)\s+and\s+(\d+[a-z]*\s+[A-Za-z]+\s+\d+)/i);
  const dateRangeMatch2 = text.match(/from\s+([A-Za-z]+\s+\d+[a-z]*)\s+to\s+([A-Za-z]+\s+\d+[a-z]*,?\s*\d*)/i);
  
  if (dateRangeMatch1) {
    data.summary.dateRange = {
      start: dateRangeMatch1[1],
      end: dateRangeMatch1[2],
    };
  } else if (dateRangeMatch2) {
    data.summary.dateRange = {
      start: dateRangeMatch2[1],
      end: dateRangeMatch2[2],
    };
  }

  // 🆕 Extract merchant-based data: "1. **Merchant Name** - ₹X,XXX (XX%)"
  const merchantRegex = /\d+\.\s*\*\*([^*]+)\*\*\s*[-–]\s*₹([\d,]+)\s*(?:\((\d+(?:\.\d+)?)%\))?/gi;
  let merchantMatch;
  const colors = ['#ef4444', '#f97316', '#eab308', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#06b6d4', '#84cc16'];
  let colorIndex = 0;
  
  while ((merchantMatch = merchantRegex.exec(text)) !== null) {
    const merchantName = merchantMatch[1].trim();
    const amount = parseInt(merchantMatch[2].replace(/,/g, ''));
    const percentage = merchantMatch[3] ? parseFloat(merchantMatch[3]) : null;
    
    data.merchants.push({
      name: merchantName,
      amount,
      percentage,
      formattedAmount: `₹${merchantMatch[2]}`,
      color: colors[colorIndex % colors.length],
    });
    
    // Also add to categories for pie chart
    data.categories.push({
      name: merchantName,
      amount,
      percentage: percentage || 0,
      color: colors[colorIndex % colors.length],
    });
    
    colorIndex++;
  }

  // Extract numbered list transactions: "1. **₹X,XXX** - Date"
  const numberedListRegex = /\d+\.\s*\*\*₹([\d,]+)\*\*\s*-\s*(\d+[a-z]*\s+[A-Za-z]+\s+\d+)/gi;
  let listMatch;
  
  while ((listMatch = numberedListRegex.exec(text)) !== null) {
    const amount = parseInt(listMatch[1].replace(/,/g, ''));
    const date = listMatch[2];
    
    data.transactions.push({
      amount,
      date,
      formattedAmount: `₹${listMatch[1]}`,
      color: colors[colorIndex % colors.length],
    });
    
    colorIndex++;
  }

  // If we found numbered transactions, create category data from them
  if (data.transactions.length > 0) {
    // Group by size for categories
    const sortedTransactions = [...data.transactions].sort((a, b) => b.amount - a.amount);
    
    sortedTransactions.forEach((tx, index) => {
      let categoryName;
      if (index === 0 && tx.amount > 50000) {
        categoryName = 'Major Purchase';
      } else if (tx.amount > 15000) {
        categoryName = 'Significant Expense';
      } else if (tx.amount > 5000) {
        categoryName = 'Moderate Spending';
      } else {
        categoryName = 'Small Transaction';
      }
      
      // Check if category exists
      const existingCategory = data.categories.find(c => c.name === categoryName);
      if (existingCategory) {
        existingCategory.amount += tx.amount;
      } else {
        data.categories.push({
          name: categoryName,
          amount: tx.amount,
          color: tx.color,
          percentage: 0,
        });
      }
    });
  } else {
    // Fallback: Look for category-based format
    const categoryPatterns = [
      { regex: /\*\*Major Purchase:\*\*[^₹]*₹([\d,]+)/i, name: 'Major Purchase', color: '#ef4444' },
      { regex: /\*\*Significant Expenses?:\*\*[^₹]*₹([\d,]+)/i, name: 'Significant Expenses', color: '#f97316' },
      { regex: /\*\*Moderate Spending:\*\*[^₹]*₹([\d,]+)/i, name: 'Moderate Spending', color: '#eab308' },
      { regex: /\*\*Miscellaneous[^:]*:\*\*[^₹]*₹([\d,]+)/i, name: 'Miscellaneous', color: '#3b82f6' },
    ];

    categoryPatterns.forEach(({ regex, name, color }) => {
      const match = text.match(regex);
      if (match) {
        const amount = parseInt(match[1].replace(/,/g, ''));
        data.categories.push({
          name,
          amount,
          color,
          percentage: 0,
        });
      }
    });

    // Extract individual transactions with "on Date" format
    const transactionRegex = /₹([\d,]+)\s+on\s+(\d+[a-z]*\s+[A-Za-z]+)/gi;
    let txMatch;
    while ((txMatch = transactionRegex.exec(text)) !== null) {
      const amount = parseInt(txMatch[1].replace(/,/g, ''));
      const date = txMatch[2];
      data.transactions.push({
        amount,
        date,
        formattedAmount: `₹${txMatch[1]}`,
      });
    }
  }

  // 🆕 Extract total amount mentioned in text
  const totalAmountRegex = /total(?:\s+spent)?[:\s]+₹([\d,]+)/gi;
  const totalMatch = totalAmountRegex.exec(text);
  if (totalMatch) {
    data.summary.totalAmount = parseInt(totalMatch[1].replace(/,/g, ''));
  }

  // Calculate total and percentages if not already set
  const totalExtracted = data.categories.reduce((sum, cat) => sum + cat.amount, 0);
  
  if (totalExtracted > 0) {
    // Only recalculate percentages if not already set by merchant parsing
    data.categories.forEach(cat => {
      if (!cat.percentage || cat.percentage === 0) {
        cat.percentage = parseFloat(((cat.amount / totalExtracted) * 100).toFixed(1));
      }
    });
    
    // Set total if not already set
    if (data.summary.totalAmount === 0) {
      data.summary.totalAmount = totalExtracted;
    }
  }

  // Return null if no meaningful data was extracted
  if (data.categories.length === 0 && data.transactions.length === 0 && data.merchants.length === 0) {
    return null;
  }

  // 🆕 Add metadata for better visualization decisions
  data.metadata = {
    hasMerchants: data.merchants.length > 0,
    hasTransactions: data.transactions.length > 0,
    hasCategories: data.categories.length > 0,
    preferredVisualization: visualizationType,
  };

  return data;
};

/**
 * Format amount to Indian currency format
 * @param {number} amount 
 * @returns {string}
 */
export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
};

/**
 * Check if message has visualizable data
 * @param {string} text 
 * @returns {boolean}
 */
export const hasVisualizableData = (text) => {
  const data = parseSpendingData(text);
  return data !== null && (data.categories.length > 0 || data.transactions.length > 0 || data.merchants.length > 0);
};

/**
 * 🆕 Extract merchant aggregation data from response
 * Specifically for top merchants queries
 * @param {string} text 
 * @returns {Object|null}
 */
export const parseMerchantAggregation = (text) => {
  if (!text) return null;
  
  const data = parseSpendingData(text);
  if (!data || data.merchants.length === 0) return null;
  
  return {
    merchants: data.merchants,
    total: data.summary.totalAmount,
    visualizationType: 'pie_chart',
  };
};

/**
 * 🆕 Check if response is about merchant spending
 * @param {string} text 
 * @returns {boolean}
 */
export const isMerchantQuery = (text) => {
  return /merchant|vendor|shop|store|where.*spent|where.*money.*go|top.*paid/i.test(text);
};

