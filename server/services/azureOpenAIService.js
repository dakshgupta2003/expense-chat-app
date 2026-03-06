import { AzureOpenAI } from 'openai';
import config from '../config/env.js';

class AzureOpenAIService {
  constructor() {
    this.client = null;
    this.deployment = null;
    this.isInitialized = false;
  }

  /**
   * Initialize Azure OpenAI
   */
  initialize() {
    try {
      if (!config.azureOpenAI.apiKey) {
        throw new Error('Azure OpenAI API key not found in environment variables');
      }

      console.log('🤖 Initializing Azure OpenAI...');
      
      this.client = new AzureOpenAI({
        apiKey: config.azureOpenAI.apiKey,
        endpoint: config.azureOpenAI.endpoint,
        apiVersion: config.azureOpenAI.apiVersion,
      });
      
      this.deployment = config.azureOpenAI.deployment;
      this.isInitialized = true;
      
      console.log('✅ Azure OpenAI initialized successfully');
      console.log(`   📦 Deployment: ${this.deployment}`);
      console.log(`   🔗 Endpoint: ${config.azureOpenAI.endpoint}`);
      
      return true;
    } catch (error) {
      console.error('❌ Failed to initialize Azure OpenAI:', error.message);
      throw error;
    }
  }

  /**
   * Check if Azure OpenAI is initialized
   */
  isReady() {
    return this.isInitialized && this.client !== null;
  }

  /**
   * Classify user intent using AI
   * Determines if message requires data query or is conversational
   */
  async classifyIntent(userMessage) {
    if (!this.isReady()) {
      throw new Error('Azure OpenAI is not initialized');
    }

    try {
      const response = await this.client.chat.completions.create({
        model: this.deployment,
        messages: [
          {
            role: 'system',
            content: `You are an intent classifier for an expense tracking chatbot. Classify the user's message into ONE of these categories:

1. "conversational" - Greetings, thanks, small talk, questions about the bot (e.g., "hello", "thank you", "how are you", "what can you do")
2. "data_query" - Requests for transaction data, spending analysis, insights (e.g., "show my transactions", "how much did I spend", "top expenses")

Respond with ONLY one word: either "conversational" or "data_query". No explanation.`
          },
          {
            role: 'user',
            content: userMessage
          }
        ],
        temperature: 0.1, // Low temperature for consistent classification
        max_tokens: 10,
      });

      const classification = response.choices[0].message.content.trim().toLowerCase();
      
      // Validate response
      if (classification.includes('data') || classification.includes('query')) {
        return 'data_query';
      }
      if (classification.includes('conversational') || classification.includes('conversation')) {
        return 'conversational';
      }

      // Default to data_query if unclear (safe default)
      console.warn('⚠️ Unclear intent classification:', classification, '- defaulting to data_query');
      return 'data_query';
      
    } catch (error) {
      console.error('❌ Error classifying intent:', error.message);
      // Default to data_query on error (safe default)
      return 'data_query';
    }
  }

  /**
   * Generate conversational response (no data query needed)
   */
  async generateConversationalResponse(userMessage) {
    if (!this.isReady()) {
      throw new Error('Azure OpenAI is not initialized');
    }

    try {
      const response = await this.client.chat.completions.create({
        model: this.deployment,
        messages: [
          {
            role: 'system',
            content: `You are a friendly expense tracking assistant. The user sent a conversational message (not asking for data).

Respond warmly and helpfully. If appropriate, suggest ways you can help with their expenses. Keep it brief (2-3 sentences).

Examples:
- User: "hello" → "Hi there! 👋 I'm your expense assistant. I can help you understand your spending patterns, find specific transactions, or analyze your expenses. What would you like to know?"
- User: "thanks" → "You're very welcome! 😊 Let me know if you need anything else regarding your expenses."
- User: "how are you" → "I'm doing great, thanks for asking! 💙 I'm here and ready to help you track and analyze your spending. What would you like to explore?"`
          },
          {
            role: 'user',
            content: userMessage
          }
        ],
        temperature: 0.7,
        max_tokens: 150,
      });

      return response.choices[0].message.content.trim();
      
    } catch (error) {
      console.error('❌ Error generating conversational response:', error.message);
      return "I'm here to help you with your expenses! Try asking about your transactions, spending patterns, or any specific category. 😊";
    }
  }

