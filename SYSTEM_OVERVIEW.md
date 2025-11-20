# 🤖 AI Chatbot Query Routing System - Overview

## ✅ What I've Built

A smart query routing system that automatically detects user intent and uses the correct JSON file to provide accurate insights.

---

## 📁 JSON Files & Their Purpose

| File | Purpose | Example Queries |
|------|---------|----------------|
| **`merchant_transactions_2025.json`** | Merchant payment details | "My merchant spendings", "Top merchants", "Hungerbox transactions" |
| **`2025_tags.json`** | Tag/category spending insights | "Food expenses", "Travel tag", "Shopping spending" |
| **`2025_transactions.json`** | Individual transaction details | "Who paid me?", "Transactions with Abhishek", "Bank details" |
| **`monthly_expense_analysis.json`** | Monthly summaries | "October spending", "This month total" |

---

## 🎯 How Query Routing Works

### Priority Order (System checks in this sequence):

```
1. TAG QUERIES       → Use 2025_tags.json
   ↓ (if not matched)
2. MERCHANT QUERIES  → Use merchant_transactions_2025.json
   ↓ (if not matched)
3. MONTHLY QUERIES   → Use monthly_expense_analysis.json
   ↓ (if not matched)
4. GENERAL QUERIES   → Use Elasticsearch transaction data
```

---

## 🎨 Query Examples & Expected Responses

### 1️⃣ **Tag Queries**

**User:** "I want to know my insights for tag Food"

**AI Response:**
```
🥘 Food Tag Insights:

💰 Summary:
- Total Spent: ₹2,08,458
- Total Received: ₹0
- Net: -₹2,08,458
- Transactions: 16
- Avg per transaction: ₹13,028.63

📅 Monthly Breakdown:
September: Spent ₹64,418, 5 transactions
October: Spent ₹1,05,540, 7 transactions (+64% increase)
November: Spent ₹38,500, 4 transactions (-63% decrease)

📊 Insight: October was your highest food spending month.
```

**Detected Keywords:** tag, Food, spent on, category, expenses on

---

### 2️⃣ **Merchant Queries**

**User:** "I want to know my merchant spendings"

**AI Response:**
```
🏪 Your Merchant Spending:

You spent ₹25,021.83 across 129 merchant transactions.

🏆 Top 5 Merchants:
1. Hungerbox - ₹4,830 (19.3%) - 21 transactions
2. Abhibus - ₹3,500 (14%) - 3 transactions
3. Swiggy - ₹2,400 (9.6%) - 8 transactions
4. Recharge - ₹1,200 (4.8%) - 5 transactions
5. Tea Shop - ₹580 (2.3%) - 12 transactions

📊 Insights:
- Transacted with 67 unique merchants
- Most frequent: Hungerbox (21 times)
- Highest single: ₹1,399.30 at Abhibus on Nov 5
- Average per merchant: ₹194
```

**Detected Keywords:** merchant, vendor, store, shop, paid to

---

### 3️⃣ **Monthly Queries**

**User:** "How much did I spend in October?"

**AI Response:**
```
📅 October 2025 Spending Summary:

Total Spending: ₹10,53,729 (99 transactions)
Total Received: ₹11,071 (14 transactions)
Net: -₹10,42,658

📊 Top Categories:
1. Shopping: ₹7,78,000 (73.8%)
2. Transfers: ₹79,950 (7.6%)
3. Groceries: ₹2,33,845 (22.2%)

💡 Insight: October was your highest spending month
(+189% from September)
```

**Detected Keywords:** October, this month, last month, monthly spending

---

### 4️⃣ **Comparison Queries**

**User:** "Compare Food vs Groceries spending"

**AI Response:**
```
🆚 Food vs Groceries Comparison:

🥘 Food:
- Total: ₹2,08,458 (16 transactions)
- Average: ₹13,028/transaction
- Peak: October (₹1,05,540)

🛒 Groceries:
- Total: ₹8,67,545 (44 transactions)
- Average: ₹19,716/transaction
- Peak: September (₹5,07,500)

📊 Key Finding:
You spent 4.2x more on Groceries than Food.
Groceries had 2.75x more transactions.
```

