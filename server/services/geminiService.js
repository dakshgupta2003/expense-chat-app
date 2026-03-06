import { GoogleGenerativeAI } from '@google/generative-ai';
import config from '../config/env.js';

class GeminiService {
  constructor() {
    this.genAI = null;
    this.model = null;
    this.isInitialized = false;
  }

  /**
   * Initialize Gemini AI
   */
  initialize() {
    try {
      if (!config.gemini.apiKey) {
        throw new Error('Gemini API key not found in environment variables');
      }

      console.log('🤖 Initializing Gemini AI...');
      
      this.genAI = new GoogleGenerativeAI(config.gemini.apiKey);
      this.model = this.genAI.getGenerativeModel({ model: config.gemini.model });
      
      this.isInitialized = true;
      console.log('✅ Gemini AI initialized successfully');
      
      return true;
    } catch (error) {
      console.error('❌ Failed to initialize Gemini AI:', error.message);
      throw error;
    }
  }

  /**
   * Check if Gemini is initialized
   */
  isReady() {
    return this.isInitialized && this.model !== null;
  }

  /**
   * Generate Elasticsearch query from MCP query instructions
   */
  async generateElasticsearchQuery(queryInstructions) {
    if (!this.isReady()) {
      throw new Error('Gemini AI is not initialized');
    }

    try {
      console.log('🔮 Gemini: Generating Elasticsearch query from instructions...');
      
      // Send the instructions to Gemini to generate the actual ES query
      const result = await this.model.generateContent(queryInstructions);
      const response = await result.response;
      let queryText = response.text();

      console.log('📝 Gemini raw response:', queryText.substring(0, 200) + '...');

      // Extract JSON from markdown code blocks if present
      const jsonMatch = queryText.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
      if (jsonMatch) {
        queryText = jsonMatch[1].trim();
      }

      // Parse and validate the JSON
      const esQuery = JSON.parse(queryText);
      console.log('✅ Gemini: Successfully generated ES query');
      console.log('   Query structure:', JSON.stringify(esQuery, null, 2));

      return esQuery;
    } catch (error) {
      console.error('❌ Error generating ES query with Gemini:', error.message);
      throw new Error(`Failed to generate Elasticsearch query: ${error.message}`);
    }
  }

  /**
   * Format Elasticsearch results into natural language
   */
  async formatSearchResults(userQuery, searchResults, dateRange = null) {
    if (!this.isReady()) {
      throw new Error('Gemini AI is not initialized');
    }

    try {
      // Extract relevant data from search results
      const totalResults = searchResults.total || 0;
      const hits = searchResults.hits || [];
      
      // Build context for AI
      let context = `User Query: "${userQuery}"\n\n`;
      
      if (dateRange) {
        context += `Date Range: ${dateRange.start} to ${dateRange.end}\n\n`;
      }
      
      context += `Total Results: ${totalResults}\n\n`;
      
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

      // Create prompt for Gemini
      const prompt = `You are a helpful financial assistant chatbot. 
      
The user asked: "${userQuery}"

Here is the transaction data from Elasticsearch:
${context}

Format this information into a friendly, conversational response that:
1. Directly answers the user's question
2. Highlights key insights (top transactions, totals, patterns)
3. Uses Indian currency format (₹)
4. Uses emojis sparingly for better readability
5. Is concise but informative
6. If no results found, suggest what the user might try instead

Keep the response natural and conversational, like you're chatting with a friend about their expenses.`;

      // Generate response
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const formattedText = response.text();

      return formattedText;
    } catch (error) {
      console.error('❌ Error formatting results with Gemini:', error.message);
      
      // Fallback to basic formatting if AI fails
      return this.fallbackFormat(userQuery, searchResults);
    }
  }

  /**
   * Fallback formatting if Gemini fails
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
      const prompt = `The user asked: "${userQuery}"
      
But an error occurred: ${error.message}

Generate a friendly, helpful error message that:
1. Apologizes for the issue
2. Explains what might have gone wrong in simple terms
3. Suggests what the user could try instead
4. Keeps a positive, supportive tone

Keep it brief (2-3 sentences max).`;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      return response.text();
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
      const prompt = `User just asked: "${userQuery}"
      
They received ${searchResults.total || 0} results.

Suggest 3 natural follow-up questions they might want to ask about their transactions. 
Questions should be:
1. Related to their original query
2. Specific and actionable
3. Help them explore their spending further

Return ONLY the 3 questions, one per line, without numbering or bullets.`;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const suggestions = response.text().split('\n').filter(q => q.trim().length > 0).slice(0, 3);
      
      return suggestions;
    } catch (error) {
      console.error('❌ Error generating suggestions:', error.message);
      return [];
    }
  }

  /**
   * Match user prompt to closest query example using semantic matching
   * @param {string} userPrompt - The user's query
   * @param {Array} queryExamples - Array of query examples with userPrompt and esQuery
   * @returns {Object} The matched query example
   */
  async matchAndExtractQuery(userPrompt, queryExamples) {
    if (!this.isReady()) {
      throw new Error('Gemini AI is not initialized');
    }

    try {
      console.log('🔍 Gemini: Matching user prompt to query examples...');
      
      // Build examples list for Gemini
      const examplesText = queryExamples.map((ex, idx) => 
        `${idx + 1}. "${ex.userPrompt}"`
      ).join('\n');

      const prompt = `You are a query matching assistant. Your job is to find the CLOSEST semantic match.

RULES:
1. Read the user's query carefully
2. Compare it semantically to the available examples
3. Find the example that best matches the user's intent
4. Consider synonyms and similar meanings (e.g., "my transactions" = "transactions for my account")
5. Return ONLY the number of the best matching example

User Query: "${userPrompt}"

Available Query Examples:
${examplesText}

Return ONLY a JSON object with the matched example number:
{
  "matchedIndex": 1
}

Example:
If user asks "show me my recent transactions" and example 4 is "show me recent transactions for my account", return {"matchedIndex": 4}`;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      let text = response.text();

      console.log('📝 Gemini raw matching response:', text.substring(0, 200) + '...');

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
      console.log('✅ Gemini: Matched to example:', matchedExample.userPrompt);
      
      return matchedExample;
    } catch (error) {
      console.error('❌ Error matching query example:', error.message);
      // Fallback to first example
      console.log('⚠️  Falling back to first query example');
      return queryExamples[0];
    }
  }
}

// Create singleton instance
const geminiService = new GeminiService();

export default geminiService;

