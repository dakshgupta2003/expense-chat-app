# Multi-Tag Spending Analysis Feature

## ✅ Implementation Complete

### Feature Overview
When a user asks "I need to analyze my spendings", the system provides:
1. **Default Text View** with detailed insights (like monthly summary format)
2. **Show Chart Button** (top-right) to toggle to visual analysis
3. **Multi-Line Chart** showing spending trends for all tags across 3 months
4. **Investment Insights** below the chart with Paytm Money & Gold suggestions

---

## 📁 Files Created (2 NEW FILES)

### 1. `/backend/services/spending_analysis_service.py`
**Purpose**: Backend service for multi-tag spending analysis

**Key Functions**:
- `get_multi_tag_trends()`: Analyzes all tags across Sep-Nov 2025, calculates trends
- `generate_investment_suggestions()`: Creates personalized investment plan (18% of highest spend)
- `format_spending_analysis_response()`: Generates detailed text response

**What it does**:
- Loads `2025_tags.json`
- Analyzes spending for each tag (increasing/decreasing/stable)
- Identifies top 10 spending tags
- Suggests investment split: 60% Paytm Money, 40% Paytm Gold

---

### 2. `/src/components/charts/MultiTagTrendChart.jsx`
**Purpose**: React component for multi-line chart visualization

**What it displays**:
- Multi-line chart with up to 10 tags (each with different color)
- X-axis: Months (Sep, Oct, Nov)
- Y-axis: Amount (in ₹k format)
- Interactive tooltips showing exact amounts
- Summary boxes: Increasing/Decreasing/Stable tag counts
- Investment insights card below chart

---

## 🔧 Files Modified (2 FILES)

### 3. `/backend/services/chatbot.py`
**Changes Made**:

**a) Added Import** (line 26):
```python
from ..services.spending_analysis_service import get_spending_analysis_service
```

**b) Added Routing Logic** (after merchant queries, before monthly summary):
```python
# 📊 Check for spending analysis query (multi-tag trend analysis)
spending_analysis_keywords = [
    "analyze my spending", "analyze spending", "spending analysis",
    "analyze my expenses", "expense analysis", "spending trends",
    "trend analysis", "analyse my spending", "spendings",
    "kharche ka analysis", "kharch ka breakdown", ...
]

if is_spending_analysis:
    # Get trends and investment suggestions
    trends_data = analysis_service.get_multi_tag_trends()
    investment_suggestion = analysis_service.generate_investment_suggestions(trends_data)
    
    return {
        "response": formatted_text,
        "visualization": {
            "type": "multi_tag_trend_chart",
            "tags": trends_data["tags"],
            "insights": trends_data["insights"],
            "investment_suggestion": investment_suggestion
        }
    }
```

**Routing Priority** (Updated):
1. Quick responses ✅
2. Tag queries ✅  
3. Merchant queries ✅
4. **🆕 Spending analysis** (NEW - inserted here)
5. Monthly summary ✅
6. General LLM ✅

---

### 4. `/src/components/chat/ChatMessage.jsx`
**Changes Made**:

**a) Added Import** (line 13):
```jsx
import MultiTagTrendChart from '../charts/MultiTagTrendChart';
```

**b) Added State** (line 19):
```jsx
const [showSpendingAnalysisChart, setShowSpendingAnalysisChart] = useState(false);
```

**c) Added Detection** (line 38):
```jsx
const hasMultiTagChart = isBot && message.visualization?.type === 'multi_tag_trend_chart';
```

**d) Added Toggle Button** (at top-right of message):
```jsx
{hasMultiTagChart && (
  <div className="flex items-center justify-between mb-3 px-4 pt-3">
    <h4>Spending Analysis</h4>
    <button onClick={() => setShowSpendingAnalysisChart(!showSpendingAnalysisChart)}>
      {showSpendingAnalysisChart ? "Show Text" : "Show Chart"}
    </button>
  </div>
)}
```

**e) Added Text View** (default - shows by default):
```jsx
{hasMultiTagChart && !showSpendingAnalysisChart && (
  <div className="px-4 py-3 rounded-2xl bg-gray-100 rounded-tl-none">
    {renderMarkdown(message.text)}
  </div>
)}
```

**f) Added Chart View** (shows when button clicked):
```jsx
{hasMultiTagChart && showSpendingAnalysisChart && (
  <div className="px-4 pb-4">
    <MultiTagTrendChart data={message.visualization} />
  </div>
)}
```

