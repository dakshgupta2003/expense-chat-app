import mcpClient from './mcpClient.js';
import azureOpenAIService from './azureOpenAIService.js';
import config from '../config/env.js';
import { QUERY_EXAMPLES } from '../config/queryExamples.js';
import merchantDataService from './merchantDataService.js';

class ChatService {
  constructor() {
    this.conversationHistory = new Map(); // Store conversation context per session
  }

  /**
   * Process a user query through the complete workflow
   */
  async processQuery(userMessage, sessionId = 'default') {
    try {
      console.log('\n🔵 Processing query:', userMessage);
      
      // 🧠 STEP 0: AI Intent Classification (Backend Safety Net)
      console.log('🧠 Step 0: Classifying intent with Azure OpenAI...');
      const intent = await azureOpenAIService.classifyIntent(userMessage);
      console.log('✅ Intent classified as:', intent);

      // 💬 If conversational, respond without querying Elasticsearch
      if (intent === 'conversational') {
        console.log('✅ Conversational intent detected - responding without ES query');
        
        const conversationalResponse = await azureOpenAIService.generateConversationalResponse(userMessage);
        
        return {
          success: true,
          message: conversationalResponse,
          data: null,
          metadata: {
            intent: 'conversational',
            skippedElasticsearch: true,
            processingSteps: 1,
          },
        };
      }

      // 🏪 MERCHANT QUERY: Check if query is about merchant transactions
      if (merchantDataService.isMerchantQuery(userMessage)) {
        console.log('🏪 Merchant query detected - using local JSON data');
        
        try {
          // Analyze query and get relevant merchant data
          const merchantAnalysis = await merchantDataService.analyzeQuery(userMessage);
          console.log('✅ Merchant data retrieved:', merchantAnalysis.type);
          console.log('   Data points:', Array.isArray(merchantAnalysis.data) ? merchantAnalysis.data.length : 'N/A');
          
          // Format response using Azure OpenAI
          console.log('🤖 Formatting merchant data with Azure OpenAI...');
          const formattedResponse = await azureOpenAIService.formatMerchantData(
            userMessage,
            merchantAnalysis
          );
          
          return {
            success: true,
            message: formattedResponse,
            data: {
              type: merchantAnalysis.type,
              context: merchantAnalysis.context,
              rawData: merchantAnalysis.data
            },
            metadata: {
              intent: 'merchant_query',
              dataSource: 'local_json',
              skippedElasticsearch: true,
              processingSteps: 2,
            },
          };
        } catch (error) {
          console.error('❌ Error processing merchant query:', error);
          // Fall through to normal Elasticsearch flow if merchant data fails
          console.log('⚠️  Falling back to Elasticsearch query');
        }
      }

      // 📊 DATA QUERY: Proceed with full Elasticsearch workflow
      console.log('📊 Data query intent - proceeding with Elasticsearch search');
      console.log('🎯 Mode:', config.useCustomFlow ? 'CUSTOM FLOW (Template-based)' : 'FULL AI FLOW');

      if (config.useCustomFlow) {
        // ============================================================
        // CUSTOM FLOW - Template-based with hardcoded entityId
        // ============================================================
        console.log('\n🚀 Using CUSTOM FLOW (no es_schema/es_query)');
        console.log('   Entity ID:', config.entityId);

        // Step 1: Parse dates from user query
        console.log('\n📅 Step 1: Parsing dates with es_dates...');
        const dateResult = await mcpClient.parseDates(userMessage, null, null);
        const dateRange = {
          start: dateResult.startDate || dateResult.start,
          end: dateResult.endDate || dateResult.end,
        };
        console.log('✅ Date range:', dateRange);

        // Step 2: Get ES indices for date range
        console.log('\n📑 Step 2: Getting ES indices...');
        const indicesResult = await mcpClient.getIndices(dateRange.start, dateRange.end);
        const indices = indicesResult.indices || indicesResult;
        console.log('✅ Indices:', indices);

        // Step 3: Match user prompt to closest query example using Azure OpenAI
        console.log('\n🔍 Step 3: Matching query from examples with Azure OpenAI...');
        console.log('   Available examples:', QUERY_EXAMPLES.length);
        const matchedExample = await azureOpenAIService.matchAndExtractQuery(userMessage, QUERY_EXAMPLES);
        console.log('✅ Matched to:', matchedExample.userPrompt);
        
        // 🆕 Extract display intent from matched example
        const displayIntent = matchedExample.displayIntent || null;
        if (displayIntent) {
          console.log('   📊 Display Intent:', displayIntent.visualization);
          console.log('   🎯 Primary Metric:', displayIntent.primaryMetric);
        } else {
          console.log('   ℹ️  No display intent specified for this query');
        }

        // Step 4: Populate query template with parameters
        console.log('\n📝 Step 4: Populating query template...');
        let esQuery = JSON.stringify(matchedExample.esQuery);
        esQuery = esQuery.replace(/\$\{entityId\}/g, config.entityId);
        esQuery = esQuery.replace(/\$\{startDate\}/g, dateRange.start);
        esQuery = esQuery.replace(/\$\{endDate\}/g, dateRange.end);
        esQuery = JSON.parse(esQuery);
        console.log('✅ Query populated');
        console.log('   ES Query:', JSON.stringify(esQuery, null, 2));

        // Step 5: Execute search with PRIMARY host (hardcoded)
        console.log('\n⚡ Step 5: Executing Elasticsearch search...');
        console.log('   Host: PRIMARY (hardcoded)');
        const hostInfo = [{ host: 'PRIMARY', coverage: '100%' }];
        const searchResults = await mcpClient.executeSearch(esQuery, hostInfo, indices);
        
        // ============================================================
        // 🔍 DETAILED LOGGING OF ES_SEARCH RESULT
        // ============================================================
        console.log('\n🔍 RAW ES_SEARCH RESULT:');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('Type:', typeof searchResults);
        console.log('Keys:', Object.keys(searchResults));
        console.log('\nFull Structure:', JSON.stringify(searchResults, null, 2));
        
        if (searchResults.query_result) {
          console.log('\n📊 query_result exists:');
          console.log('   - data.rows length:', searchResults.query_result.data?.rows?.length || 0);
          console.log('   - data.columns:', searchResults.query_result.data?.columns?.substring(0, 100) + '...' || 'N/A');
        }
        
        if (searchResults.metadata) {
          console.log('\n📈 metadata exists:');
          console.log('   - total_rows:', searchResults.metadata.total_rows);
          console.log('   - execution_time_ms:', searchResults.metadata.execution_time_ms);
        }
        
        if (searchResults.host_summary) {
          console.log('\n🖥️ host_summary exists:');
          console.log('   - hosts:', searchResults.host_summary.length);
          searchResults.host_summary.forEach((host, idx) => {
            console.log(`   - [${idx}] ${host.host}: ${host.rowCount} rows, ${host.status}`);
          });
        }
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        
        // Extract data from MCP response structure
        const transactions = searchResults.query_result?.data?.rows || [];
        const totalCount = searchResults.metadata?.total_rows || 0;
        
        console.log('✅ Search completed. Found:', totalCount, 'results');
        if (transactions.length > 0) {
          console.log('   Sample results (first 2):');
          transactions.slice(0, 2).forEach((result, idx) => {
            console.log(`   [${idx + 1}] Amount: ₹${(result.amount / 100).toFixed(2)}, Date: ${new Date(result.txnDate).toLocaleString()}, EntityId: ${result.entityId}`);
          });
        }

        // Step 6: Format results with Azure OpenAI (with display intent)
        console.log('\n🤖 Step 6: Formatting response with Azure OpenAI...');
        if (displayIntent) {
          console.log('   🎨 Using display intent:', displayIntent.visualization);
        }
        const formattedResponse = await azureOpenAIService.formatSearchResults(
          userMessage,
          { hits: transactions, total: totalCount },  // ✅ Use 'hits' key as expected by the service
          dateRange,
          displayIntent  // 🆕 Pass display intent to formatting
        );
        console.log('✅ Response formatted');
        console.log('   Response Preview:', formattedResponse.substring(0, 150) + '...');

        // Store in conversation history
        this.addToHistory(sessionId, {
          userQuery: userMessage,
          dateRange,
          resultCount: totalCount,
          timestamp: new Date(),
        });

        // Return complete response
        return {
          success: true,
          message: formattedResponse,
          data: {
            transactions: transactions,
            total: totalCount,
            dateRange,
            query: userMessage,
            matchedTemplate: matchedExample.userPrompt,
            displayIntent: displayIntent,  // 🆕 Include display intent in response
          },
          metadata: {
            mode: 'custom_flow',
            processingSteps: 6,
            entityId: config.entityId,
            datesParsed: dateRange,
            resultCount: totalCount,
            visualization: displayIntent?.visualization || 'default',  // 🆕 Include visualization type
          },
        };

      } else {
        // ============================================================
        // FULL AI FLOW - Original approach with full AI generation
        // ============================================================
        console.log('\n🤖 Using FULL AI FLOW (with es_schema/es_query)');

        // Step 1: Parse dates from user query
        console.log('📅 Step 1: Parsing dates...');
        const dateResult = await mcpClient.parseDates(userMessage, null, null);
        const dateRange = {
          start: dateResult.startDate || dateResult.start,
          end: dateResult.endDate || dateResult.end,
        };
        console.log('✅ Date range:', dateRange);

        // Step 2: Get Elasticsearch schema
        console.log('📋 Step 2: Getting Elasticsearch schema...');
        const schema = await mcpClient.getSchema();
        console.log('✅ Schema retrieved');
        console.log('   Schema fields count:', Object.keys(schema.fields || schema).length);

        // Step 3: Get ES hosts for date range
        console.log('🖥️  Step 3: Getting ES hosts...');
        const hostInfo = await mcpClient.getHosts(dateRange.start, dateRange.end);
        console.log('✅ Host info retrieved');
        console.log('   Hosts:', JSON.stringify(hostInfo, null, 2));

        // Step 4: Get ES indices for date range
        console.log('📑 Step 4: Getting ES indices...');
        const indicesResult = await mcpClient.getIndices(dateRange.start, dateRange.end);
        const indices = indicesResult.indices || indicesResult;
        console.log('✅ Indices:', indices);

        // Step 5: Get query generation instructions from MCP
        console.log('🔍 Step 5: Getting query generation instructions from MCP...');
        const queryInstructions = await mcpClient.generateQuery(
          userMessage,
          schema,
          20, // max results
          false, // include aggregations
          'txnDate:desc' // sort by date descending
        );
        console.log('✅ Query instructions received');
        console.log('   Instructions length:', queryInstructions.length, 'characters');

        // Step 5.5: Use Azure OpenAI to generate actual ES query from instructions
        console.log('🔮 Step 5.5: Using Azure OpenAI to generate Elasticsearch query...');
        const esQuery = await azureOpenAIService.generateElasticsearchQuery(queryInstructions);
        console.log('✅ ES Query generated by Azure OpenAI');
        console.log('   ES Query:', JSON.stringify(esQuery, null, 2));

        // Step 6: Execute search
        console.log('⚡ Step 6: Executing Elasticsearch search...');
        const searchResults = await mcpClient.executeSearch(esQuery, hostInfo, indices);
        
        // ============================================================
        // 🔍 DETAILED LOGGING OF ES_SEARCH RESULT
        // ============================================================
        console.log('\n🔍 RAW ES_SEARCH RESULT:');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('Type:', typeof searchResults);
        console.log('Keys:', Object.keys(searchResults));
        console.log('\nFull Structure:', JSON.stringify(searchResults, null, 2));
        
        if (searchResults.query_result) {
          console.log('\n📊 query_result exists:');
          console.log('   - data.rows length:', searchResults.query_result.data?.rows?.length || 0);
          console.log('   - data.columns:', searchResults.query_result.data?.columns?.substring(0, 100) + '...' || 'N/A');
        }
        
        if (searchResults.metadata) {
          console.log('\n📈 metadata exists:');
          console.log('   - total_rows:', searchResults.metadata.total_rows);
          console.log('   - execution_time_ms:', searchResults.metadata.execution_time_ms);
        }
        
        if (searchResults.host_summary) {
          console.log('\n🖥️ host_summary exists:');
          console.log('   - hosts:', searchResults.host_summary.length);
          searchResults.host_summary.forEach((host, idx) => {
            console.log(`   - [${idx}] ${host.host}: ${host.rowCount} rows, ${host.status}`);
          });
        }
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        
        // Extract data from MCP response structure
        const transactions = searchResults.query_result?.data?.rows || [];
        const totalCount = searchResults.metadata?.total_rows || 0;
        
        console.log('✅ Search completed. Found:', totalCount, 'results');
        if (transactions.length > 0) {
          console.log('   Sample results (first 2):');
          transactions.slice(0, 2).forEach((result, idx) => {
            console.log(`   [${idx + 1}] Amount: ₹${(result.amount / 100).toFixed(2)}, Date: ${new Date(result.txnDate).toLocaleString()}, EntityId: ${result.entityId}`);
          });
        }

        // Step 7: Format results with Azure OpenAI (full AI flow doesn't have display intent from templates)
        console.log('🤖 Step 7: Formatting response with Azure OpenAI...');
        const formattedResponse = await azureOpenAIService.formatSearchResults(
          userMessage,
          { hits: transactions, total: totalCount },  // ✅ Use 'hits' key as expected by the service
          dateRange,
          null  // No display intent in full AI flow (could be enhanced later)
        );
        console.log('✅ Response formatted');
        console.log('   Azure OpenAI Response Preview:', formattedResponse.substring(0, 150) + '...');

        // Step 8: Generate follow-up suggestions (optional, don't wait)
        azureOpenAIService.suggestFollowUp(userMessage, { hits: transactions, total: totalCount })
          .then(suggestions => {
            console.log('💡 Follow-up suggestions generated:', suggestions.length);
          })
          .catch(err => console.error('⚠️ Error generating suggestions:', err.message));

        // Store in conversation history
        this.addToHistory(sessionId, {
          userQuery: userMessage,
          dateRange,
          resultCount: totalCount,
          timestamp: new Date(),
        });

        // Return complete response
        return {
          success: true,
          message: formattedResponse,
          data: {
            transactions: transactions,
            total: totalCount,
            dateRange,
            query: userMessage,
          },
          metadata: {
            mode: 'full_ai_flow',
            processingSteps: 8, // Updated from 7 to 8 (added Azure OpenAI query generation step)
            datesParsed: dateRange,
            resultCount: totalCount,
          },
        };
      }
    } catch (error) {
      console.error('❌ Error processing query:', error);

      // Generate friendly error message with AI
      const errorMessage = await azureOpenAIService.formatError(error, userMessage);

      return {
        success: false,
        message: errorMessage,
        error: error.message,
        data: null,
      };
    }
  }

