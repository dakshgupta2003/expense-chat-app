import os
from typing import List, Dict, Any, Optional
from openai import AzureOpenAI
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()
from ..models.transaction import Transaction
from ..services.analytics import (
    get_category_spending,
    get_month_over_month_comparison,
    get_top_categories,
    get_total_spending,
    get_current_month_spending,
    get_spending_trends
)
from ..services.investment import (
    generate_investment_suggestions,
    get_category_investment_opportunity
)
from ..services.gold_price import get_paytm_gold_investment_info
from ..services.quick_responses import get_quick_response
from ..services.merchant_data import merchant_data_service
from ..services.json_data_service import get_json_data_service
from ..services.tag_data_service import get_tag_data_service
from ..services.spending_analysis_service import get_spending_analysis_service
from ..services.followup_questions_service import get_followup_questions_service

# Initialize Azure OpenAI client
def get_openai_client():
    """Get Azure OpenAI client"""
    return AzureOpenAI(
        azure_endpoint=os.getenv("AZURE_OPENAI_ENDPOINT", "https://<your-endpoint>.openai.azure.com/"),
        api_key=os.getenv("AZURE_OPENAI_KEY", os.getenv("AZURE_OPENAI_API_KEY", "<your-api-key>")),  # Support both variable names
        api_version=os.getenv("AZURE_OPENAI_API_VERSION", "2024-08-01-preview")
    )


def is_financial_or_greeting_query(query: str) -> bool:
    """
    Check if a query is financial-related or a greeting message.
    Returns True if the query should be processed, False otherwise.
    """
    query_lower = query.lower().strip()
    
    # Greeting keywords
    greeting_keywords = [
        "hello", "hi", "hey", "good morning", "good afternoon", "good evening",
        "thanks", "thank you", "thank", "appreciate", "help", "assist",
        "what can you do", "what do you do", "who are you", "introduce",
        "bye", "goodbye", "see you", "talk later"
    ]
    
    # Financial keywords - comprehensive list
    financial_keywords = [
        # Spending and expenses
        "spend", "spending", "expense", "expenses", "cost", "costs", "spent",
        # Transactions
        "transaction", "transactions", "txn", "payment", "payments", "paid",
        # Categories
        "category", "categories", "food", "travel", "shopping", "entertainment",
        "transport", "bills", "recharge", "healthcare", "education", "transfer",
        # Time periods (only when combined with financial context)
        "this month", "last month", "current month", "previous month",
        "november", "october", "september", "december", "january", "february",
        "march", "april", "may", "june", "july", "august",
        # Analysis and insights
        "analyze", "analysis", "breakdown", "summary", "insight", "insights",
        "trend", "trends", "compare", "comparison", "total", "average",
        # Merchants
        "merchant", "merchants", "vendor", "vendors", "where did i spend",
        "top merchants", "which merchant",
        # Investment and savings
        "invest", "investment", "investments", "savings", "save", "sip",
        "mutual fund", "mutual funds", "nifty", "gold", "paytm gold", "paytm money",
        "stocks", "returns", "cagr",
        # Amounts and money
        "rupee", "rupees", "rs", "₹", "amount", "money", "budget", "budgeting",
        # Financial query patterns (more specific)
        "how much", "when did i", "where did i spend", "show me my", "list my",
        "tell me about my", "give me my", "display my", "find my"
    ]
    
    # Check for greetings
    if any(greeting in query_lower for greeting in greeting_keywords):
        return True
    
    # Check for financial keywords
    if any(keyword in query_lower for keyword in financial_keywords):
        return True
    
    # If no financial or greeting keywords found, it's not a financial query
    return False


def extract_analytics_data(transactions: List[Transaction]) -> Dict[str, Any]:
    """Extract analytics data from transactions for context"""
    return {
        "total_spending": get_total_spending(transactions),
        "current_month_spending": get_current_month_spending(transactions),
        "category_spending": get_category_spending(transactions),
        "top_categories": get_top_categories(transactions, top_n=5),
        "mom_comparison": get_month_over_month_comparison(transactions),
        "total_transactions": len(transactions)
    }