**g) Updated Exclusions**:
- Text rendering condition: Added `&& !hasMultiTagChart`
- Server visualization condition: Added `&& !hasMultiTagChart`

---

## 🎯 User Experience Flow

### Step 1: User Query
User asks: **"I need to analyze my spendings"**

### Step 2: Default View (TEXT - Detailed Insights)
```
📊 Your Spending Analysis (Sep - Nov 2025)

Total Spending: ₹139,568.13

#### Month-wise Breakdown:

November 2025: ₹19,765.00
October 2025: ₹98,043.35
September 2025: ₹26,176.78

#### Tag-wise Breakdown (Top Spending Categories):

Money Transfer: ₹113,250.00 (81.09%)
Shopping: ₹80,113.00 (57.36%)
Groceries: ₹8,675.00 (6.21%)
Food: ₹2,084.00 (1.49%)
...

Increasing Spending Trends:
• Groceries: ₹3,218 → ₹4,195 → ₹1,262 (↓ 70%)

Decreasing Spending Trends:
• Food: ₹644 → ₹1,055 → ₹385 (↓ 64%)
• Shopping: ₹2,073 → ₹77,780 → ₹260 (↓ 99.7%)

💰 Smart Investment Opportunity:

Based on your spending on Shopping:
• Monthly Average: ₹26,704.33
• Suggested Monthly Investment: ₹4,806.78
  - 💼 Paytm Money (Nifty 50): ₹2,884.07
  - 🥇 Paytm Gold: ₹1,922.71

Annual Investment Potential: ₹57,681.36

💡 Tip: Start small, stay consistent...
```

**[Show Chart]** button visible at top-right ⬆️

---

### Step 3: Click "Show Chart" → Visual Analysis
User clicks **"Show Chart"** button

**Displays**:
1. **Multi-line chart** with all tags (different colors)
2. **Summary boxes** below chart:
   - 📈 Increasing: 0 tags
   - 📉 Decreasing: 14 tags
   - ➡️ Stable: 0 tags

3. **Investment Insights Card**:
   - Decreasing Spending tags listed
   - Investment split: Paytm Money + Paytm Gold
   - Annual potential displayed

**[Show Text]** button now visible at top-right ⬆️

---

### Step 4: Toggle Back to Text
User clicks **"Show Text"** → Returns to detailed text view

---

## 🔍 Detection Keywords

The following keywords trigger the spending analysis:

**English**:
- "analyze my spending"
- "analyze spending"
- "spending analysis"
- "analyze my expenses"
- "expense analysis"
- "spending trends"
- "trend analysis"
- "spendings"
- "spending breakdown"
- "expense breakdown"

**Hindi (Roman Script)**:
- "kharche ka analysis"
- "kharch ka breakdown"

---

## ✅ Guarantees

### 1. **No Impact on Other Queries**
- "food spending" → Still shows single Food tag chart ✅
- "merchant spending" → Still shows merchant data ✅
- "November spending" → Still shows November summary ✅

### 2. **Smart Routing**
- New keywords only trigger on specific analysis queries
- Other queries unaffected

### 3. **Similar UX to Tag Charts**
- Same toggle button behavior
- Same styling and placement
- Consistent user experience

---

## 🧪 Testing

### Test Queries (Will trigger spending analysis):
1. "I need to analyze my spendings"
2. "analyze my spending"
3. "show me spending analysis"
4. "kharche ka analysis dikhao"
5. "spending trends batao"

### Test Queries (Will NOT trigger):
1. "mene khaane pr kitna kharcha kia" → Tag query (Food)
2. "merchant spending dikhao" → Merchant query
3. "November ka total" → Monthly summary
4. "how much did I spend" → General query

---

## 🚀 Ready to Use

**To activate**:
1. Restart backend: The changes are already saved
2. Frontend will auto-refresh if Vite is running
3. Test with: "I need to analyze my spendings"

**Expected behavior**:
- ✅ Shows detailed text by default
- ✅ "Show Chart" button at top-right
- ✅ Clicking shows multi-line chart + investment insights
- ✅ "Show Text" button to toggle back
- ✅ All other queries work as before

---

## 📊 Data Source

**Backend**: `2025_tags.json`
- Reads all tags
- Analyzes Sep, Oct, Nov 2025 data
- Calculates trends and investment suggestions

**No Elasticsearch calls** - Fast & efficient! ⚡

