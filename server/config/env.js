import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Get the directory name of the current module
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables from .env file (two levels up from config/)
dotenv.config({ path: join(__dirname, '../../.env') });

// Validate required environment variables
const requiredEnvVars = ['AZURE_OPENAI_ENDPOINT', 'AZURE_OPENAI_API_KEY', 'AZURE_OPENAI_DEPLOYMENT'];
const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);

if (missingEnvVars.length > 0) {
  console.error('❌ Missing required environment variables:', missingEnvVars.join(', '));
  console.error('💡 Please create a .env file and add your Azure OpenAI configuration');
  process.exit(1);
}

// Export configuration
const config = {
  // Server Configuration
  port: process.env.PORT || 3001,
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // MCP Server Configuration
  mcpServer: {
    url: process.env.MCP_SERVER_URL || 'http://localhost:8080/sse',
    port: process.env.MCP_SERVER_PORT || 8080,
    jarPath: process.env.MCP_JAR_PATH,
    autoStart: process.env.MCP_AUTO_START !== 'false',
  },
  
  // Redash Configuration (for MCP Server)
  redash: {
    url: process.env.REDASH_URL,
    apiKey: process.env.REDASH_API_KEY,
  },
  
  // Azure OpenAI Configuration
  azureOpenAI: {
    endpoint: process.env.AZURE_OPENAI_ENDPOINT,
    apiKey: process.env.AZURE_OPENAI_API_KEY,
    deployment: process.env.AZURE_OPENAI_DEPLOYMENT,
    apiVersion: process.env.AZURE_OPENAI_API_VERSION || '2024-02-15-preview',
  },
  
  // Custom Query Flow Configuration
  useCustomFlow: process.env.USE_CUSTOM_FLOW === 'true',
  entityId: process.env.ENTITY_ID || '1417094886',
  
  // CORS Configuration
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  },
  
  // Development mode check
  isDevelopment: process.env.NODE_ENV === 'development',
  isProduction: process.env.NODE_ENV === 'production',
};

export default config;

