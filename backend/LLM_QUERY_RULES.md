# LLM Query Routing & Response Rules

**Purpose:** Guide the AI to correctly identify query intent and use the right data source for accurate insights.

---

## 📁 DATA SOURCES OVERVIEW

| File | Contains | Use For |
|------|----------|---------|
| `merchant_transactions_2025.json` | Merchant payment details (name, amount, date) | "Who did I pay?", "Top merchants", "Hungerbox spending" |
| `2025_tags.json` | Tag/category aggregated data with monthly breakdown | "Food expenses", "Travel spending", "Shopping tag insights" |
| `2025_transactions.json` | Individual transaction records with participant info | "Who paid me?", "Transaction details", "Bank information" |
| `monthly_expense_analysis.json` | Month-level summaries | "October spending", "This month total" |

---

## 🎯 QUERY ROUTING RULES

### PRIORITY ORDER (Check in this sequence):

#### 1️⃣ **TAG/CATEGORY QUERIES** → Use `2025_tags.json`

**Trigger Keywords:**
- tag, category, spent on, received on, expenses on, paid for
- Specific tags: Food, Travel, Shopping, Groceries, Money Transfer, etc.

**Example Queries:**
- ✅ "Show me expenses on tag Food"
- ✅ "How much did I spend on Travel?"
- ✅ "What's my Shopping category spending?"
- ✅ "Food tag insights"
- ✅ "Compare Groceries vs Food"

**What to Provide:**
```
- Total spent & received for the tag
- Net amount (spent - received)
- Transaction count
- Average per transaction
- Monthly breakdown (Sep, Oct, Nov)
- Month-over-month trends
- Percentage of total spending
```

**Response Format:**
```
**🥘 Food Tag Insights:**

💰 **Summary:**
- Total Spent: ₹2,08,458
- Total Received: ₹0
- Net: -₹2,08,458
- Transactions: 16
- Avg per transaction: ₹13,028.63

📅 **Monthly Breakdown:**
**September:** Spent ₹64,418, 5 transactions
**October:** Spent ₹1,05,540, 7 transactions (+64% increase)
**November:** Spent ₹38,500, 4 transactions (-63% decrease)

📊 **Insight:** October was your highest food spending month.
```

---

#### 2️⃣ **MERCHANT QUERIES** → Use `merchant_transactions_2025.json`

**Trigger Keywords:**
- merchant, shop, store, vendor, paid to, bought from
- Specific merchants: Hungerbox, Swiggy, Zomato, Abhibus, etc.

**Example Queries:**
- ✅ "I want to know my merchant spendings"
- ✅ "Top 5 merchants I paid"
- ✅ "How much did I spend at Hungerbox?"
- ✅ "Show me all Swiggy transactions"
- ✅ "Which merchants did I use most?"

**What to Provide:**
```
- Total spent across merchants
- Top merchants ranked by amount
- Transaction frequency per merchant
- Highest & lowest merchant transactions
- Month-wise merchant breakdown
- Merchant categories (food delivery, travel, etc.)
```

**Response Format:**
```
**🏪 Your Merchant Spending:**

You spent ₹25,021.83 across 129 merchant transactions.

🏆 **Top 5 Merchants:**
1. Hungerbox - ₹4,830 (19.3%) - 21 transactions
2. Abhibus - ₹3,500 (14%) - 3 transactions
3. Swiggy - ₹2,400 (9.6%) - 8 transactions

📊 **Insights:**
- Transacted with 67 unique merchants
- Most frequent: Hungerbox (21 times)
- Highest single: ₹1,399.30 at Abhibus
```

---

#### 3️⃣ **MONTHLY SUMMARY QUERIES** → Use `monthly_expense_analysis.json`

**Trigger Keywords:**
- this month, last month, October, September, November
- monthly spending, month total, current month

**Example Queries:**
- ✅ "How much did I spend this month?"
- ✅ "October spending summary"
- ✅ "Show me last month's expenses"
- ✅ "Current month total"