def format_merchant_data(query: str, merchant_analysis: Dict[str, Any]) -> str:
    """Format merchant transaction data using Azure OpenAI"""
    try:
        client = get_openai_client()
        deployment_name = os.getenv("AZURE_DEPLOYMENT_NAME", os.getenv("AZURE_OPENAI_DEPLOYMENT", "gpt-4o"))
        
        query_type = merchant_analysis['type']
        data = merchant_analysis['data']
        context = merchant_analysis['context']
        is_ambiguous = merchant_analysis.get('ambiguous', False)
        
        # Build system prompt with intelligent clarification rules
        system_prompt = f"""You are an intelligent financial assistant analyzing merchant transaction data.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
YOUR TASK: ANALYZE & FORMAT MERCHANT TRANSACTION DATA
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Query Type: {query_type}
Time Period: {'Specific month: ' + context.get('month', '').capitalize() if context.get('month') else 'All available data (Sep-Nov 2025)'}
{'Merchant: ' + context.get('merchant', '') if context.get('merchant') else ''}
{'Amount Filter: ' + context.get('filter', '') + ' ₹' + str(context.get('amount', '')) if context.get('amount') else ''}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🤖 DATA DISPLAY RULES (FOLLOW THESE!)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

**RULE 1: ALWAYS SHOW DATA DIRECTLY - NEVER ASK FOR CLARIFICATION**
- Default behavior: Show data for ALL available months (Sep-Nov 2025)
- If user specifies a month (October, November, etc.) → Show only that month
- If user says "all" / "overall" / "total" → Show all months combined
- NEVER ask users to specify a time period - just show the data immediately!

**RULE 2: BE COMPREHENSIVE**
- When no month is specified → Show complete data across all 3 months
- Provide month-wise breakdown when showing all data
- Include totals, counts, and key insights
- Always mention the time period covered in your response

**RULE 3: BE CLEAR ABOUT TIME PERIOD**
- Start response by mentioning the time period covered
- Example: "Here's your merchant spending across all 3 months (Sep-Nov 2025)..."
- Example: "Your October 2025 merchant transactions..."
- Example: "Total merchant spending (September to November 2025)..."

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📋 DATA FORMATTING GUIDELINES (When showing data):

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

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"""
        
        # Prepare data context
        data_context = ""
        
        if query_type == 'merchant_transactions' and data:
            data_context = f"""Merchant: {data['merchant']}
Total Amount: ₹{data['total_amount']:.2f}
Transaction Count: {data['transaction_count']}

Transactions:
"""
            for idx, txn in enumerate(data['transactions'][:20], 1):
                data_context += f"{idx}. ₹{txn.get('amount_paid_inr', 0):.2f} - {txn.get('transaction_date', 'N/A')} ({txn.get('month', 'N/A')})\n"
        
        elif query_type == 'top_merchants' and isinstance(data, list):
            total = sum(m.get('total_amount_inr', 0) for m in data)
            data_context = f"Top {len(data)} Merchants:\n"
            for idx, m in enumerate(data, 1):
                percentage = (m.get('total_amount_inr', 0) / total * 100) if total > 0 else 0
                data_context += f"{idx}. {m.get('merchant_name', 'Unknown')} - ₹{m.get('total_amount_inr', 0):.2f} ({percentage:.2f}%) - {m.get('total_transactions', 0)} transactions\n"
            data_context += f"\nTotal Spending: ₹{total:.2f}"
        
        elif isinstance(data, list):
            total = sum(txn.get('amount_paid_inr', 0) for txn in data)
            data_context = f"""Found {len(data)} transactions
Total Amount: ₹{total:.2f}

Recent Transactions (showing first 20):
"""
            for idx, txn in enumerate(data[:20], 1):
                data_context += f"{idx}. {txn.get('merchant_name', 'Unknown')} - ₹{txn.get('amount_paid_inr', 0):.2f} - {txn.get('transaction_date', 'N/A')}\n"
        
        # Call Azure OpenAI
        response = client.chat.completions.create(
            model=deployment_name,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": f"""User Query: "{query}"

Merchant Data:
{data_context}

Analyze this data and provide a beautiful, insightful response to the user's query."""}
            ],
            temperature=0.7,
            max_tokens=1000
        )
        
        formatted_text = response.choices[0].message.content.strip()
        print(f"✅ Merchant data formatted successfully")
        return formatted_text
        
    except Exception as e:
        print(f"❌ Error formatting merchant data: {e}")
        # Fallback to basic formatting
        if isinstance(data, dict) and 'total_amount' in data:
            return f"You spent ₹{data['total_amount']:.2f} on {data['merchant']} across {data['transaction_count']} transactions."
        elif isinstance(data, list):
            total = sum(txn.get('amount_paid_inr', 0) for txn in data)
            return f"Found {len(data)} transactions with total spending of ₹{total:.2f}."
        else:
            return "I found some merchant data, but couldn't format it properly. Please try again."