  /**
   * Generate Elasticsearch query from MCP query instructions
   */
  async generateElasticsearchQuery(queryInstructions) {
    if (!this.isReady()) {
      throw new Error('Azure OpenAI is not initialized');
    }

    try {
      console.log('🔮 Azure OpenAI: Generating Elasticsearch query from instructions...');
      
      const response = await this.client.chat.completions.create({
        model: this.deployment,
        messages: [
          {
            role: 'system',
            content: 'You are an expert at generating Elasticsearch queries. Return ONLY valid JSON without any markdown formatting or explanation.'
          },
          {
            role: 'user',
            content: queryInstructions
          }
        ],
        temperature: 0.3,
        max_tokens: 2000,
      });

      let queryText = response.choices[0].message.content.trim();
      console.log('📝 Azure OpenAI raw response:', queryText.substring(0, 200) + '...');

      // Extract JSON from markdown code blocks if present
      const jsonMatch = queryText.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
      if (jsonMatch) {
        queryText = jsonMatch[1].trim();
      }

      // Parse and validate the JSON
      const esQuery = JSON.parse(queryText);
      console.log('✅ Azure OpenAI: Successfully generated ES query');
      console.log('   Query structure:', JSON.stringify(esQuery, null, 2).substring(0, 200) + '...');

      return esQuery;
    } catch (error) {
      console.error('❌ Error generating ES query with Azure OpenAI:', error.message);
      throw new Error(`Failed to generate Elasticsearch query: ${error.message}`);
    }
  }

  /**
   * Format Elasticsearch results into natural language
   */
  async formatSearchResults(userQuery, searchResults, dateRange = null, displayIntent = null) {
    if (!this.isReady()) {
      throw new Error('Azure OpenAI is not initialized');
    }

    try {
      // Extract relevant data from search results
      const totalResults = searchResults.total || 0;
      const hits = searchResults.hits || [];
      const aggregations = searchResults.aggregations || null;
      
      // Build context for AI
      let context = `User Query: "${userQuery}"\n\n`;
      
      if (dateRange) {
        context += `Date Range: ${dateRange.start} to ${dateRange.end}\n\n`;
      }
      
      context += `Total Results: ${totalResults}\n\n`;
      
      // Add aggregation data if present
      if (aggregations) {
        context += 'Aggregated Data:\n';
        context += JSON.stringify(aggregations, null, 2);
        context += '\n\n';
      }
      
      if (hits.length > 0) {
        context += 'Transaction Data:\n';
        hits.slice(0, 10).forEach((hit, index) => {
          const txn = hit.transaction || hit._source || hit;
          context += `\n${index + 1}. `;
          context += `Amount: ₹${txn.amount?.toLocaleString('en-IN') || 'N/A'} | `;
          context += `Date: ${txn.txnDate ? new Date(txn.txnDate).toLocaleDateString('en-IN') : 'N/A'} | `;
          context += `Status: ${txn.status || 'N/A'} | `;
          
          if (txn.searchInfo?.otherName) {
            context += `Merchant: ${txn.searchInfo.otherName} | `;
          }
          
          if (txn.searchInfo?.paymentSystem) {
            context += `Payment: ${txn.searchInfo.paymentSystem} | `;
          }
          
          if (txn.searchInfo?.remarks) {
            context += `Remarks: ${txn.searchInfo.remarks}`;
          }
        });
      } else {
        context += 'No transactions found matching the criteria.';
      }

      // Build system prompt with display intent instructions
      let systemPrompt = `You are a helpful financial assistant chatbot. Format transaction data into friendly, conversational responses.

Guidelines:
1. Directly answer the user's question
2. Highlight key insights (top transactions, totals, patterns)
3. Use Indian currency format (₹)
4. Use emojis sparingly for better readability
5. Be concise but informative
6. If no results found, suggest what the user might try instead
7. Keep the response natural and conversational`;

      // 🆕 Add display intent instructions if provided
      if (displayIntent) {
        systemPrompt += `\n\n🎯 DISPLAY INTENT INSTRUCTIONS:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Visualization Type: ${displayIntent.visualization}
Primary Metric: ${displayIntent.primaryMetric}
Aggregation Type: ${displayIntent.aggregationType}

${displayIntent.presentationContext}

Chart Configuration:
${JSON.stringify(displayIntent.chartConfig, null, 2)}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

IMPORTANT: Format your response according to these display instructions. 
- Use numbered lists (1. **₹Amount** - Date format) for easy parsing
- Bold amounts for visual emphasis
- Include percentages where specified
- Structure data to support the requested visualization type`;
      }

      // Create messages for Azure OpenAI
      const response = await this.client.chat.completions.create({
        model: this.deployment,
        messages: [
          {
            role: 'system',
            content: systemPrompt
          },
          {
            role: 'user',
            content: `${context}\n\nFormat this information into a friendly chat response following the display intent guidelines.`
          }
        ],
        temperature: 0.7,
        max_tokens: 1500,
      });

      const formattedText = response.choices[0].message.content;
      return formattedText;
    } catch (error) {
      console.error('❌ Error formatting results with Azure OpenAI:', error.message);
      
      // Fallback to basic formatting if AI fails
      return this.fallbackFormat(userQuery, searchResults);
    }
  }

