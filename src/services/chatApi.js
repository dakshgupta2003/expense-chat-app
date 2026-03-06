/**
 * Chat API Service
 * Handles communication with the backend Express server
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

/**
 * Send a message to the chat API
 * @param {string} message - User's message
 * @param {string} sessionId - Session ID for conversation tracking
 * @returns {Promise<Object>} API response
 */
export const sendMessage = async (message, sessionId = 'default') => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/chat/message`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message,
        sessionId,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Chat API Error:', error);
    throw error;
  }
};

/**
 * Check API health status
 * @returns {Promise<Object>} Health status
 */
export const checkHealth = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/chat/health`);
    if (!response.ok) {
      throw new Error('Health check failed');
    }
    return await response.json();
  } catch (error) {
    console.error('Health check error:', error);
    throw error;
  }
};

/**
 * Check MCP server status
 * @returns {Promise<Object>} MCP status
 */
export const checkMCPStatus = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/chat/mcp-status`);
    if (!response.ok) {
      throw new Error('MCP status check failed');
    }
    return await response.json();
  } catch (error) {
    console.error('MCP status error:', error);
    throw error;
  }
};

/**
 * Format transaction data for display
 * @param {Object} data - Transaction data from API
 * @returns {Object} Formatted data
 */
export const formatTransactionData = (data) => {
  if (!data || !data.transactions) {
    return null;
  }

  return {
    total: data.total || 0,
    transactions: data.transactions.slice(0, 5).map((txn) => ({
      id: txn.txnId || txn.groupId,
      amount: txn.amount ? (txn.amount / 100).toFixed(2) : '0.00',
      date: txn.txnDate ? new Date(txn.txnDate).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      }) : 'N/A',
      merchant: txn.searchFields?.searchOtherName || 
                txn.participants?.[1]?.name || 
                txn.otherPartyEntityId || 
                'Unknown',
      category: txn.tags?.tag || '💵 Transaction',
      type: txn.txnIndicator === 1 ? 'received' : 'sent',
    })),
    dateRange: data.dateRange,
  };
};

export default {
  sendMessage,
  checkHealth,
  checkMCPStatus,
  formatTransactionData,
};

