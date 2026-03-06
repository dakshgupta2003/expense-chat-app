/**
 * Gold Investment Keyword Detector
 * Detects if a user message is asking about gold, jewellery, or investment
 */

/**
 * Keywords that indicate gold/investment intent
 */
const GOLD_KEYWORDS = [
  'gold',
  'sona',
  'jewellery',
  'jewelry',
  'jewel',
  'gold price',
  'gold rate',
  'gold trend',
  'gold trends',
  'paytm gold',
  'digital gold',
  'gold performance',
  'gold roi',
  'gold investment',
  'invest in gold',
  'gold returns',
  'precious metal',
  'commodity',
  'bullion'
];

/**
 * Check if a message contains gold/investment related keywords
 * @param {string} message - User's message
 * @returns {boolean} True if gold-related intent detected
 */
export const detectGoldIntent = (message) => {
  if (!message || typeof message !== 'string') {
    return false;
  }

  const lowerMessage = message.toLowerCase().trim();
  
  // ❌ Exclude expense/spending queries FIRST - even if they mention "gold"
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
    'खर्च', // Hindi: expense
    'खर्चे', // Hindi: expenses
    'लेनदेन' // Hindi: transaction
  ].some(keyword => lowerMessage.includes(keyword));
  
  if (isExpenseQuery) {
    console.log('🚫 Expense query detected - NOT triggering Gold chart');
    return false;
  }
  
  // Check for exact keyword matches
  const hasKeyword = GOLD_KEYWORDS.some(keyword => 
    lowerMessage.includes(keyword)
  );
  
  // Additional pattern matching for gold-specific queries (must include "gold")
  const investmentPatterns = [
    /how (is|are) gold/i,
    /gold (doing|performing|trending)/i,
    /show.*gold/i,
    /show me.*gold/i,
    /show.*gold.*trend/i,
    /gold.*price/i,
    /gold.*trend/i,
    /gold.*trends/i,
    /gold.*chart/i,
    /(gold|jewellery|jewelry).*return/i,
    /invest.*gold/i,
    /gold.*investment/i,
    /gold.*invest/i,
    /benefits.*gold/i,
    /gold.*benefits/i,
    /paytm gold/i,
    /paytm.*gold.*trend/i,
    /paytm.*gold.*price/i,
    /paytm.*gold.*rate/i
  ];
  
  const hasPattern = investmentPatterns.some(pattern => 
    pattern.test(lowerMessage)
  );
  
  // Also check if message contains both "show" and "gold" (for queries like "show me gold trends")
  const hasShowAndGold = lowerMessage.includes('show') && lowerMessage.includes('gold');
  
  // Check if message contains "paytm gold" with trend/price keywords
  const hasPaytmGoldWithTrend = lowerMessage.includes('paytm') && 
                                 lowerMessage.includes('gold') && 
                                 (lowerMessage.includes('trend') || 
                                  lowerMessage.includes('price') || 
                                  lowerMessage.includes('rate') ||
                                  lowerMessage.includes('chart') ||
                                  lowerMessage.includes('performance'));
  
  return hasKeyword || hasPattern || hasShowAndGold || hasPaytmGoldWithTrend;
};

/**
 * Get confidence level of gold intent (0-1)
 * @param {string} message - User's message
 * @returns {number} Confidence score
 */
