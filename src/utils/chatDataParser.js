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

  // Extract transaction count - specifically look for "Total Transactions:" first
  // Handle markdown formatting (**, *), whitespace, and unicode spaces
  const totalTransactionsRegex = /Total[\s\u00A0\u1680\u2000-\u200B\u202F\u205F\u3000\uFEFF]+Transactions:[\s\u00A0\u1680\u2000-\u200B\u202F\u205F\u3000\uFEFF]*\*{0,2}[\s\u00A0\u1680\u2000-\u200B\u202F\u205F\u3000\uFEFF]*(\d+)/i;
  
  const countMatch = text.match(totalTransactionsRegex) ||                    // "Total Transactions:** 17" or "Total Transactions: 17"
                     text.match(/(\d+)[\s\u00A0]+total\s+transactions/i) ||  // "17 total transactions"
                     text.match(/Total:[\s\u00A0]*\*{0,2}[\s\u00A0]*(\d+)\s+transactions?/i);  // "Total:** 17 transaction(s)"
  
  if (countMatch) {
    data.summary.transactionCount = parseInt(countMatch[1]);
    console.log('✅ 📊 Extracted transaction count:', data.summary.transactionCount, 'from:', countMatch[0]);
  } else {
    console.error('❌ Could not extract transaction count!');
    console.log('🔍 Searching for "Total Transactions" in text...');
    const searchResult = text.search(/Total.*?Transactions.*?(\d+)/i);
    console.log('Search index:', searchResult);
    if (searchResult >= 0) {
      console.log('Found at position:', searchResult);
      console.log('Text around match:', text.substring(searchResult, searchResult + 50));
    }
  }

  // Extract date range - handle "between X and Y" format
  const dateRangeMatch1 = text.match(/between\s+(\d+[a-z]*\s+[A-Za-z]+\s+\d+)\s+and\s+(\d+[a-z]*\s+[A-Za-z]+\s+\d+)/i);
  const dateRangeMatch2 = text.match(/from\s+([A-Za-z]+\s+\d+[a-z]*)\s+to\s+([A-Za-z]+\s+\d+[a-z]*,?\s*\d*)/i);
  
  // 🆕 Extract month from heading like "November Merchant Transactions" or "November 2025"
  // Be more specific - look at beginning of text only (first 200 chars) to avoid matching "Mobile" etc
  const headingText = text.substring(0, 200);
  const monthYearMatch = headingText.match(/\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{4})\b/i) ||
                         headingText.match(/\b(January|February|March|April|May|June|July|August|September|October|November|December)\b/i);
  
  if (dateRangeMatch1) {
    data.summary.dateRange = {
      start: dateRangeMatch1[1],
      end: dateRangeMatch1[2],
    };
    console.log('📅 Extracted date range (format 1):', data.summary.dateRange);
  } else if (dateRangeMatch2) {
    data.summary.dateRange = {
      start: dateRangeMatch2[1],
      end: dateRangeMatch2[2],
    };
    console.log('📅 Extracted date range (format 2):', data.summary.dateRange);
  } else if (monthYearMatch) {
    // Use month/year as period
    const monthName = monthYearMatch[1];
    const year = monthYearMatch[2] || new Date().getFullYear().toString();
    data.summary.dateRange = {
      start: `${monthName} ${year}`,
      end: `${monthName} ${year}`,
    };
    console.log('📅 Extracted month/year:', data.summary.dateRange, 'from heading');
  } else {
    console.warn('⚠️ Could not extract date range or period from text');
  }

  // 🆕 Extract merchant-based data: "1. **Merchant Name** - ₹X,XXX (XX%)" OR "1. Merchant Name - ₹X.XX - Date"
  const merchantRegex = /\d+\.\s*\*\*([^*]+)\*\*\s*[-–]\s*₹([\d,]+)\s*(?:\((\d+(?:\.\d+)?)%\))?/gi;
  const plainMerchantRegex = /^\d+\.\s+([^-₹\n]+?)\s*[-–]\s*₹([\d,]+(?:\.\d+)?)\s*[-–]/gim;  // Plain text format: "1. Name - ₹X - Date"
  
  let merchantMatch;
  const colors = ['#ef4444', '#f97316', '#eab308', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#06b6d4', '#84cc16'];
  let colorIndex = 0;
  
  // First try bold format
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
  
  // If no bold format found, try plain text format: "1. Merchant Name - ₹X.XX on Date"
  if (data.merchants.length === 0) {
    while ((merchantMatch = plainMerchantRegex.exec(text)) !== null) {
      const merchantName = merchantMatch[1].trim();
      const amount = parseFloat(merchantMatch[2].replace(/,/g, ''));
      
      data.merchants.push({
        name: merchantName,
        amount,
        percentage: null,
        formattedAmount: `₹${merchantMatch[2]}`,
        color: colors[colorIndex % colors.length],
      });
      
      // Also add to categories for pie chart
      data.categories.push({
        name: merchantName,
        amount,
        percentage: 0,
        color: colors[colorIndex % colors.length],
      });
      
      colorIndex++;
    }
    console.log('🏪 Extracted merchants (plain format):', data.merchants.length, 'merchants');
  } else {
    console.log('🏪 Extracted merchants (bold format):', data.merchants.length, 'merchants');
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

  // 🆕 Extract total amount mentioned in text - prioritize specific formats
  // Try multiple patterns with flexible spacing (including unicode spaces) and optional markdown asterisks
  const totalMatch = text.match(/Total[\s\u00A0\u1680\u2000-\u200B\u202F\u205F\u3000\uFEFF]+(?:Amount[\s\u00A0\u1680\u2000-\u200B\u202F\u205F\u3000\uFEFF]+)?Spent:[\s\u00A0\u1680\u2000-\u200B\u202F\u205F\u3000\uFEFF]*\*{0,2}[\s\u00A0\u1680\u2000-\u200B\u202F\u205F\u3000\uFEFF]*₹([\d,]+(?:\.\d+)?)/i) ||        // "Total Amount Spent: ₹1,05,077.13" or "Total Amount Spent: ** ₹1,05,077.13" or "Total Amount Spent: **₹1,05,077.13**"
                     text.match(/Total[\s\u00A0\u1680\u2000-\u200B\u202F\u205F\u3000\uFEFF]+Spending:[\s\u00A0\u1680\u2000-\u200B\u202F\u205F\u3000\uFEFF]*\*{0,2}[\s\u00A0\u1680\u2000-\u200B\u202F\u205F\u3000\uFEFF]*₹([\d,]+(?:\.\d+)?)/i) ||  // "Total Spending: ₹..." with optional asterisks
                     text.match(/Total[\s\u00A0\u1680\u2000-\u200B\u202F\u205F\u3000\uFEFF]+Transactions:[\s\u00A0\u1680\u2000-\u200B\u202F\u205F\u3000\uFEFF]*\d+[^\n]*\*{0,2}[\s\u00A0\u1680\u2000-\u200B\u202F\u205F\u3000\uFEFF]*₹([\d,]+(?:\.\d+)?)/i) ||  // After "Total Transactions: 129 ₹..." with optional asterisks
                     text.match(/total(?:[\s\u00A0\u1680\u2000-\u200B\u202F\u205F\u3000\uFEFF]+spent)?:[\s\u00A0\u1680\u2000-\u200B\u202F\u205F\u3000\uFEFF]*\*{0,2}[\s\u00A0\u1680\u2000-\u200B\u202F\u205F\u3000\uFEFF]*₹([\d,]+(?:\.\d+)?)/i);                // Generic fallback with optional asterisks
  
  let explicitTotal = 0;
  if (totalMatch) {
    // Remove commas and parse as float to handle decimals
    explicitTotal = parseFloat(totalMatch[1].replace(/,/g, ''));
    data.summary.totalAmount = explicitTotal;
    console.log('✅ 💰 Extracted explicit total amount:', explicitTotal, 'from:', totalMatch[0]);
  }

  // Calculate total from categories (merchants or categories)
  const totalExtracted = data.categories.reduce((sum, cat) => sum + cat.amount, 0);
  
  if (totalExtracted > 0) {
    // Recalculate percentages based on the EXPLICIT total if available, otherwise use sum
    const baseTotal = explicitTotal > 0 ? explicitTotal : totalExtracted;
    
    data.categories.forEach(cat => {
      if (!cat.percentage || cat.percentage === 0) {
        cat.percentage = parseFloat(((cat.amount / baseTotal) * 100).toFixed(1));
      }
    });
    
    // ⚠️ IMPORTANT: Only use sum as fallback if NO explicit total was found
    // This prevents summing only the displayed merchants (e.g., first 20) instead of using the actual total
    if (data.summary.totalAmount === 0) {
      data.summary.totalAmount = totalExtracted;
      console.log('⚠️ 💰 No explicit total found, using sum of categories:', totalExtracted);
    } else if (explicitTotal > totalExtracted) {
      // Explicit total is larger than displayed categories - this is expected for merchant lists
      console.log(`ℹ️ 💰 Using explicit total (₹${explicitTotal}) instead of sum of ${data.categories.length} displayed items (₹${totalExtracted})`);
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