---

## 🧠 Smart Features

### 1. **Context Awareness**
```
User: "Show me Food spending"
AI: [Shows Food tag data]

User: "What about October?"
AI: [Shows Food spending specifically for October]
```

### 2. **Ambiguity Handling**
```
User: "Show my transactions"
AI: "Which would you like to see:
    - September 2025
    - October 2025
    - November 2025
    - All three months?"
```

### 3. **Multiple Interpretations**
```
User: "Food expenses"
AI detects: Could be Food tag OR food merchants
AI shows: Tag data (higher priority) with option to see merchants
```

---

## 📊 Response Quality Standards

Every response MUST include:

✅ **Numbers with context** - Not just "₹208,458" but "₹2,08,458 (14.7% of total)"

✅ **Trends** - "+64% from September", "Highest in October"

✅ **Comparisons** - "vs previous month", "vs other categories"

✅ **Transaction counts** - "16 transactions", "avg ₹13,028 each"

✅ **Actionable insights** - "Your peak spending month", "Most frequent merchant"

✅ **Proper formatting** - Bold for key info, bullet points, line breaks

---

## 🔧 Technical Implementation

### New Files Created:

1. **`backend/services/tag_data_service.py`**
   - Handles all tag-based queries
   - Reads from `2025_tags.json`
   - Provides monthly breakdowns and comparisons

2. **`backend/LLM_QUERY_RULES.md`**
   - Comprehensive documentation for LLM
   - Query routing logic
   - Response templates and examples

3. **`SYSTEM_OVERVIEW.md`** (this file)
   - User-friendly system explanation

### Modified Files:

1. **`backend/services/chatbot.py`**
   - Added tag query detection (priority #1)
   - Updated system prompt with routing rules
   - Improved response formatting guidelines

---

## 🎯 How to Test

### Test Tag Queries:
```bash
# In your chat interface, try:
"Show me Food tag expenses"
"I want insights for Shopping category"
"How much did I spend on Travel?"
"Compare Groceries vs Food"
```

### Test Merchant Queries:
```bash
"My merchant spendings"
"Top 5 merchants"
"How much at Hungerbox?"
"Show me all Swiggy transactions"
```

### Test Monthly Queries:
```bash
"October spending"
"How much this month?"
"Compare September vs October"
```

### Test Ambiguous Queries:
```bash
"Show my expenses"
"What did I spend?"
# Should ask for clarification
```

---

## 📈 Benefits

1. **Accuracy** - Right data source for every query type
2. **Speed** - No Elasticsearch needed for most queries
3. **Insights** - Rich monthly breakdowns and comparisons
4. **Context** - Understands follow-up questions
5. **Clarity** - Always asks when ambiguous
6. **Formatting** - Consistent, readable responses

---

## 🚀 Next Steps

To use this system:

1. **Restart your backend** to load new services
   ```bash
   cd backend
   python -m uvicorn main:app --reload
   ```

2. **Test queries** in your chat interface

3. **Check responses** match the expected format

4. **Try edge cases** (ambiguous queries, typos, etc.)

---

## 📝 Key Rules Summary

| Rule | Description |
|------|-------------|
| **Routing Priority** | Tag > Merchant > Monthly > General |
| **Currency Format** | Indian format: ₹2,08,458.00 |
| **Context Tracking** | Remembers previous query for follow-ups |
| **Clarification** | Asks when query is ambiguous |
| **Response Length** | Concise but complete (under 20 lines) |
| **Numbers** | Always with context (counts, %, trends) |

---

## 🎉 Result

Your chatbot now intelligently routes queries to the correct data source and provides rich, contextual insights about:

- ✅ Tag-based spending (Food, Travel, Shopping, etc.)
- ✅ Merchant transactions (Hungerbox, Swiggy, etc.)
- ✅ Monthly summaries (September, October, November)
- ✅ Comparisons and trends
- ✅ Follow-up queries with context

**The LLM rules are comprehensive yet concise - no context window issues!** 🚀