def detect_query_type_and_extract_viz_data(query: str, transactions: List[Transaction], previous_context: Optional[Dict[str, Any]] = None) -> Optional[Dict[str, Any]]:
    """Detect query type and extract visualization data if applicable"""
    query_lower = query.lower()
    
    # Category keywords mapping
    category_keywords = {
        "Food": ["food", "restaurant", "dining", "groceries", "eat", "zomato", "swiggy"],
        "Travel": ["travel", "trip", "flight", "hotel"],
        "Transport": ["transport", "uber", "ola", "metro", "cab"],
        "Shopping": ["shopping", "purchase", "buy", "amazon", "flipkart"],
        "Entertainment": ["entertainment", "movie", "streaming", "music", "netflix", "prime"],
        "Bills & Recharges": ["bill", "utility", "electricity", "water", "internet", "recharge"],
        "Money Transfer": ["transfer", "send money", "p2p"],
        "Healthcare": ["health", "pharmacy", "medicine", "hospital"],
        "Education": ["education", "course", "tuition"]
    }
    
    # Detect mentioned category
    mentioned_category = None
    for category, keywords in category_keywords.items():
        if any(kw in query_lower for kw in keywords):
            mentioned_category = category
            break
    
    # Check for transaction list queries (e.g., "show me all my transactions for travel", "what were my transactions")
    transaction_list_keywords = [
        "all my transactions", "list of transactions", "show transactions", 
        "my transactions for", "transactions in", "transactions for",
        "what were my transactions", "what are my transactions"
    ]
    
    # Check if this is a transaction list query (should be checked BEFORE chart queries)
    is_transaction_list_query = any(keyword in query_lower for keyword in transaction_list_keywords)
    
    # Check if query mentions "this month" or "current month"
    is_current_month_query = any(phrase in query_lower for phrase in ["this month", "current month", "for this month", "in this month"])
    
    # Use previous context if current query doesn't mention a category but previous query did
    # This handles follow-up queries like "show the transactions please" after "show all my food spends"
    if not mentioned_category and previous_context and previous_context.get("category"):
        # Check if query is asking for transactions/list (follow-up query)
        follow_up_keywords = ["show", "transactions", "list", "please", "them", "those", "it", "the"]
        if any(keyword in query_lower for keyword in follow_up_keywords):
            mentioned_category = previous_context.get("category")
            # Also inherit current month filter if it was in previous context
            if previous_context.get("is_current_month"):
                is_current_month_query = True
            # If previous query was about transactions, this follow-up is also a transaction list query
            if previous_context.get("query_type") == "transaction_list" or is_transaction_list_query:
                is_transaction_list_query = True
    
    if is_transaction_list_query and mentioned_category:
        # Filter transactions by category
        from ..utils.category_mapper import get_category_from_transaction
        from datetime import datetime
        
        filtered_transactions = [
            txn for txn in transactions
            if txn.txnIndicator == 2 and get_category_from_transaction(txn) == mentioned_category
        ]
        
        # Filter by current month if requested
        if is_current_month_query:
            now = datetime.now()
            current_month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
            current_month_start_ts = int(current_month_start.timestamp() * 1000)
            filtered_transactions = [
                txn for txn in filtered_transactions
                if txn.txnDate >= current_month_start_ts
            ]
        
        # Sort by date (newest first) and limit to 50
        filtered_transactions.sort(key=lambda x: x.txnDate, reverse=True)
        filtered_transactions = filtered_transactions[:50]
        
        # Convert to list of dicts for JSON serialization
        transaction_list = []
        for txn in filtered_transactions:
            participant = txn.participants[1] if len(txn.participants) > 1 else txn.participants[0] if txn.participants else None
            merchant_name = participant.name if participant else "Unknown"
            transaction_list.append({
                "txnId": txn.txnId,
                "amount": round(txn.amount / 100.0, 2),
                "merchant": merchant_name,
                "date": txn.txnDate,
                "category": mentioned_category
            })
        
        return {
            "type": "transaction_list",
            "category": mentioned_category,
            "transactions": transaction_list,
            "count": len(transaction_list)
        }
    
    # Check for month-over-month queries
    mom_keywords = ["month over month", "month-over-month", "mom", "compare months", "monthly comparison", "spending over months"]
    if any(keyword in query_lower for keyword in mom_keywords):
        mom_data = get_month_over_month_comparison(transactions)
        
        if mentioned_category and mentioned_category in mom_data.get("category_wise", {}):
            # Return category-specific MoM data
            category_mom = mom_data["category_wise"][mentioned_category]
            # Sort by month chronologically (oldest first)
            sorted_category_mom = sorted(category_mom, key=lambda x: x["month"])
            return {
                "type": "category_mom",
                "category": mentioned_category,
                "data": sorted_category_mom[-6:] if len(sorted_category_mom) > 6 else sorted_category_mom,  # Last 6 months
                "chart_type": "bar"
            }
        else:
            # Return overall MoM data
            monthly_totals = mom_data.get("monthly_totals", {})
            # Sort months chronologically (oldest first) and take last 6
            sorted_items = sorted(monthly_totals.items())
            chart_data = [
                {"month": month, "amount": amount}
                for month, amount in sorted_items[-6:]  # Last 6 months
            ]
            return {
                "type": "mom",
                "data": chart_data,
                "chart_type": "bar"
            }
    
    # Check for category spending queries - prefer MoM if available (but not transaction lists)
    # Skip if this is a transaction list query
    if not is_transaction_list_query and mentioned_category and ("spend" in query_lower or "expense" in query_lower or "cost" in query_lower or "show" in query_lower):
        # For category expense queries, prefer showing MoM data if available
        mom_data = get_month_over_month_comparison(transactions)
        if mentioned_category in mom_data.get("category_wise", {}):
            category_mom = mom_data["category_wise"][mentioned_category]
            if len(category_mom) > 1:  # Only show MoM if we have multiple months
                sorted_category_mom = sorted(category_mom, key=lambda x: x["month"])
                return {
                    "type": "category_mom",
                    "category": mentioned_category,
                    "data": sorted_category_mom[-6:] if len(sorted_category_mom) > 6 else sorted_category_mom,
                    "chart_type": "bar"
                }
        
        # Fallback to total category spending if MoM not available
        category_spending = get_category_spending(transactions)
        if mentioned_category in category_spending:
            return {
                "type": "category_spending",
                "category": mentioned_category,
                "amount": category_spending[mentioned_category],
                "chart_type": "donut"
            }
    
    # Check for overall category breakdown
    if any(keyword in query_lower for keyword in ["category", "categories", "breakdown", "spending by category"]):
        category_spending = get_category_spending(transactions)
        chart_data = [
            {"name": cat, "value": round(amt, 2)}
            for cat, amt in sorted(category_spending.items(), key=lambda x: x[1], reverse=True)[:8]
        ]
        return {
            "type": "category_breakdown",
            "data": chart_data,
            "chart_type": "donut"
        }
    
    # Note: Nifty 50 and Gold charts are handled by frontend using local JSON data, not backend visualization
    return None


