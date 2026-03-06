/**
 * Detect if user query is about Nifty 50 / Paytm Money investments
 * @param {string} query - User's query text
 * @returns {boolean} True if query is about Nifty 50 / Paytm Money
 */
export const detectNifty50Intent = (query) => {
  if (!query) return false;
  
  const queryLower = query.toLowerCase();

  console.log("query is : {}", query);
  
  // STRICT: Specific Nifty 50 / Paytm Money keywords
  const specificNiftyKeywords = [
    'paytm money',
    'nifty 50',
    'nifty50',
    'nifty',
    'sensex',
    'bse',
    'nse'
  ];

  console.log("specificNiftyKeywords : {}", specificNiftyKeywords);
  
  // Check for specific Nifty keywords - MATCH WHOLE WORDS ONLY to avoid false positives
  // e.g., "konse" should NOT match "nse", "invest" should NOT match "nifty"
  const hasNiftyKeyword = specificNiftyKeywords.some(keyword => {
    // For multi-word keywords like "paytm money", use simple includes
    if (keyword.includes(' ')) {
      return queryLower.includes(keyword);
    }
    // For single words, match whole words only using word boundaries
    // \b ensures we match "nse" but not "konse", "bse" but not "abuse"
    const wordBoundaryRegex = new RegExp(`\\b${keyword}\\b`, 'i');
    return wordBoundaryRegex.test(queryLower);
  });
  console.log("hasNiftyKeyword : {}", hasNiftyKeyword);
  if (hasNiftyKeyword) return true;
  
  // INVESTMENT CONTEXT REQUIRED: Only trigger if BOTH conditions are met:
  // 1. Contains investment-related words
  // 2. Contains stock/fund keywords
  
  const investmentIntentKeywords = [
    'invest',
    'investment',
    'investing',
    'portfolio',
    'returns',
    'growth',
    'market performance',
    'trade',
    'trading'
  ];
  
  const stockFundKeywords = [
    'stock market',
    'stocks',
    'mutual fund',
    'mutual funds',
    'index fund',
    'index funds',
    'equity',
    'equity fund',
    'sip'
  ];

  console.log("investment intent keyword : {} and stockfund intent keyword : {}", investmentIntentKeywords, stockFundKeywords);
  // Must have BOTH investment intent AND stock/fund keywords
  const hasInvestmentIntent = investmentIntentKeywords.some(keyword => queryLower.includes(keyword));
  const hasStockKeyword = stockFundKeywords.some(keyword => queryLower.includes(keyword));
  console.log("hasInvestmentIntent : {} and hasStockKeyword : {}", hasInvestmentIntent, hasStockKeyword);
  // ❌ Exclude expense/spending queries even if they contain keywords
  const isExpenseQuery = [
    'expense',
    'expenses',
    'spending',
    'spent',
    'spend',
    'shopping',
    'purchase',
    'bought',
    'transaction',
    'payment',
    'खर्च',     // Hindi (Devanagari): expense
    'खर्चे',    // Hindi (Devanagari): expenses
    'लेनदेन',   // Hindi (Devanagari): transaction
    'kharcha',  // Hindi (Roman): expense/spending
    'kharche',  // Hindi (Roman): expenses
    'kharch',   // Hindi (Roman): expense (alternate spelling)
    'tag',      // Tag-based spending queries
    'tags'      // Tag-based spending queries
  ].some(keyword => queryLower.includes(keyword));
  
  if (isExpenseQuery) {
    console.log('🚫 Expense query detected - NOT triggering Nifty 50');
    return false;
  }
  
  return hasInvestmentIntent && hasStockKeyword;
};

/**
 * Check if query is asking "how to invest" (steps) vs performance/trend (chart)
 * @param {string} query - User's query text
 * @returns {boolean} True if asking for steps/how to invest
 */
export const isHowToInvestQuery = (query) => {
  if (!query) return false;
  const queryLower = query.toLowerCase();
  
  const howToKeywords = [
    'how can i',
    'how do i',
    'how to',
    'steps to',
    'way to',
    'process to',
    'guide to',
    'कैसे',
    'steps',
    'process',
    'guide'
  ];
  
  return howToKeywords.some(keyword => queryLower.includes(keyword));
};

/**
 * Generate contextual message for Nifty 50 queries
 * @param {string} query - User's query text
 * @returns {Object} {message: string, showChart: boolean, showSteps: boolean}
 */
export const getNifty50ContextMessage = (query) => {
  const queryLower = query.toLowerCase();
  const isHowTo = isHowToInvestQuery(query);
  
  // If asking "how to invest", return steps (no chart)
  if (isHowTo && (queryLower.includes('invest') || queryLower.includes('paytm money'))) {
    return {
      message: "**Steps to Start a Daily SIP with Paytm Money**\n\n**1. Choose Your Mutual Fund**\n- Open the Paytm Money App: Log in to your account.\n- Navigate to Mutual Funds: Go to the Mutual Funds section.\n- Search and Select: Use the search bar or curated lists (e.g., \"Top Performing,\" \"Index Funds\") to find the specific fund you want to invest in (e.g., a Nifty 50 Index Fund).\n- Review Details: Check the fund's NAV, returns history, and minimum SIP amount.\n\n**2. Set Up the Daily SIP**\n- Tap 'Start SIP': On the fund's details page, select the 'Start SIP' option.\n- **Enter Amount:** Input your desired daily investment amount (e.g., ₹100, ₹500). Note: Many funds have a minimum daily or monthly SIP requirement, so check the fund details.\n- **Select Frequency:** When prompted to select the frequency, choose 'Daily'.\n- **Select Start Date:** Choose the date you want your daily SIP to begin (usually the next business day).",
      showChart: false,
      showSteps: true
    };
  }
  
  // For performance/trend queries, show chart
  if (queryLower.includes('price') || queryLower.includes('value') || queryLower.includes('rate') || 
      queryLower.includes('performance') || queryLower.includes('trend') || queryLower.includes('returns') ||
      queryLower.includes('chart') || queryLower.includes('graph')) {
    return {
      message: "Here's the current Nifty 50 performance and trends:\n\n**Current Nifty 50 Status:**\n\nThe Nifty 50 index has shown strong performance with steady growth. You can see the detailed performance chart below showing monthly trends, returns, and key statistics.\n\n**Why Invest in Nifty 50?**\n\n• Track India's top 50 companies\n• Low-cost index fund options\n• Systematic Investment Plans (SIP) available\n• Potential for 12% CAGR returns",
      showChart: true,
      showSteps: false
    };
  }
  
  // Default: show chart for general queries
  return {
    message: "Here's how Nifty 50 has been performing as an investment:\n\n**Nifty 50 Performance Overview:**\n\nNifty 50 is India's benchmark stock market index representing the top 50 companies. Investing in Nifty 50 Index Funds through Paytm Money offers:\n\n• **Diversification**: Exposure to India's top 50 companies\n• **Low Cost**: Index funds have lower expense ratios\n• **Long-term Growth**: Historical CAGR of ~12%\n• **SIP Available**: Start with as low as ₹500/month",
    showChart: true,
    showSteps: false
  };
};

