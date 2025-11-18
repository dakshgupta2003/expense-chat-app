import express from 'express';
import cors from 'cors';
import config from './config/env.js';
import mcpClient from './services/mcpClient.js';
import azureOpenAIService from './services/azureOpenAIService.js';
import mcpServerManager from './services/mcpServerManager.js';
import chatRoutes from './routes/chat.js';

// Create Express app
const app = express();

// Middleware
app.use(cors(config.cors));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  const mcpStatus = mcpServerManager.getStatus();
  res.json({
    success: true,
    message: 'Expense Chat Backend Server is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    environment: config.nodeEnv,
    mcpServer: {
      isRunning: mcpStatus.isRunning,
      uptime: mcpStatus.uptime,
      url: mcpStatus.url,
    },
  });
});

// API Routes
app.use('/api/chat', chatRoutes);

// 404 handler - Express 5 compatible
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
});

// Global error handler
app.use((error, req, res, next) => {
  console.error('💥 Global error handler:', error);

  res.status(error.status || 500).json({
    success: false,
    error: error.name || 'Internal Server Error',
    message: config.isDevelopment ? error.message : 'Something went wrong',
    ...(config.isDevelopment && { stack: error.stack }),
  });
});

// Graceful shutdown handler
const gracefulShutdown = async (signal) => {
  console.log(`\n💀 Received ${signal}. Graceful shutdown...`);

  try {
    // Close MCP client connection
    await mcpClient.disconnect();

    // Stop MCP server if we started it
    await mcpServerManager.stop();

    // Close server
    global.server.close(() => {
      console.log('✅ HTTP server closed');
      process.exit(0);
    });

    // Force close after 10 seconds
    setTimeout(() => {
      console.log('❌ Forced shutdown');
      process.exit(1);
    }, 10000);
  } catch (error) {
    console.error('❌ Error during shutdown:', error);
    process.exit(1);
  }
};

// Initialize and start server
async function startServer() {
  try {
    console.log('\n' + '='.repeat(80));
    console.log('🚀 Starting Expense Chat Backend Server...');
    console.log('='.repeat(80) + '\n');

    // Start MCP server if configured
    if (config.mcpServer.autoStart && config.mcpServer.jarPath) {
      console.log('1️⃣  Starting MCP Server JAR...');
      await mcpServerManager.start();
    } else {
      console.log('1️⃣  Skipping MCP Server auto-start (not configured)');
    }

    // Initialize Azure OpenAI
    console.log('\n2️⃣  Initializing Azure OpenAI...');
    await azureOpenAIService.initialize();

    // Connect to MCP server
    console.log('\n3️⃣  Connecting to MCP Server...');
    await mcpClient.connect();

    // Start HTTP server
    console.log('\n4️⃣  Starting HTTP server...');
    const server = app.listen(config.port, '0.0.0.0', () => {
      console.log('\n' + '='.repeat(80));
      console.log('✅ EXPENSE CHAT BACKEND SERVER STARTED SUCCESSFULLY!');
      console.log('='.repeat(80));
      console.log(`\n📍 Server Details:`);
      console.log(`   🌐 Server URL:        http://localhost:${config.port}`);
      console.log(`   🔍 Health Check:      http://localhost:${config.port}/health`);
      console.log(`   💬 Chat API:          http://localhost:${config.port}/api/chat/message`);
      console.log(`   📊 MCP Status:        http://localhost:${config.port}/api/chat/mcp-status`);
      console.log(`\n🔧 Configuration:`);
      console.log(`   🌍 Environment:       ${config.nodeEnv}`);
      console.log(`   🔗 MCP Server:        ${config.mcpServer.url}`);
      console.log(`   🤖 Azure OpenAI:      ${config.azureOpenAI.deployment}`);
      console.log(`   🌐 CORS Origin:       ${config.cors.origin}`);
      console.log('\n' + '='.repeat(80));
      console.log('💡 Ready to receive chat messages!');
      console.log('='.repeat(80) + '\n');
    });

    // Set up graceful shutdown
    global.server = server;
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    return server;
  } catch (error) {
    console.error('\n' + '='.repeat(80));
    console.error('❌ FAILED TO START SERVER');
    console.error('='.repeat(80));
    console.error('\nError:', error.message);
    console.error('\nStack:', error.stack);
    console.error('\n💡 Troubleshooting:');
    console.error('   1. Verify MCP_JAR_PATH in .env file points to correct JAR');
    console.error('   2. Check if Java is installed (run: java -version)');
      console.error('   3. Verify AZURE_OPENAI_API_KEY in .env file');
    console.error('   4. Check Redash URL and API key configuration');
    console.error('   5. Ensure ports 3001 and 8080 are not already in use');
    console.error('='.repeat(80) + '\n');
    process.exit(1);
  }
}

// Start the server
startServer();

export default app;