def add_followup_questions(response_dict: Dict[str, Any], query: str) -> Dict[str, Any]:
    """
    Add contextual follow-up questions to any response
    
    Args:
        response_dict: The response dictionary
        query: The user's original query
    
    Returns:
        Response dictionary with followup_questions added
    """
    try:
        followup_service = get_followup_questions_service()
        followup_questions = followup_service.generate_followup_questions(
            query=query,
            response=response_dict.get('response', ''),
            analytics_data=response_dict.get('analytics_data', {})
        )
        response_dict['followup_questions'] = followup_questions
    except Exception as e:
        print(f"⚠️ Error generating follow-up questions: {e}")
        # Provide default questions on error
        response_dict['followup_questions'] = [
            "What's my total spending this month?",
            "Show me my top spending categories",
            "How much did I spend on food?",
            "Show me gold price trends"
        ]
    
    return response_dict


def process_chatbot_query(
    query: str,
    transactions: List[Transaction],
    user_id: str,
    previous_context: Optional[Dict[str, Any]] = None,
    was_merchant_context: bool = False
) -> Dict[str, Any]:
    """Process a chatbot query and return response"""
    
    # 🚫 STEP 0: Check if query is financial-related or greeting
    # If not, return static response indicating this is a financial advisor
    if not is_financial_or_greeting_query(query):
        static_response = """I'm a financial advisor specialized in helping you understand your transactional spending history. 

I can assist you with:
- Analyzing your spending patterns and expenses
- Showing transaction history and summaries
- Providing insights on your spending by category, merchant, or time period
- Investment suggestions based on your spending patterns
- Quick queries about your transactional data

Please ask me questions related to your financial transactions, spending analysis, or investment advice."""
        
        response = {
            "response": static_response,
            "query": query,
            "analytics_data": {},
            "has_investment_suggestion": False,
            "visualization": None,
            "is_quick_response": True,
            "is_non_financial_query": True
        }
        return add_followup_questions(response, query)
    
    # Check for quick responses first (predefined answers for common questions)
    quick_response = get_quick_response(query)
    if quick_response:
        response = {
            "response": quick_response,
            "query": query,
            "analytics_data": {},
            "has_investment_suggestion": False,
            "visualization": None,
            "is_quick_response": True
        }
        return add_followup_questions(response, query)
    
    # 🏷️ Check for tag-based queries FIRST (higher priority than general monthly summary)
    # Tag queries are SPECIFIC (e.g., "food spending", "transport expenses")
    tag_service = get_tag_data_service()
    is_tag_query = tag_service.is_tag_query(query)
    
    if is_tag_query:
        print(f"🏷️ Tag query detected: {query}")
        try:
            tag_insights = tag_service.get_tag_insights(query)
            formatted_response = tag_service.format_tag_response(tag_insights)
            
            # Get chart data for visualization
            chart_data = tag_service.get_tag_chart_data(query)
            
            response = {
                "response": formatted_response,
                "query": query,
                "analytics_data": {
                    "tag_query": True,
                    "tag_insights": tag_insights
                },
                "has_investment_suggestion": False,
                "visualization": chart_data,  # Include chart data for frontend
                "uses_json_files": True
            }
            return add_followup_questions(response, query)
        except Exception as e:
            print(f"❌ Error processing tag query: {e}")
            # Fall through to normal processing
    
    # 🏪 Check for merchant queries - use local JSON data
    # Also check if previous context was merchant-related (for follow-up questions)
    is_merchant_query = merchant_data_service.is_merchant_query(query)
    
    # Follow-up query detection: if previous was merchant and current is vague
    follow_up_indicators = ["what", "when", "date", "range", "period", "time", "this", "that", "these", "those"]
    is_follow_up = was_merchant_context and any(word in query.lower().split() for word in follow_up_indicators)
    
    if is_merchant_query or is_follow_up:
        print(f"🏪 Merchant query detected: {query}" + (" (follow-up)" if is_follow_up else ""))
        try:
            # Special handling for follow-up questions about data range/dates
            query_lower = query.lower()
            if is_follow_up and any(term in query_lower for term in ['range', 'date', 'period', 'when', 'time']):
                # Direct answer about merchant data range
                data_summary = merchant_data_service.format_summary()
                months_available = data_summary.get('months_available', [])
                
                if months_available:
                    month_names = [m.capitalize() for m in months_available]
                    formatted_response = f"The merchant transaction data I have covers {' to '.join([month_names[0], month_names[-1]])} 2025.\n\n"
                    formatted_response += f"Available months: {', '.join(month_names)}\n\n"
                    formatted_response += f"Total transactions: {data_summary.get('total_transactions', 0)}\n"
                    formatted_response += f"Total amount: ₹{data_summary.get('total_amount', 0):,.2f}"
                else:
                    formatted_response = "I have merchant transaction data available, but couldn't determine the date range."
            else:
                # Analyze the merchant query normally
                merchant_analysis = merchant_data_service.analyze_query(query)
                print(f"✅ Merchant data retrieved: {merchant_analysis['type']}")
                
                # Let Azure OpenAI format the response intelligently
                formatted_response = format_merchant_data(query, merchant_analysis)
                
                # Generate chart data for frontend
                chart_data = merchant_data_service.get_merchant_chart_data(merchant_analysis)
                print(f"📊 Merchant chart data generated: {chart_data}")
            
            response = {
                "response": formatted_response,
                "query": query,
                "analytics_data": {
                    "merchant_query": True,
                    "data_type": merchant_analysis['type'] if 'merchant_analysis' in locals() else 'date_range_info',
                    "context": merchant_analysis['context'] if 'merchant_analysis' in locals() else {'type': 'follow_up'}
                },
                "has_investment_suggestion": False,
                "visualization": chart_data,  # Include chart data for frontend
                "is_merchant_query": True
            }
            return add_followup_questions(response, query)
        except Exception as e:
            print(f"❌ Error processing merchant query: {e}")
            # Fall through to normal processing if merchant query fails
    
    # 📊 Check for spending analysis query (multi-tag trend analysis)
    spending_analysis_keywords = [
        "analyze my spending", "analyze spending", "spending analysis",
        "analyze my expenses", "expense analysis", "spending trends",
        "trend analysis", "analyse my spending", "spendings",
        "kharche ka analysis", "kharch ka breakdown", "spending breakdown", "expense breakdown"
    ]
    is_spending_analysis = any(kw in query.lower() for kw in spending_analysis_keywords)
    
    if is_spending_analysis:
        print("📊 Spending analysis query detected")
        try:
            analysis_service = get_spending_analysis_service()
            
            # Get multi-tag trends
            trends_data = analysis_service.get_multi_tag_trends()
            
            # DEBUG: Check what we're getting
            print(f"🔍 DEBUG - trends_data keys: {trends_data.keys()}")
            print(f"🔍 DEBUG - total_spending_all_tags: {trends_data.get('total_spending_all_tags', 'NOT FOUND')}")
            print(f"🔍 DEBUG - total_spending_by_month: {trends_data.get('total_spending_by_month', 'NOT FOUND')}")
            
            # Generate investment suggestions
            investment_suggestion = analysis_service.generate_investment_suggestions(trends_data)
            
            # Format the response
            response_text = analysis_service.format_spending_analysis_response(
                trends_data, 
                investment_suggestion
            )
            
            visualization_data = {
                "type": "multi_tag_trend_chart",
                "tags": trends_data["tags"],
                "insights": trends_data["insights"],
                "investment_suggestion": investment_suggestion,
                "total_spending_all_tags": trends_data.get("total_spending_all_tags"),
                "total_spending_by_month": trends_data.get("total_spending_by_month")
            }
            
            print(f"🔍 DEBUG - Sending visualization_data: {visualization_data.keys()}")
            
            response = {
                "response": response_text,
                "query": query,
                "visualization": visualization_data,
                "uses_json_files": True,
                "analytics_data": {
                    "spending_analysis": True
                }
            }
            return add_followup_questions(response, query)
        except Exception as e:
            print(f"❌ Error processing spending analysis query: {e}")
            import traceback
            traceback.print_exc()
            # Fall through to normal processing
    
    # 📊 Check for monthly summary queries - use JSON files instead of Elasticsearch
    # This is checked AFTER specific queries (tags, merchants, spending analysis) as a fallback for generic spending queries
    json_service = get_json_data_service()
    intent_data = json_service.detect_query_intent(query)
    
    # Process monthly summary queries (month defaults to November if not specified)
    if intent_data["intent"] in ["spending_summary", "received_summary"] and (intent_data["month"] or intent_data["wants_all_months"]):
        print(f"📊 Monthly summary query detected: {query}")
        print(f"   Intent: {intent_data['intent']}, Month: {intent_data['month']}, All months: {intent_data['wants_all_months']}")
        
        try:
            if intent_data["wants_all_months"]:
                # Get summary for all months
                summary_data = json_service.get_all_months_summary()
                response_text = "Monthly Spending Summary\n\n"
                response_text += f"Total months available: {summary_data['total_months']}\n\n"
                response_text += "Month-wise Breakdown:\n\n"
                
                for month_key, month_info in summary_data["months"].items():
                    response_text += f"{month_info['month']}: ₹{month_info['total_spent']:,.2f}\n"
                
            else:
                # Get specific month summary
                month_data = json_service.get_month_summary(intent_data["month"])
                
                if "error" in month_data:
                    response_text = f"{month_data['error']}\n\nAvailable months: {', '.join(month_data['available_months'])}"
                else:
                    response_text = f"{month_data['month']} Spending Summary\n\n"
                    response_text += f"Total Spending in {month_data['month']}: ₹{month_data['total_spent']:,.2f}\n\n"
                    
                    # Add category breakdown
                    response_text += f"Month-wise Breakdown:\n\n"
                    for month_key, data in json_service.get_all_months_summary()["months"].items():
                        if data["month"].startswith(month_data["month"].split()[0]):
                            continue
                        response_text += f"{data['month']}: ₹{data['total_spent']:,.2f}\n"
                    
                    response_text += f"\nCategory-wise Breakdown for {month_data['month']}:\n\n"
                    
                    # Sort categories by amount
                    categories = sorted(
                        month_data["spending_by_category"].items(),
                        key=lambda x: x[1].get("amount", 0),
                        reverse=True
                    )
                    
                    for category, details in categories:
                        amount = details.get("amount", 0)
                        percentage = details.get("percentage", 0)
                        response_text += f"{category}: ₹{amount:,.2f} ({percentage:.2f}%)\n"
            
            response = {
                "response": response_text,
                "query": query,
                "analytics_data": {
                    "data_source": "monthly_expense_analysis.json",
                    "intent": intent_data["intent"],
                    "month": intent_data["month"]
                },
                "has_investment_suggestion": False,
                "visualization": None,
                "uses_json_files": True
            }
            return add_followup_questions(response, query)
        except Exception as e:
            print(f"❌ Error processing monthly summary: {e}")
            # Fall through to normal processing
    
    # Extract analytics data for context
    analytics_data = extract_analytics_data(transactions)
    
    # Build system prompt with comprehensive query routing rules
    system_prompt = """You are an intelligent financial assistant for Paytm users analyzing transaction history and spending patterns.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📋 DATA SOURCES AVAILABLE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
NOTE: Tag, Merchant, and Monthly queries are auto-handled by specialized services.
You receive ONLY general/analytical queries. Other queries are already formatted.

Your data access:
- Transaction records with categories
- Spending analytics and trends  
- Month-over-month comparisons
- Category-wise breakdowns

Available data:
- Total spending: ₹{total_spending}
- Current month: ₹{current_month_spending}
- Top categories: {top_categories}
- Category spending: {category_spending}
- MoM comparison: {mom_comparison}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✨ RESPONSE QUALITY RULES (CRITICAL)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

1. **Numbers with Context**
   - Always use Indian format: ₹2,08,458.00
   - Add percentages: "₹50,000 (25% of total)"
   - Show trends: "+15% from last month"

2. **Structured Format**
   - Use **bold** for amounts and key info
   - Use bullet points (-) for lists
   - Use line breaks (\\n\\n) between sections
   - Use emojis sparingly (2-3 max)

3. **Always Include**
   - Transaction counts with amounts
   - Comparisons (vs other months/categories)
   - Trends (increasing/decreasing patterns)
   - Actionable insights ("Your highest spending was...")

4. **Response Style**
   - Conversational but professional
   - Concise (under 20 lines for most queries)
   - Specific numbers from data
   - Clear headings and structure

Example Format:
**Total Spending:** ₹50,000 (across 45 transactions)
**Current Month:** ₹15,000 (-16% from last month)

**Month-wise Breakdown:**
- November 2025: ₹15,000 (12 transactions)
- October 2025: ₹18,000 (18 transactions)
- September 2025: ₹17,000 (15 transactions)

**Top Categories:**
- Food: ₹12,000 (24%)
- Travel: ₹8,000 (16%)
- Shopping: ₹6,000 (12%)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
💰 INVESTMENT SUGGESTIONS (WHEN RELEVANT)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

**ONLY suggest when user asks about:**
- investments, invest, savings, save money
- future planning, financial planning, wealth
- retirement, mutual funds, stocks, gold

**DO NOT suggest for:**
- Regular spending queries
- Transaction history questions
- Category/merchant questions

**When suggesting:**
- **Paytm Money**: Nifty50, mutual funds (12% CAGR)
- **Paytm Gold**: Gold investments (historical returns)
- Mention current gold price if available

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━""".format(
        total_spending=analytics_data["total_spending"],
        current_month_spending=analytics_data["current_month_spending"],
        top_categories=analytics_data["top_categories"],
        category_spending=analytics_data["category_spending"],
        mom_comparison=analytics_data["mom_comparison"]
    )
    
    # Try to get investment suggestions only if query is specifically about investments/savings/future planning
    investment_context = ""
    investment_keywords = [
        "investment", "invest", "investments", "investing",
        "savings", "save money", "saving money", "save for", "saving tips", "savings tips",
        "future plan", "future planning", "plan for future",
        "find money", "make money", "earn money",
        "retirement", "retirement plan", "retirement planning",
        "mutual fund", "mutual funds", "stocks", "nifty", "sip",
        "financial planning", "wealth", "wealth creation",
        "gold", "paytm gold", "paytm money"
    ]
    
    query_lower_for_investment = query.lower()
    investment_data = None
    gold_data = None
    
    # Only show investment advice if query explicitly mentions investment-related topics
    if any(keyword in query_lower_for_investment for keyword in investment_keywords):
        suggestions = generate_investment_suggestions(transactions)
        
        # Get Paytm Gold information for cross-selling
        gold_data = get_paytm_gold_investment_info()
        
        if suggestions:
            top_suggestion = suggestions[0]
            investment_data = {
                "suggestions": suggestions,
                "top_suggestion": top_suggestion
            }
            
            # Build investment context with Paytm products
            gold_returns = gold_data["returns_2_years"]["return_percentage"]
            investment_context = f"\n\nInvestment Opportunities:\n\n1. Paytm Money (Stocks): {top_suggestion['message']} In 5 years, you could have ₹{top_suggestion['projections']['5_years']['future_value']:.2f} by investing ₹{top_suggestion['suggested_monthly_investment']:.2f}/month in Nifty50 with 12% CAGR.\n\n2. Paytm Gold: Gold has seen {gold_returns:.1f}% returns in the last 2 years. Current price: ₹{gold_data['current_price_per_gram']:.2f}/gram. You can start investing in gold from just ₹1 with secure digital storage."
    
    # Build user prompt with context
    user_prompt = f"{query}\n\n{investment_context}"
    
    try:
        client = get_openai_client()
        # Use AZURE_DEPLOYMENT_NAME or AZURE_MODEL_NAME, fallback to AZURE_OPENAI_MODEL
        model_name = os.getenv("AZURE_DEPLOYMENT_NAME") or os.getenv("AZURE_MODEL_NAME") or os.getenv("AZURE_OPENAI_MODEL", "gpt-4o")
        response = client.chat.completions.create(
            model=model_name,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            temperature=0.7,
            max_tokens=500
        )
        
        answer = response.choices[0].message.content
        
        # Detect if visualization is needed (use previous context for follow-up queries)
        viz_data = detect_query_type_and_extract_viz_data(query, transactions, previous_context)
        
        # Note: Nifty 50 and Gold charts are handled by frontend using local JSON data, not backend visualization
        
        result = {
            "response": answer,
            "query": query,
            "analytics_data": analytics_data,
            "has_investment_suggestion": bool(investment_context),
            "visualization": viz_data
        }
        
        # Add investment data if available
        if investment_data:
            result["investment_data"] = investment_data
        if gold_data:
            result["gold_data"] = gold_data
        
        return add_followup_questions(result, query)
    except Exception as e:
        # Fallback response if OpenAI fails
        # Still try to detect visualization even on error
        viz_data = detect_query_type_and_extract_viz_data(query, transactions, previous_context)
        
        error_response = {
            "response": f"I apologize, but I'm having trouble processing your query right now. However, I can tell you that your total spending is ₹{analytics_data['total_spending']} and your current month spending is ₹{analytics_data['current_month_spending']}. Please try again later.",
            "query": query,
            "analytics_data": analytics_data,
            "error": str(e),
            "visualization": viz_data
        }
        return add_followup_questions(error_response, query)


def get_quick_insights(transactions: List[Transaction]) -> Dict[str, Any]:
    """Get quick insights for the user"""
    trends = get_spending_trends(transactions)
    suggestions = generate_investment_suggestions(transactions)
    
    return {
        "insights": {
            "total_spending": trends["total_spending"],
            "current_month": trends["current_month_spending"],
            "top_category": trends["top_categories"][0] if trends["top_categories"] else None,
            "mom_change": trends["mom_comparison"].get("mom_percentage_change", 0)
        },
        "investment_suggestions": suggestions[:3] if suggestions else []
    }

