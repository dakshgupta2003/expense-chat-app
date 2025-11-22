const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081';

/**
 * Transform backend transaction to frontend format
 */
const transformTransaction = (backendTxn) => {
  const category = backendTxn.tags?.tag || 'Other';
  const isDebit = backendTxn.txnIndicator === 2;
  const participant = backendTxn.participants?.find(p => p.name && p.name !== 'User') || backendTxn.participants?.[1];
  const merchant = participant?.name || 'Merchant';
  
  // Map category to frontend format (includes emoji versions)
  const categoryMap = {
    // Emoji versions (most common)
    '🛒 Groceries': { name: 'Groceries', color: 'bg-cyan-100 text-cyan-700', icon: 'store' },
    '💵 Transfers': { name: 'Transfers', color: 'bg-green-100 text-green-700', icon: 'user' },
    '💵 Money Received': { name: 'Money Received', color: 'bg-emerald-100 text-emerald-700', icon: 'user' },
    '🥘 Food': { name: 'Food', color: 'bg-orange-100 text-orange-700', icon: 'utensils' },
    '🛍 Shopping': { name: 'Shopping', color: 'bg-purple-100 text-purple-700', icon: 'store' },
    '✈️ Travel': { name: 'Travel', color: 'bg-blue-100 text-blue-700', icon: 'car' },
    '💰 Automatic Payment': { name: 'Automatic Payment', color: 'bg-indigo-100 text-indigo-700', icon: 'smartphone' },
    '💵 Self-Transfer': { name: 'Self-Transfer', color: 'bg-purple-100 text-purple-700', icon: 'user' },
    '🚖 Taxi': { name: 'Taxi', color: 'bg-blue-100 text-blue-700', icon: 'car' },
    '🏦 Financial': { name: 'Financial', color: 'bg-green-100 text-green-700', icon: 'store' },
    '🏦 Services': { name: 'Services', color: 'bg-blue-100 text-blue-700', icon: 'store' },
    '🔄 Miscellaneous': { name: 'Miscellaneous', color: 'bg-pink-100 text-pink-700', icon: 'store' },
    
    // Non-emoji versions (fallback)
    'Shopping': { name: 'Shopping', color: 'bg-purple-100 text-purple-700', icon: 'store' },
    'Money Transfer': { name: 'Money Transfer', color: 'bg-green-100 text-green-700', icon: 'user' },
    'Money Received': { name: 'Money Received', color: 'bg-emerald-100 text-emerald-700', icon: 'user' },
    'Groceries': { name: 'Groceries', color: 'bg-cyan-100 text-cyan-700', icon: 'store' },
    'Food': { name: 'Food', color: 'bg-orange-100 text-orange-700', icon: 'utensils' },
    'Transport': { name: 'Travel', color: 'bg-blue-100 text-blue-700', icon: 'car' },
    'Travel': { name: 'Travel', color: 'bg-blue-100 text-blue-700', icon: 'car' },
    'Bills & Recharges': { name: 'Recharge', color: 'bg-indigo-100 text-indigo-700', icon: 'smartphone' },
    'Recharge': { name: 'Recharge', color: 'bg-indigo-100 text-indigo-700', icon: 'smartphone' },
    'Entertainment': { name: 'Entertainment', color: 'bg-pink-100 text-pink-700', icon: 'smartphone' },
    'Healthcare': { name: 'Healthcare', color: 'bg-red-100 text-red-700', icon: 'store' },
    'Education': { name: 'Education', color: 'bg-yellow-100 text-yellow-700', icon: 'store' },
    'Investment': { name: 'Investment', color: 'bg-emerald-100 text-emerald-700', icon: 'store' },
    'Miscellaneous': { name: 'Miscellaneous', color: 'bg-pink-100 text-pink-700', icon: 'store' },
    'Transfers': { name: 'Transfers', color: 'bg-green-100 text-green-700', icon: 'user' },
    'test tag D': { name: 'Recharge', color: 'bg-indigo-100 text-indigo-700', icon: 'smartphone' },
    'testing tag A': { name: 'Testing', color: 'bg-yellow-100 text-yellow-700', icon: 'smartphone' },
    'Goa Trip': { name: 'Travel', color: 'bg-blue-100 text-blue-700', icon: 'car' },
    'Automatic Payment': { name: 'Automatic Payment', color: 'bg-indigo-100 text-indigo-700', icon: 'smartphone' },
    'Taxi': { name: 'Taxi', color: 'bg-blue-100 text-blue-700', icon: 'car' },
    'Financial': { name: 'Financial', color: 'bg-green-100 text-green-700', icon: 'store' },
    'Self-Transfer': { name: 'Self-Transfer', color: 'bg-purple-100 text-purple-700', icon: 'user' },
    'Services': { name: 'Services', color: 'bg-blue-100 text-blue-700', icon: 'store' }
  };

  const categoryInfo = categoryMap[category] || { 
    name: category, 
    color: 'bg-blue-100 text-blue-700', 
    icon: 'store' 
  };

  // Convert amount from paisa to rupees
  const amount = backendTxn.amount / 100;
  
  // Convert timestamp to date
  const date = new Date(backendTxn.txnDate);

  return {
    id: backendTxn.txnId,
    merchant: merchant,
    amount: isDebit ? -Math.abs(amount) : Math.abs(amount),
    type: isDebit ? 'debit' : 'credit',
    date: date.toISOString(),
    category: categoryInfo.name,
    icon: categoryInfo.icon,
    categoryColor: categoryInfo.color,
    bank: {
      name: participant?.bankData?.bankName || 'Bank',
      logo: participant?.bankData?.bankName?.includes('ICICI') 
        ? '/banks/icici_bank_logo.jpg' 
        : '/banks/pnb_bank_logo.png'
    },
    // Keep raw fields for grouping and filtering
    txnDate: backendTxn.txnDate,
    txnIndicator: backendTxn.txnIndicator,
    rawAmount: backendTxn.amount
  };
};