  /**
   * Fallback formatting if Azure OpenAI fails
   */
  fallbackFormat(userQuery, searchResults) {
    const totalResults = searchResults.total || 0;
    const hits = searchResults.hits || [];

    if (totalResults === 0) {
      return `I couldn't find any transactions matching "${userQuery}". Try adjusting your search criteria or date range.`;
    }

    let response = `Found ${totalResults} transaction${totalResults > 1 ? 's' : ''} matching "${userQuery}":\n\n`;

    hits.slice(0, 5).forEach((hit, index) => {
      const txn = hit.transaction || hit._source || hit;
      response += `${index + 1}. ₹${txn.amount?.toLocaleString('en-IN') || 'N/A'} - `;
      response += `${txn.searchInfo?.otherName || 'Unknown'} - `;
      response += `${txn.status || 'N/A'}\n`;
    });

    if (totalResults > 5) {
      response += `\n... and ${totalResults - 5} more transactions.`;
    }

    return response;
  }

  /**
   * Generate a conversational error message
   */
  async formatError(error, userQuery) {
    if (!this.isReady()) {
      return `Sorry, I encountered an error while processing your request: ${error.message}`;
    }

    try {
      const response = await this.client.chat.completions.create({
        model: this.deployment,
        messages: [
          {
            role: 'system',
            content: 'You are a helpful assistant. Generate friendly error messages that explain issues clearly and suggest solutions.'
          },
          {
            role: 'user',
            content: `The user asked: "${userQuery}"\n\nBut an error occurred: ${error.message}\n\nGenerate a friendly error message (2-3 sentences max) that apologizes, explains what might have gone wrong, and suggests what to try instead.`
          }
        ],
        temperature: 0.7,
        max_tokens: 200,
      });

      return response.choices[0].message.content;
    } catch (aiError) {
      console.error('❌ Error generating error message:', aiError.message);
      return `Sorry, I encountered an error: ${error.message}. Please try rephrasing your question or check if your date range is valid.`;
    }
  }

  /**
   * Suggest follow-up questions based on results
   */
  async suggestFollowUp(userQuery, searchResults) {
    if (!this.isReady()) {
      return [];
    }

    try {
      const response = await this.client.chat.completions.create({
        model: this.deployment,
        messages: [
          {
            role: 'system',
            content: 'You generate helpful follow-up questions. Return exactly 3 questions, one per line, without numbering or bullets.'
          },
          {
            role: 'user',
            content: `User asked: "${userQuery}"\nThey received ${searchResults.total || 0} results.\n\nSuggest 3 natural follow-up questions they might want to ask about their transactions. Questions should be related, specific, and actionable.`
          }
        ],
        temperature: 0.8,
        max_tokens: 200,
      });

      const suggestions = response.choices[0].message.content
        .split('\n')
        .filter(q => q.trim().length > 0)
        .slice(0, 3);
      
      return suggestions;
    } catch (error) {
      console.error('❌ Error generating suggestions:', error.message);
      return [];
    }
  }

  /**
   * Match user prompt to closest query example using semantic matching
   * Now also considers aliases for better matching
   */
  async matchAndExtractQuery(userPrompt, queryExamples) {
    if (!this.isReady()) {
      throw new Error('Azure OpenAI is not initialized');
    }

    try {
      console.log('🔍 Azure OpenAI: Matching user prompt to query examples...');
      
      // Build examples list with aliases
      const examplesText = queryExamples.map((ex, idx) => {
        let text = `${idx + 1}. "${ex.userPrompt}"`;
        if (ex.aliases && ex.aliases.length > 0) {
          text += `\n   Aliases: ${ex.aliases.join(', ')}`;
        }
        return text;
      }).join('\n\n');

      const response = await this.client.chat.completions.create({
        model: this.deployment,
        messages: [
          {
            role: 'system',
            content: `You are a query matching assistant. Find the CLOSEST semantic match between a user query and available examples (including their aliases). Return ONLY a JSON object with the matched example number in this exact format: {"matchedIndex": 1}`
          },
          {
            role: 'user',
            content: `User Query: "${userPrompt}"\n\nAvailable Examples (with aliases):\n${examplesText}\n\nFind the example that best matches the user's intent. Consider the main prompt AND aliases. Consider synonyms and similar meanings. Return ONLY: {"matchedIndex": N}`
          }
        ],
        temperature: 0.3,
        max_tokens: 100,
      });

      let text = response.choices[0].message.content.trim();
      console.log('📝 Azure OpenAI matching response:', text);

      // Extract JSON from response
      const jsonMatch = text.match(/\{[\s\S]*?\}/);
      if (jsonMatch) {
        text = jsonMatch[0];
      }

      const parsed = JSON.parse(text);
      const matchedIndex = parsed.matchedIndex - 1; // Convert to 0-based index

      if (matchedIndex < 0 || matchedIndex >= queryExamples.length) {
        throw new Error(`Invalid matched index: ${matchedIndex + 1}`);
      }

      const matchedExample = queryExamples[matchedIndex];
      console.log('✅ Azure OpenAI: Matched to example:', matchedExample.userPrompt);
      console.log('   📊 Display Intent:', matchedExample.displayIntent?.visualization || 'none');
      
      return matchedExample;
    } catch (error) {
      console.error('❌ Error matching query example:', error.message);
      // Fallback to first example
      console.log('⚠️  Falling back to first query example');
      return queryExamples[0];
    }
  }

