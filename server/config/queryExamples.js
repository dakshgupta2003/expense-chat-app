/**
 * Query Examples Library
 * 
 * Each example contains:
 * - userPrompt: Example user query
 * - aliases: Alternative ways users might ask the same question
 * - description: What this query does
 * - displayIntent: Instructions for how to visualize/present the results
 * - esQuery: Elasticsearch query template with placeholders
 * 
 * Placeholders:
 * - ${entityId}: Will be replaced with hardcoded entity ID
 * - ${startDate}: Will be replaced with parsed start date
 * - ${endDate}: Will be replaced with parsed end date
 */

export const QUERY_EXAMPLES = [
  {
    userPrompt: "What are the top merchants I paid to",
    aliases: [
      "Show me my top merchants",
      "Where did I spend the most",
      "Which merchants did I pay the most",
      "Top 5 merchants by spending",
      "show me my top merchant transactions for this month",
      "top merchants this month"
    ],
    description: "Top merchants by spending amount with pie chart visualization",
    displayIntent: {
      visualization: "pie_chart",
      primaryMetric: "merchant_name",
      aggregationType: "sum_by_merchant",
      presentationContext: "Display a pie chart showing merchant names and their total spending. Show percentages and highlight top 5-10 merchants. Format amounts in ₹ Indian currency. Present data in a numbered list format with bold amounts for easy parsing.",
      chartConfig: {
        showPercentages: true,
        topN: 10,
        includeOthers: true
      }
    },
    esQuery: {
      query: {
        bool: {
          must: [
            { term: { "entityId": "${entityId}" } },
            { term: { "txnType": 4 } }
          ],
          filter: [
            { range: { "txnDate": { "gte": "${startDate}", "lte": "${endDate}" } } }
          ]
        }
      },
      aggs: {
        merchants: {
          terms: {
            field: "searchFields.searchOtherName.keyword",
            size: 10,
          },
          aggs: {
            total_spent: {
              terms: { field: "amount" }
            }
          }
        }
      },
      size: 0
    }
  },
  {
    userPrompt: "Total transactions done",
    aliases: [
      "How many transactions did I make",
      "Total number of transactions",
      "Transaction count this month",
      "How many payments did I do",
      "Count my transactions"
    ],
    description: "Total transaction count with summary display",
    displayIntent: {
      visualization: "summary_card",
      primaryMetric: "transaction_count",
      aggregationType: "count",
      presentationContext: "Display the total number of transactions as a highlighted summary. Break down by successful vs failed. Show date range clearly. Include total count, successful count, and failed count.",
      chartConfig: {
        showBreakdown: true,
        highlightTotal: true
      }
    },
    esQuery: {
      query: {
        bool: {
          must: [{ term: { "entityId": "${entityId}" } }],
          filter: [
            { range: { "txnDate": { "gte": "${startDate}", "lte": "${endDate}" } } }
          ]
        }
      },
      aggs: {
        total_count: {
          value_count: { field: "txnId" }
        },
        by_status: {
          terms: {
            field: "status.keyword",
            size: 10
          }
        }
      },
      size: 0
    }
  },
  {
    userPrompt: "Give me graphical distribution of my transactions",
    aliases: [
      "Show spending distribution",
      "Transaction breakdown",
      "How is my spending distributed",
      "Spending analysis with charts",
      "Distribution of expenses",
      "What are my recent expenses"
    ],
    description: "Complete spending distribution with pie chart and transaction list",
    displayIntent: {
      visualization: "mixed",
      primaryMetric: "amount_distribution",
      aggregationType: "multi_group",
      presentationContext: "Show spending distribution with: 1) A PIE CHART grouping by amount ranges (Small <₹500, Medium ₹500-2000, Large >₹2000), 2) A numbered list of top 10 transactions with bold amounts and dates. Include total spent, average transaction amount, and transaction count. Format as numbered list with bold ₹ amounts.",
      chartConfig: {
        pieChart: {
          groupBy: "amount_ranges",
          showPercentages: true
        },
        table: {
          topN: 10,
          sortBy: "amount_desc"
        }
      }
    },
    esQuery: {
      query: {
        bool: {
          must: [
            { term: { "entityId": "${entityId}" } },
            { term: { "txnType": 4 } }
          ],
          filter: [
            { range: { "txnDate": { "gte": "${startDate}", "lte": "${endDate}" } } }
          ]
        }
      },
      aggs: {
        amount_ranges: {
          range: {
            field: "amount",
            ranges: [
              { key: "Small (<₹500)", to: 50000 },
              { key: "Medium (₹500-2000)", from: 50000, to: 200000 },
              { key: "Large (>₹2000)", from: 200000 }
            ]
          }
        },
        total_spent: {
          sum: { field: "amount" }
        },
        avg_amount: {
          avg: { field: "amount" }
        }
      },
      size: 10,
      sort: [{ "amount": "desc" }]
    }
  },
  {
    userPrompt: "show me all credit transactions this month",
    aliases: [
      "Money I received",
      "Show me credits",
      "Incoming transactions",
      "Money received this month"
    ],
    description: "All credit (incoming) transactions",
    displayIntent: {
      visualization: "transaction_list",
      primaryMetric: "amount",
      aggregationType: "list",
      presentationContext: "Display a chronological list of all money received (credit transactions). Show amount, date, source, and status. Format as numbered list with dates and amounts clearly visible.",
      chartConfig: {
        sortBy: "date_desc",
        showStatus: true
      }
    },
    esQuery: {
      query: {
        bool: {
          must: [
            { term: { "entityId": "${entityId}" } },
            { term: { "txnType": "CREDIT" } }
          ],
          filter: [
            { range: { "txnDate": { "gte": "${startDate}", "lte": "${endDate}" } } }
          ]
        }
      },
      size: 50,
      sort: [{ "txnDate": "desc" }]
    }
  },
  {
    userPrompt: "show me all debit transactions this month",
    aliases: [
      "Money I spent",
      "Show me debits",
      "Outgoing transactions",
      "Money spent this month",
      "My expenses"
    ],
    description: "All debit (outgoing) transactions",
    displayIntent: {
      visualization: "transaction_list",
      primaryMetric: "amount",
      aggregationType: "list",
      presentationContext: "Display a chronological list of all money spent (debit transactions). Show amount, date, merchant/recipient, and status. Format as numbered list with dates and amounts clearly visible.",
      chartConfig: {
        sortBy: "date_desc",
        showStatus: true
      }
    },
    esQuery: {
      query: {
        bool: {
          must: [
            { term: { "entityId": "${entityId}" } },
            { term: { "txnType": "DEBIT" } }
          ],
          filter: [
            { range: { "txnDate": { "gte": "${startDate}", "lte": "${endDate}" } } }
          ]
        }
      },
      size: 50,
      sort: [{ "txnDate": "desc" }]
    }
  },
  {
    userPrompt: "show me recent transactions for my account",
    aliases: [
      "Recent transactions",
      "Latest payments",
      "Show my recent activity",
      "Last few transactions"
    ],
    description: "Recent transactions (both credit and debit)",
    displayIntent: {
      visualization: "timeline",
      primaryMetric: "chronological",
      aggregationType: "recent_list",
      presentationContext: "Display the most recent transactions in chronological order. Show both incoming and outgoing money. Include amount, date, merchant/source, type (credit/debit), and status. Format as numbered list with clear date formatting.",
      chartConfig: {
        sortBy: "date_desc",
        limit: 10,
        showType: true
      }
    },
    esQuery: {
      query: {
        bool: {
          must: [
            { term: { "entityId": "${entityId}" } }
          ],
          filter: [
            { range: { "txnDate": { "gte": "${startDate}", "lte": "${endDate}" } } }
          ]
        }
      },
      size: 10,
      sort: [{ "txnDate": "desc" }]
    }
  },
  {
    userPrompt: "show me my transactions this month",
    aliases: [
      "All transactions",
      "My transactions",
      "Transaction history",
      "Show all my payments"
    ],
    description: "All transactions for user in date range",
    displayIntent: {
      visualization: "transaction_list",
      primaryMetric: "comprehensive",
      aggregationType: "all",
      presentationContext: "Display all transactions (both credit and debit) in the date range. Show amount, date, merchant/source, type, and status. Provide a summary with total spent, total received, and net balance. Format as numbered list.",
      chartConfig: {
        sortBy: "date_desc",
        showSummary: true,
        limit: 20
      }
    },
    esQuery: {
      query: {
        bool: {
          must: [
            { term: { "entityId": "${entityId}" } }
          ],
          filter: [
            { range: { "txnDate": { "gte": "${startDate}", "lte": "${endDate}" } } }
          ]
        }
      },
      size: 20,
      sort: [{ "txnDate": "desc" }]
    }
  },
  {
    userPrompt: "show me high value transactions",
    aliases: [
      "Large transactions",
      "Big payments",
      "Expensive transactions",
      "Show me transactions above 1000",
      "High amount payments"
    ],
    description: "Transactions above ₹1000",
    displayIntent: {
      visualization: "bar_chart",
      primaryMetric: "amount",
      aggregationType: "high_value",
      presentationContext: "Display high-value transactions (above ₹1000) sorted by amount. Show as a bar chart or numbered list with amounts prominently displayed. Include merchant, date, and amount. Highlight the highest transaction.",
      chartConfig: {
        sortBy: "amount_desc",
        highlightMax: true,
        threshold: 1000
      }
    },
    esQuery: {
      query: {
        bool: {
          must: [
            { term: { "entityId": "${entityId}" } }
          ],
          filter: [
            { range: { "txnDate": { "gte": "${startDate}", "lte": "${endDate}" } } },
            { range: { "amount": { "gte": 100000 } } }
          ]
        }
      },
      size: 20,
      sort: [{ "amount": "desc" }]
    }
  },
  {
    userPrompt: "show me failed transactions",
    aliases: [
      "Failed payments",
      "Declined transactions",
      "Unsuccessful transactions",
      "Transactions that failed"
    ],
    description: "Failed or declined transactions",
    displayIntent: {
      visualization: "alert_list",
      primaryMetric: "failure_status",
      aggregationType: "failed",
      presentationContext: "Display all failed/declined transactions with alert formatting. Show amount, date, merchant, and reason for failure if available. Use ❌ emoji to indicate failures. Present as numbered list.",
      chartConfig: {
        sortBy: "date_desc",
        showReason: true,
        alertStyle: true
      }
    },
    esQuery: {
      query: {
        bool: {
          must: [
            { term: { "entityId": "${entityId}" } },
            { term: { "status.keyword": "FAILED" } }
          ],
          filter: [
            { range: { "txnDate": { "gte": "${startDate}", "lte": "${endDate}" } } }
          ]
        }
      },
      size: 20,
      sort: [{ "txnDate": "desc" }]
    }
  },
  {
    userPrompt: "show me successful transactions",
    aliases: [
      "Successful payments",
      "Completed transactions",
      "Transactions that went through",
      "Approved transactions"
    ],
    description: "Successful/completed transactions",
    displayIntent: {
      visualization: "success_list",
      primaryMetric: "success_status",
      aggregationType: "successful",
      presentationContext: "Display all successful/completed transactions. Show amount, date, merchant/recipient, and payment method. Use ✅ emoji to indicate success. Present as numbered list with clear formatting.",
      chartConfig: {
        sortBy: "date_desc",
        showPaymentMethod: true,
        successStyle: true
      }
    },
    esQuery: {
      query: {
        bool: {
          must: [
            { term: { "entityId": "${entityId}" } },
            { term: { "status.keyword": "SUCCESS" } }
          ],
          filter: [
            { range: { "txnDate": { "gte": "${startDate}", "lte": "${endDate}" } } }
          ]
        }
      },
      size: 20,
      sort: [{ "txnDate": "desc" }]
    }
  }
];

export default QUERY_EXAMPLES;

