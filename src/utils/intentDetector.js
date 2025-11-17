/**
 * Frontend Intent Detector
 * Quick keyword-based detection to filter obvious conversational messages
 * Saves API calls for simple greetings and small talk
 */

// Intent types
export const INTENT = {
  GREETING: 'greeting',
  THANKS: 'thanks',
  GOODBYE: 'goodbye',
  HELP: 'help',
  SMALL_TALK: 'small_talk',
  DATA_QUERY: 'data_query', // Requires backend API call
};

// Conversational patterns (no ES query needed)
const PATTERNS = {
  greeting: [
    /^hi$/i,
    /^hello$/i,
    /^hey$/i,
    /^hi there$/i,
    /^hello there$/i,
    /^good morning$/i,
    /^good afternoon$/i,
    /^good evening$/i,
    /^yo$/i,
    /^sup$/i,
    /^what's up$/i,
  ],
  
  thanks: [
    /^thanks$/i,
    /^thank you$/i,
    /^thanks a lot$/i,
    /^thank you so much$/i,
    /^appreciate it$/i,
    /^thx$/i,
    /^ty$/i,
  ],
  
  goodbye: [
    /^bye$/i,
    /^goodbye$/i,
    /^see you$/i,
    /^see ya$/i,
    /^later$/i,
    /^catch you later$/i,
  ],
  
  help: [
    /what can you do/i,
    /how can you help/i,
    /help me/i,
    /^help$/i,
    /what are you/i,
    /who are you/i,
    /tell me about yourself/i,
  ],
  
  smallTalk: [
    /^how are you/i,
    /^how's it going/i,
    /^what's up/i,
    /^ok$/i,
    /^okay$/i,
    /^sure$/i,
    /^alright$/i,
    /^got it$/i,
    /^i see$/i,
  ],
};

// Data query keywords (requires ES search)
const DATA_QUERY_KEYWORDS = [
  'show', 'transaction', 'transactions', 'spent', 'spend', 'spending',
  'expense', 'expenses', 'payment', 'payments', 'money', 'paid',
  'cost', 'costs', 'total', 'amount', 'sum', 'recent', 'last',
  'this month', 'last month', 'today', 'yesterday', 'week', 'year',
  'food', 'travel', 'shopping', 'groceries', 'uber', 'merchant',
  'category', 'categories', 'top', 'highest', 'lowest', 'most',
  'how much', 'where did', 'what did', 'analysis', 'analyze',
];

/**
 * Detect user intent from message
 * @param {string} message - User's message
 * @returns {string} Intent type
 */
export const detectIntent = (message) => {
  if (!message || typeof message !== 'string') {
    return INTENT.DATA_QUERY; // Safe default
  }

  const trimmed = message.trim().toLowerCase();
  
  // Empty message
  if (!trimmed) {
    return INTENT.SMALL_TALK;
  }

  // Check greeting patterns
  for (const pattern of PATTERNS.greeting) {
    if (pattern.test(trimmed)) {
      return INTENT.GREETING;
    }
  }

  // Check thanks patterns
  for (const pattern of PATTERNS.thanks) {
    if (pattern.test(trimmed)) {
      return INTENT.THANKS;
    }
  }

  // Check goodbye patterns
  for (const pattern of PATTERNS.goodbye) {
    if (pattern.test(trimmed)) {
      return INTENT.GOODBYE;
    }
  }

  // Check help patterns
  for (const pattern of PATTERNS.help) {
    if (pattern.test(trimmed)) {
      return INTENT.HELP;
    }
  }

  // Check small talk patterns
  for (const pattern of PATTERNS.smallTalk) {
    if (pattern.test(trimmed)) {
      return INTENT.SMALL_TALK;
    }
  }

  // Check for data query keywords
  const hasDataKeyword = DATA_QUERY_KEYWORDS.some(keyword => 
    trimmed.includes(keyword.toLowerCase())
  );

  if (hasDataKeyword) {
    return INTENT.DATA_QUERY;
  }

  // Default: if message is short and no data keywords, treat as small talk
  if (trimmed.length < 20 && !hasDataKeyword) {
    return INTENT.SMALL_TALK;
  }

  // Default to data query for longer/ambiguous messages (backend AI will classify)
  return INTENT.DATA_QUERY;
};

/**
 * Get local response for conversational intents
 * @param {string} intent - Detected intent
 * @param {string} message - Original message
 * @returns {string} Response text
 */
export const getLocalResponse = (intent, message = '') => {
  const responses = {
    [INTENT.GREETING]: [
      "Hello! 👋 How can I help you with your expenses today?",
      "Hi there! 😊 Ready to explore your spending patterns?",
      "Hey! 👋 What would you like to know about your transactions?",
    ],
    
    [INTENT.THANKS]: [
      "You're welcome! 😊 Anything else I can help with?",
      "Happy to help! 💙 Need any other insights?",
      "My pleasure! ✨ Feel free to ask more questions.",
    ],
    
    [INTENT.GOODBYE]: [
      "Goodbye! 👋 Come back anytime you need expense insights!",
      "See you later! 😊 Your spending data is always here when you need it.",
      "Take care! 💙 I'll be here whenever you need me.",
    ],
    
    [INTENT.HELP]: [
      `I can help you understand your spending! Try asking:
      
📊 "Show me my transactions this month"
💰 "How much did I spend on food?"
🔍 "Show my recent expenses"
📈 "What are my top spending categories?"

Just ask naturally, and I'll find the data you need!`,
    ],
    
    [INTENT.SMALL_TALK]: [
      "I'm here to help with your expenses! Ask me about your transactions, spending patterns, or any specific category. 😊",
      "I'm doing great, thanks! 💙 Ready to analyze your spending whenever you are!",
      "All good! 😊 Want to check your recent transactions or spending insights?",
    ],
  };

  const options = responses[intent] || responses[INTENT.SMALL_TALK];
  return options[Math.floor(Math.random() * options.length)];
};

/**
 * Check if message requires backend API call
 * @param {string} message - User's message
 * @returns {boolean} True if needs API call
 */
export const requiresBackendCall = (message) => {
  const intent = detectIntent(message);
  return intent === INTENT.DATA_QUERY;
};

export default {
  detectIntent,
  getLocalResponse,
  requiresBackendCall,
  INTENT,
};