export const getGoldIntentConfidence = (message) => {
  if (!message || typeof message !== 'string') {
    return 0;
  }

  const lowerMessage = message.toLowerCase().trim();
  let score = 0;
  
  // Count keyword matches
  const keywordMatches = GOLD_KEYWORDS.filter(keyword => 
    lowerMessage.includes(keyword)
  ).length;
  
  // Higher confidence for multiple keyword matches
  if (keywordMatches > 0) {
    score = Math.min(keywordMatches * 0.3, 1.0);
  }
  
  // Boost confidence for specific phrases
  if (lowerMessage.includes('gold price') || lowerMessage.includes('gold rate')) {
    score = Math.max(score, 0.9);
  }
  
  if (lowerMessage.includes('gold trend') || lowerMessage.includes('gold chart')) {
    score = Math.max(score, 0.95);
  }
  
  return score;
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
 * Generate a contextual message for gold-related queries
 * @param {string} userMessage - User's original message
 * @returns {Object} {message: string, showChart: boolean, showSteps: boolean}
 */
export const getGoldContextMessage = (userMessage) => {
  const lowerMessage = userMessage.toLowerCase();
  const isHowTo = isHowToInvestQuery(userMessage);
  
  // If asking "how to invest", return steps (no chart)
  if (isHowTo && (lowerMessage.includes('invest') || lowerMessage.includes('paytm gold') || lowerMessage.includes('gold'))) {
    return {
      message: "**Steps to Start a Paytm Gold SIP**\n\n**1. Access the Gold Section:**\n- Open the Paytm App on your smartphone.\n- In the search bar, type \"Gold\" or look for the \"Gold & Silver\" icon, usually found under the 'Invest & Pay' or 'Recharge & Pay Bills' sections.\n- Tap on the \"Buy Gold\" option to enter the Gold section (powered by MMTC-PAMP).\n\n**2. Set Up the SIP:**\n- Look for the \"Start a SIP\" or \"Gold Savings Plan\" option. This option is usually located prominently near the Buy/Sell buttons.\n- **Enter Investment Amount:** Decide on the fixed amount of money you want to invest (e.g., ₹100, ₹500, or ₹2,000). This amount will be converted into digital gold at the prevailing rate on the scheduled date.\n- **Choose Frequency:** Select how often you want the SIP payment to occur:\n  • Daily\n  • Weekly\n  • Monthly (This is the most common choice)\n- **Select Date:** If you choose a monthly SIP, you will be asked to select the specific date of the month (e.g., the 5th, 10th, or 25th) when the money should be automatically deducted.",
      showChart: false,
      showSteps: true
    };
  }
  
  // For performance/trend queries, show chart
  if (lowerMessage.includes('price') || lowerMessage.includes('rate')) {
    return {
      message: "Here's the current Gold price trend for 2025:",
      showChart: true,
      showSteps: false
    };
  }
  
  if (lowerMessage.includes('return') || lowerMessage.includes('profit')) {
    return {
      message: "💰 Check out the gold price returns and trends for 2025:",
      showChart: true,
      showSteps: false
    };
  }
  
  if (lowerMessage.includes('trend') || lowerMessage.includes('trends') || lowerMessage.includes('chart')) {
    // Check if it's Paytm Gold specific
    if (lowerMessage.includes('paytm gold')) {
      return {
        message: "Here's the Paytm Gold price trend for the year 2025:",
        showChart: true,
        showSteps: false
      };
    }
    return {
      message: "Here's the Gold price trend for the year 2025:",
      showChart: true,
      showSteps: false
    };
  }
  
  // For benefits queries, also show chart
  if (lowerMessage.includes('benefit') || lowerMessage.includes('benefits') || lowerMessage.includes('advantage') || lowerMessage.includes('advantages')) {
    return {
      message: "Here's how Gold has been performing as an investment in 2025:",
      showChart: true,
      showSteps: false
    };
  }
  
  // For price/rate queries with Paytm Gold
  if ((lowerMessage.includes('price') || lowerMessage.includes('rate')) && lowerMessage.includes('paytm gold')) {
    return {
      message: "Here's the current Paytm Gold price trend for 2025:",
      showChart: true,
      showSteps: false
    };
  }
  
  // Default: show chart for general queries (including "show me gold" and "Paytm Gold" queries)
  if (lowerMessage.includes('paytm gold')) {
    return {
      message: "Here's how Paytm Gold has been performing as an investment in 2025:",
      showChart: true,
      showSteps: false
    };
  }
  
  return {
    message: "Here's how Gold has been performing as an investment in 2025:",
    showChart: true,
    showSteps: false
  };
};

export default {
  detectGoldIntent,
  getGoldIntentConfidence,
  getGoldContextMessage
};