/**
 * Fetch transactions from backend
 */
export const fetchTransactions = async (userId = '14869243', limit = 50, offset = 0) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/transactions?user_id=${userId}&limit=${limit}&offset=${offset}`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data.map(transformTransaction);
  } catch (error) {
    console.error('Error fetching transactions:', error);
    throw error;
  }
};

/**
 * Fetch REAL production transactions from Elasticsearch (November 2025)
 */
export const fetchProdTransactions = async (userId = '1417094886', limit = 500, offset = 0) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/prod-transactions?user_id=${userId}&limit=${limit}&offset=${offset}`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data.map(transformTransaction);
  } catch (error) {
    console.error('Error fetching production transactions:', error);
    throw error;
  }
};

/**
 * Fetch spending summary from backend
 */
export const fetchSpendingSummary = async (userId = '14869243') => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/analytics/summary?user_id=${userId}`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return {
      currentMonthSpending: data.current_month_spending || 0,
      totalSpending: data.total_spending || 0,
      month: new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
    };
  } catch (error) {
    console.error('Error fetching spending summary:', error);
    throw error;
  }
};

/**
 * Fetch REAL production spending summary for a specific month
 * @param {string} userId - User ID
 * @param {string} month - Month name (september, october, november)
 */
export const fetchProdSpendingSummary = async (userId = '1417094886', month = 'november') => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/prod-transactions/summary?user_id=${userId}&month=${month}`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return {
      currentMonthSpending: data.current_month_spending || 0,
      currentMonthReceived: data.current_month_received || 0,
      totalSpending: data.total_spending || 0,
      totalReceived: data.total_received || 0,
      month: data.month || 'November 2025'
    };
  } catch (error) {
    console.error('Error fetching production spending summary:', error);
    throw error;
  }
};

/**
 * Calculate balance from transactions
 */
export const calculateBalance = (transactions) => {
  const total = transactions.reduce((sum, txn) => sum + txn.amount, 0);
  // Assuming starting balance, you might want to get this from backend
  const startingBalance = 10000; // This could come from backend
  return startingBalance + total;
};

/**
 * Fetch category-wise spending for chart (current month only)
 */
export const fetchCategorySpending = async (userId = '14869243') => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/analytics/categories/current-month?user_id=${userId}`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return {
      categorySpending: data.category_spending || {},
      totalSpending: data.total_spending || 0
    };
  } catch (error) {
    console.error('Error fetching category spending:', error);
    throw error;
  }
};

/**
 * Send chat query to backend
 */
export const sendChatQuery = async (query, userId = '14869243', conversationId = null) => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/chatbot/query`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query,
        user_id: userId,
        conversation_id: conversationId || userId  // Use userId as conversation_id for context tracking
      })
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    // Debug logging
    console.log('API Response:', data);
    console.log('Visualization in response:', data.visualization);
    console.log('Follow-up questions:', data.followup_questions);
    
    // Return full response including visualization data and followup questions
    return {
      text: data.response || 'Sorry, I could not process your query.',
      visualization: data.visualization || null,
      is_quick_response: data.is_quick_response || false,
      followup_questions: data.followup_questions || []
    };
  } catch (error) {
    console.error('Error sending chat query:', error);
    throw error;
  }
};

