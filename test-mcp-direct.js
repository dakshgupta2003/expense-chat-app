import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { SSEClientTransport } from '@modelcontextprotocol/sdk/client/sse.js';

async function testDirectMCPCall() {
  console.log('🧪 Testing Direct MCP Call with Same Parameters...\n');

  try {
    // Connect to MCP server
    const transport = new SSEClientTransport(new URL('http://localhost:8080/sse'));
    const client = new Client(
      { name: 'test-client', version: '1.0.0' },
      { capabilities: { tools: {} } }
    );

    await client.connect(transport);
    console.log('✅ Connected to MCP server\n');

    // The EXACT query from the logs
    const query = {
      "query": {
        "bool": {
          "must": [
            {
              "term": {
                "entityId": "1417094886"
              }
            }
          ],
          "filter": [
            {
              "range": {
                "txnDate": {
                  "gte": "2025-11-01T00:00:00+05:30",
                  "lte": "2025-11-11T16:26:26.707331+05:30"
                }
              }
            }
          ]
        }
      },
      "size": 20,
      "sort": [
        {
          "txnDate": "desc"
        }
      ]
    };

    const hostInfo = [{ "host": "PRIMARY", "coverage": "100%" }];
    const indices = ["payment-history-11-2025*"];
    
    // ⚠️ MCP tool expects comma-separated STRING, not array!
    const indicesString = indices.join(',');

    console.log('📤 Calling es_search with:');
    console.log('   Query:', JSON.stringify(query, null, 2));
    console.log('   HostInfo:', JSON.stringify(hostInfo));
    console.log('   Indices (original):', indices);
    console.log('   Indices (as string):', indicesString);
    console.log('');

    // Call es_search
    const result = await client.callTool({
      name: 'es_search',
      arguments: {
        arg0: JSON.stringify(query),
        arg1: JSON.stringify(hostInfo),
        arg2: indicesString  // ✅ Pass as comma-separated string
      }
    });

    console.log('📥 RAW MCP Response:');
    console.log(JSON.stringify(result, null, 2));
    console.log('');

    // Parse the result
    const parsed = JSON.parse(result.content[0].text);
    console.log('📊 Parsed Result:');
    console.log('   Total Rows:', parsed.metadata.total_rows);
    console.log('   Execution Time:', parsed.metadata.execution_time_ms, 'ms');
    console.log('   Status:', parsed.host_summary[0].status);
    console.log('');

    if (parsed.query_result.data.rows.length > 0) {
      console.log('✅ SUCCESS! Found', parsed.query_result.data.rows.length, 'transactions');
      console.log('   First transaction:');
      console.log('   - Amount:', parsed.query_result.data.rows[0].amount);
      console.log('   - Date:', parsed.query_result.data.rows[0].txnDate);
      console.log('   - EntityId:', parsed.query_result.data.rows[0].entityId);
    } else {
      console.log('❌ PROBLEM: No results returned!');
      console.log('   But the query should return 20 transactions...');
    }

    await client.close();
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

testDirectMCPCall();