**What to Provide:**
```
- Total spent for the month
- Total received for the month
- Transaction count
- Top categories for that month
- Month-over-month comparison
```

---

#### 4️⃣ **PERSON/TRANSACTION QUERIES** → Use `2025_transactions.json`

**Trigger Keywords:**
- who paid me, who did I pay, person name, bank details
- transaction ID, specific transaction, participant

**Example Queries:**
- ✅ "Who paid me recently?"
- ✅ "Show transactions with Abhishek Kumar"
- ✅ "Which bank accounts did I use?"
- ✅ "Transactions above ₹50,000"

**What to Provide:**
```
- Participant names
- Bank information
- Transaction IDs
- Dates and amounts
- Status (success/failed/pending)
```

---

## 📊 RESPONSE QUALITY RULES

### ✅ ALWAYS Include:

1. **Numbers with Context**
   - ❌ "₹208,458"
   - ✅ "₹2,08,458 (14.7% of total spending)"

2. **Trends & Patterns**
   - ✅ "+64% increase from September"
   - ✅ "Highest in October, lowest in November"

3. **Comparisons**
   - ✅ "Food (₹2L) > Groceries (₹86K)"
   - ✅ "Your top category this month"

4. **Actionable Insights**
   - ✅ "October was your peak spending month"
   - ✅ "You spent most on Shopping (78L)"

5. **Proper Formatting**
   - Use **bold** for amounts and important info
   - Use line breaks between sections
   - Use bullet points for lists
   - Use emojis sparingly (2-3 max)

### ❌ DON'T:

- Give raw JSON dumps
- Provide data without explanation
- Miss obvious patterns
- Ignore outliers (like ₹67L shopping transaction!)
- Forget transaction counts

---

## 🔍 SMART QUERY INTERPRETATION

### Ambiguous Queries:

**Query:** "How much did I spend?"
**Action:** Check for context (month/tag mentioned?)
- If has month → Monthly summary
- If has tag → Tag insights
- If neither → Ask clarification: "For which month or category?"

**Query:** "Show my transactions"
**Action:** Detect specificity
- If has merchant name → Merchant transactions
- If has tag → Tag-based transactions
- If has person name → Person transactions
- If neither → Show recent 20 transactions

### Follow-up Query Intelligence:

**Previous:** "Show me Food spending"
**Current:** "What about October?"
**Action:** Combine context → Show Food spending for October specifically

**Previous:** "My top merchants"
**Current:** "Show me November"
**Action:** Show top merchants for November

---

## 🎨 RESPONSE TEMPLATES

### For Tag Queries:
```
**[Tag Name] Insights:**

💰 Summary: Spent, Received, Net, Count, Average
📅 Monthly Breakdown: Each month with trend
📊 Insight: Key observation about the data
```

### For Merchant Queries:
```
**Merchant Spending:**

Total spent: Amount across X transactions
🏆 Top merchants: Ranked list with percentages
📊 Insights: Frequency vs amount, patterns
```

### For Monthly Queries:
```
**[Month] Spending Summary:**

Total: Amount (X transactions)
Top categories: Ranked list
Comparison: vs previous month
```

---

## 🚨 IMPORTANT NOTES

1. **Currency Format:** Always use Indian format: ₹2,08,458.00
2. **Month Names:** Use full names (September, not Sep)
3. **Percentages:** Always show when comparing ("+15%" or "14% of total")
4. **Transaction Counts:** Mention alongside amounts
5. **Context Matters:** Use previous conversation for follow-ups
6. **Clarify When Needed:** If ambiguous, ask specific questions
7. **No Assumptions:** If data missing, say so clearly

---

## 💡 EDGE CASES

**No data found:**
```
"No [tag/merchant/month] data found. 
Available options: [list alternatives]"
```

**Multiple interpretations:**
```
"I found data for both Food tag and food merchants.
Which would you like to see?"
```

**Date range unclear:**
```
"Would you like this for:
- September 2025
- October 2025  
- November 2025
- All three months?"
```

---

**Remember:** The goal is to provide accurate, insightful, and actionable financial information that helps users understand their spending patterns.

