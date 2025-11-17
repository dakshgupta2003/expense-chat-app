import express from 'express';
import chatService from '../services/chatService.js';
import mcpClient from '../services/mcpClient.js';

const router = express.Router();

/**
 * POST /api/chat/message
 * Send a chat message and get AI response with Elasticsearch results
 */
router.post('/message', async (req, res) => {
  try {
    const { message, sessionId } = req.body;

    // Validate input
    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Message is required and must be a non-empty string',
      });
    }

    // Process the query
    const result = await chatService.processQuery(message.trim(), sessionId || 'default');

    return res.json(result);
  } catch (error) {
    console.error('❌ Error in /api/chat/message:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message,
    });
  }
});

/**
 * GET /api/chat/health
 * Check if chat service is healthy
 */
router.get('/health', async (req, res) => {
  try {
    const mcpStatus = mcpClient.isClientConnected();
    
    return res.json({
      success: true,
      status: 'healthy',
      services: {
        mcp: mcpStatus ? 'connected' : 'disconnected',
        azureOpenAI: 'initialized',
        chat: 'ready',
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      status: 'unhealthy',
      error: error.message,
    });
  }
});

/**
 * GET /api/chat/mcp-status
 * Get detailed MCP server connection status
 */
router.get('/mcp-status', async (req, res) => {
  try {
    const isConnected = mcpClient.isClientConnected();
    
    if (!isConnected) {
      return res.json({
        success: false,
        connected: false,
        message: 'MCP server is not connected',
      });
    }

    // Test connection by calling a simple tool
    const testResult = await chatService.testConnection();

    return res.json({
      success: true,
      connected: true,
      message: 'MCP server is connected and responsive',
      test: testResult,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      connected: false,
      error: error.message,
    });
  }
});

/**
 * POST /api/chat/quick-insights
 * Get quick insights without full search (date parsing only)
 */
router.post('/quick-insights', async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'Message is required',
      });
    }

    const insights = await chatService.getQuickInsights(message);
    return res.json(insights);
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * GET /api/chat/history/:sessionId
 * Get conversation history for a session
 */
router.get('/history/:sessionId', (req, res) => {
  try {
    const { sessionId } = req.params;
    const history = chatService.getHistory(sessionId);

    return res.json({
      success: true,
      sessionId,
      history,
      count: history.length,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * DELETE /api/chat/history/:sessionId
 * Clear conversation history for a session
 */
router.delete('/history/:sessionId', (req, res) => {
  try {
    const { sessionId } = req.params;
    chatService.clearHistory(sessionId);

    return res.json({
      success: true,
      message: `History cleared for session ${sessionId}`,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

export default router;

