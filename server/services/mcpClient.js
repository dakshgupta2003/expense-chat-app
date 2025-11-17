import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { SSEClientTransport } from '@modelcontextprotocol/sdk/client/sse.js';
import config from '../config/env.js';

class MCPClient {
  constructor() {
    this.client = null;
    this.transport = null;
    this.isConnected = false;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 3;
  }

  /**
   * Connect to MCP server
   */
  async connect() {
    try {
      console.log('🔌 Connecting to MCP server at:', config.mcpServer.url);

      // Create SSE transport
      this.transport = new SSEClientTransport(new URL(config.mcpServer.url));

      // Create MCP client
      this.client = new Client(
        {
          name: 'expense-chat-client',
          version: '1.0.0',
        },
        {
          capabilities: {
            tools: {},
          },
        }
      );

      // Connect to the server
      await this.client.connect(this.transport);

      this.isConnected = true;
      this.reconnectAttempts = 0;
      
      console.log('✅ Successfully connected to MCP server');

      // List available tools
      const tools = await this.client.listTools();
      console.log('📋 Available MCP tools:', tools.tools.map(t => t.name).join(', '));

      return true;
    } catch (error) {
      console.error('❌ Failed to connect to MCP server:', error.message);
      this.isConnected = false;
      
      // Attempt reconnection
      if (this.reconnectAttempts < this.maxReconnectAttempts) {
        this.reconnectAttempts++;
        console.log(`🔄 Reconnection attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts}...`);
        await this.delay(2000 * this.reconnectAttempts); // Exponential backoff
        return this.connect();
      }
      
      throw new Error(`Failed to connect to MCP server after ${this.maxReconnectAttempts} attempts: ${error.message}`);
    }
  }

  /**
   * Check if client is connected
   */
  isClientConnected() {
    return this.isConnected && this.client !== null;
  }

  /**
   * Call a tool on the MCP server
   */
  async callTool(toolName, parameters = {}) {
    if (!this.isClientConnected()) {
      throw new Error('MCP client is not connected. Please connect first.');
    }

    try {
      console.log(`🔧 Calling MCP tool: ${toolName}`);
      console.log(`   Parameters:`, JSON.stringify(parameters, null, 2));
      
      const result = await this.client.callTool({
        name: toolName,
        arguments: parameters,
      });

      console.log(`✅ Tool ${toolName} completed successfully`);
      console.log(`   Result:`, JSON.stringify(result, null, 2));
      
      return result;
    } catch (error) {
      console.error(`❌ Error calling tool ${toolName}:`, error.message);
      throw new Error(`Failed to call MCP tool ${toolName}: ${error.message}`);
    }
  }

  /**
   * Parse dates using es_dates tool
   */
  async parseDates(userQuery, startDate = null, endDate = null) {
    const result = await this.callTool('es_dates', {
      arg0: userQuery || '',
      arg1: startDate,
      arg2: endDate,
    });

    return result.content[0].text ? JSON.parse(result.content[0].text) : result;
  }

  /**
   * Get Elasticsearch schema
   */
  async getSchema() {
    const result = await this.callTool('es_schema', {
      random_string: 'dummy',
    });

    return result.content[0].text ? JSON.parse(result.content[0].text) : result;
  }

  /**
   * Get ES hosts for date range
   */
  async getHosts(startDate, endDate) {
    const result = await this.callTool('es_host', {
      arg0: startDate,
      arg1: endDate,
    });

    return result.content[0].text ? JSON.parse(result.content[0].text) : result;
  }

  /**
   * Get ES indices for date range
   */
  async getIndices(startDate, endDate) {
    const result = await this.callTool('es_indices', {
      arg0: startDate,
      arg1: endDate,
    });

    return result.content[0].text ? JSON.parse(result.content[0].text) : result;
  }

  /**
   * Generate Elasticsearch query from natural language
   */
  async generateQuery(naturalQuery, schema, maxResults = 10, includeAggs = false, sortField = 'txnDate:desc') {
    const result = await this.callTool('es_query', {
      arg0: naturalQuery,
      arg1: typeof schema === 'string' ? schema : JSON.stringify(schema),
      arg2: maxResults,
      arg3: includeAggs,
      arg4: sortField,
    });

    return result.content[0].text ? JSON.parse(result.content[0].text) : result;
  }

  /**
   * Execute Elasticsearch search
   */
  async executeSearch(query, hostInfo, indices) {
    const queryString = typeof query === 'string' ? query : JSON.stringify(query);
    const hostInfoString = typeof hostInfo === 'string' ? hostInfo : JSON.stringify(hostInfo);
    
    // ⚠️ CRITICAL FIX: MCP tool expects comma-separated string, not array!
    const indicesString = Array.isArray(indices) ? indices.join(',') : indices;
    
    console.log('\n🔍 EXACT PARAMETERS BEING SENT TO MCP es_search:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('arg0 (query) length:', queryString.length, 'chars');
    console.log('arg0 (query):', queryString);
    console.log('\narg1 (hostInfo):', hostInfoString);
    console.log('\narg2 (indices) - original:', indices, '- type:', Array.isArray(indices) ? 'array' : typeof indices);
    console.log('arg2 (indices) - converted:', indicesString, '- type: string');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    const result = await this.callTool('es_search', {
      arg0: queryString,
      arg1: hostInfoString,
      arg2: indicesString,  // ✅ Always send as comma-separated string
    });

    return result.content[0].text ? JSON.parse(result.content[0].text) : result;
  }

  /**
   * Disconnect from MCP server
   */
  async disconnect() {
    try {
      if (this.client) {
        await this.client.close();
        this.isConnected = false;
        console.log('👋 Disconnected from MCP server');
      }
    } catch (error) {
      console.error('❌ Error disconnecting from MCP server:', error.message);
    }
  }

  /**
   * Utility: Delay function
   */
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Create singleton instance
const mcpClient = new MCPClient();

export default mcpClient;