  /**
   * Add message to conversation history
   */
  addToHistory(sessionId, entry) {
    if (!this.conversationHistory.has(sessionId)) {
      this.conversationHistory.set(sessionId, []);
    }

    const history = this.conversationHistory.get(sessionId);
    history.push(entry);

    // Keep only last 10 messages per session
    if (history.length > 10) {
      history.shift();
    }
  }

  /**
   * Get conversation history for a session
   */
  getHistory(sessionId) {
    return this.conversationHistory.get(sessionId) || [];
  }

  /**
   * Clear conversation history for a session
   */
  clearHistory(sessionId) {
    this.conversationHistory.delete(sessionId);
  }

  /**
   * Get quick insights (summary without full search)
   */
  async getQuickInsights(userMessage) {
    try {
      // Parse dates
      const dateResult = await mcpClient.parseDates(userMessage, null, null);
      const dateRange = {
        start: dateResult.startDate || dateResult.start,
        end: dateResult.endDate || dateResult.end,
      };

      return {
        success: true,
        dateRange,
        message: `I'll search for transactions from ${new Date(dateRange.start).toLocaleDateString('en-IN')} to ${new Date(dateRange.end).toLocaleDateString('en-IN')}`,
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Test MCP connection
   */
  async testConnection() {
    try {
      const schema = await mcpClient.getSchema();
      return {
        success: true,
        message: 'MCP server connection is healthy',
        schemaFields: Object.keys(schema).length || 0,
      };
    } catch (error) {
      return {
        success: false,
        message: 'MCP server connection failed',
        error: error.message,
      };
    }
  }
}

// Create singleton instance
const chatService = new ChatService();

export default chatService;

