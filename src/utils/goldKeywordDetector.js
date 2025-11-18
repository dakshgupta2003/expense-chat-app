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
  'investment',
  'invest',
  'returns',
  'gold price',
  'gold rate',
  'gold trend',
  'paytm gold',
  'digital gold',
  'gold performance',
  'gold roi',
  'gold investment',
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
  
  // Check for exact keyword matches
  const hasKeyword = GOLD_KEYWORDS.some(keyword => 
    lowerMessage.includes(keyword)
  );
  
  // Additional pattern matching for investment queries
  const investmentPatterns = [
    /how (is|are) gold/i,
    /gold (doing|performing|trending)/i,
    /show.*gold/i,
    /gold.*price/i,
    /gold.*trend/i,
    /gold.*chart/i,
    /(gold|jewellery|jewelry).*return/i,
    /invest.*gold/i,
    /gold.*investment/i
  ];
  
  const hasPattern = investmentPatterns.some(pattern => 
    pattern.test(lowerMessage)
  );
  
  return hasKeyword || hasPattern;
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
 * Generate a contextual message for gold-related queries
 * @param {string} userMessage - User's original message
 * @returns {string} Contextual response text
 */
export const getGoldContextMessage = (userMessage) => {
  const lowerMessage = userMessage.toLowerCase();
  
  if (lowerMessage.includes('price') || lowerMessage.includes('rate')) {
    return "Here's the current Paytm Gold price trend for 2025:";
  }
  
  if (lowerMessage.includes('investment') || lowerMessage.includes('invest')) {
    return "📊 Here's how Paytm Gold has been performing as an investment in 2025:";
  }
  
  if (lowerMessage.includes('return') || lowerMessage.includes('profit')) {
    return "💰 Check out the gold price returns and trends for 2025:";
  }
  
  if (lowerMessage.includes('trend') || lowerMessage.includes('chart')) {
    return "📈 Here's the Paytm Gold price trend for the year 2025:";
  }
  
  // Default message
  return "Here's the latest Paytm Gold price information:";
};

export default {
  detectGoldIntent,
  getGoldIntentConfidence,
  getGoldContextMessage
};