  /**
   * Format merchant transaction data using AI
   */
  async formatMerchantData(userQuery, merchantAnalysis) {
    if (!this.isReady()) {
      throw new Error('Azure OpenAI is not initialized');
    }

    try {
      console.log('🤖 Azure OpenAI: Formatting merchant data...');
      
      const { type, data, context } = merchantAnalysis;
      
      // Build system prompt based on query type
      let systemPrompt = `You are an intelligent financial assistant analyzing merchant transaction data.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📊 YOUR TASK: ANALYZE & FORMAT MERCHANT TRANSACTION DATA
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Query Type: ${type}
${context.month ? `Month Filter: ${context.month}` : 'Time Period: All available data'}
${context.merchant ? `Merchant: ${context.merchant}` : ''}
${context.amount ? `Amount Filter: ${context.filter} ₹${context.amount}` : ''}

FORMATTING GUIDELINES:

1. **Currency**: All amounts are ALREADY in rupees (not paisa)
   - Display as: ₹1,234.56
   - Use Indian number format with commas
   - Always show 2 decimal places

2. **Transaction Details**:
   - Show merchant name, amount, date, transaction ID
   - Sort by amount (highest first) for summaries
   - Sort by date (most recent first) for transaction lists
   - Include transaction count

3. **Summaries**:
   - Calculate totals, averages, percentages
   - Highlight top merchants
   - Show spending patterns
   - Provide insights and observations

4. **Response Style**:
   - Be conversational but professional
   - Use markdown for structure (bold, lists, headings)
   - Use emojis sparingly (2-3 max)
   - Keep response concise (under 20 lines for most queries)
   - Provide actionable insights

5. **Special Cases**:
   - If no data found: Suggest alternatives
   - If single merchant: Show all transactions + total
   - If top merchants: Show ranked list with percentages
   - If amount filter: Group and summarize results

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`;

      // Prepare data summary
      let dataContext = '';
      
      if (type === 'merchant_transactions' && data) {
        dataContext = `Merchant: ${data.merchant}
Total Amount: ₹${data.total_amount.toFixed(2)}
Transaction Count: ${data.transaction_count}

Transactions:
${data.transactions.slice(0, 20).map((txn, idx) => 
  `${idx + 1}. ₹${txn.amount_paid_inr.toFixed(2)} - ${txn.transaction_date} (${txn.month})`
).join('\n')}`;
      } else if (type === 'top_merchants' && Array.isArray(data)) {
        const total = data.reduce((sum, m) => sum + m.total_amount_inr, 0);
        dataContext = `Top ${data.length} Merchants:
${data.map((m, idx) => {
  const percentage = ((m.total_amount_inr / total) * 100).toFixed(2);
  return `${idx + 1}. ${m.merchant_name} - ₹${m.total_amount_inr.toFixed(2)} (${percentage}%) - ${m.total_transactions} transactions`;
}).join('\n')}

Total Spending: ₹${total.toFixed(2)}`;
      } else if (Array.isArray(data)) {
        const total = data.reduce((sum, txn) => sum + txn.amount_paid_inr, 0);
        dataContext = `Found ${data.length} transactions
Total Amount: ₹${total.toFixed(2)}

Recent Transactions (showing first 20):
${data.slice(0, 20).map((txn, idx) => 
  `${idx + 1}. ${txn.merchant_name} - ₹${txn.amount_paid_inr.toFixed(2)} - ${txn.transaction_date}`
).join('\n')}`;
      }

      const response = await this.client.chat.completions.create({
        model: this.deployment,
        messages: [
          {
            role: 'system',
            content: systemPrompt
          },
          {
            role: 'user',
            content: `User Query: "${userQuery}"

Merchant Data:
${dataContext}

Analyze this data and provide a beautiful, insightful response to the user's query.`
          }
        ],
        temperature: 0.7,
        max_tokens: 1000,
      });

      const formattedText = response.choices[0].message.content.trim();
      console.log('✅ Merchant data formatted successfully');
      
      return formattedText;
    } catch (error) {
      console.error('❌ Error formatting merchant data:', error.message);
      throw error;
    }
  }
}

// Create singleton instance
const azureOpenAIService = new AzureOpenAIService();

export default azureOpenAIService;

