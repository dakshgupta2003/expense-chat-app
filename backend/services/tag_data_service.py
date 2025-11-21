"""
Service to handle tag-based transaction queries using 2025_tags.json
Provides insights on spending/receiving by tags with monthly breakdowns
"""

import json
from pathlib import Path
from typing import Dict, Any, List, Optional


class TagDataService:
    """Service to analyze tag-based spending/receiving data"""
    
    def __init__(self):
        self.base_path = Path(__file__).parent.parent.parent
        self.tags_file_path = self.base_path / "2025_tags.json"
        self._tags_data = None
        
        print(f"✅ Tag Data Service initialized")
        print(f"   Tags file: {self.tags_file_path.exists()}")
    
    def _load_tags_data(self) -> Dict:
        """Load tags data from JSON file"""
        if self._tags_data is None:
            try:
                with open(self.tags_file_path, 'r', encoding='utf-8') as f:
                    self._tags_data = json.load(f)
                print(f"✅ Loaded tags data")
            except Exception as e:
                print(f"❌ Error loading tags data: {e}")
                self._tags_data = {"tags": {}, "overallSummary": {}, "monthlySummary": {}}
        return self._tags_data
    
    def is_tag_query(self, query: str) -> bool:
        """
        Detect if query is about tags/categories
        
        Returns True if query mentions:
        - Keywords: tag, category, spent on, received on
        - Specific tag names (Food, Travel, Shopping, etc.)
        
        Returns False if query is about merchants (to avoid conflict)
        """
        query_lower = query.lower()
        
        # ❌ EXCLUSION: If query is about merchants, NOT a tag query
        merchant_exclusion_keywords = [
            "merchant", "merchants",  # English
            "dukaan", "dukaandar",  # Hindi: shop, shopkeeper
            "vyapari", "seller", "vendor"  # Hindi: trader/merchant
        ]
        
        # If merchant keyword found, this is NOT a tag query
        if any(keyword in query_lower for keyword in merchant_exclusion_keywords):
            return False
        
        # Tag keywords (English + Hindi)
        tag_keywords = [
            # English
            "tag", "category", "spent on", "received on", "spending on", "expenses on", "paid for",
            # Hindi (Roman script)
            "kharcha", "kharche", "kharch",  # expense/spending
            "prapt", "mila", "aaya",  # received
            "tag pr", "category me"  # on tag, in category
        ]
        
        # Common tag names (without emojis for matching) - English + Hindi
        tag_names = [
            # English
            "food", "travel", "shopping", "groceries", "money transfer", "money received",
            "miscellaneous", "transfers", "self-transfer", "services", "medical", "taxi",
            "automatic payment", "financial", "bill payment", "education", "entertainment",
            "transport", "healthcare",
            # Hindi (Roman script)
            "khana", "khaane", "khane",  # food
            "safar", "yatra",  # travel
            "khareedari",  # shopping
            "kirana", "sabzi",  # groceries
            "transport", "sawari", "gaadi"  # transport
        ]
        
        # Check if query contains tag keywords or tag names
        has_tag_keyword = any(keyword in query_lower for keyword in tag_keywords)
        has_tag_name = any(tag_name in query_lower for tag_name in tag_names)
        
        return has_tag_keyword or has_tag_name
    
    def extract_tag_from_query(self, query: str) -> Optional[str]:
        """
        Extract tag name from query
        
        Returns:
            Tag name as it appears in the JSON file (with emoji) or None
        """
        query_lower = query.lower()
        data = self._load_tags_data()
        tags = data.get("tags", {})
        
        # Hindi to English tag mapping (Roman script)
        hindi_tag_mapping = {
            "khana": "food",
            "khaane": "food",
            "khane": "food",
            "safar": "travel",
            "yatra": "travel",
            "khareedari": "shopping",
            "kirana": "groceries",
            "sabzi": "groceries",
            "sawari": "transport",
            "gaadi": "transport",
            "vehicle": "transport"
        }
        
        # First, check if query contains Hindi words and map to English
        for hindi_word, english_tag in hindi_tag_mapping.items():
            if hindi_word in query_lower:
                # Find the actual tag name with emoji in JSON
                for tag_name in tags.keys():
                    tag_name_clean = ''.join(c for c in tag_name if c.isalnum() or c.isspace()).lower().strip()
                    if english_tag == tag_name_clean:
                        return tag_name
        
        # Try to match with actual tag names from JSON (English)
        for tag_name in tags.keys():
            # Remove emoji for matching, keep full name for return
            tag_name_clean = ''.join(c for c in tag_name if c.isalnum() or c.isspace()).lower().strip()
            
            if tag_name_clean in query_lower:
                return tag_name
        
        return None
    
    def extract_month_from_query(self, query: str) -> Optional[str]:
        """Extract month from query (returns format like '2025-09')"""
        query_lower = query.lower()
        
        month_mapping = {
            "september": "2025-09",
            "sep": "2025-09",
            "october": "2025-10",
            "oct": "2025-10",
            "november": "2025-11",
            "nov": "2025-11"
        }
        
        for month_name, month_key in month_mapping.items():
            if month_name in query_lower:
                return month_key
        
        return None
    
    def get_tag_insights(self, query: str) -> Dict[str, Any]:
        """
        Get tag-based insights based on query
        
        Returns comprehensive insights about spending/receiving on a specific tag
        """
        data = self._load_tags_data()
        tag_name = self.extract_tag_from_query(query)
        month = self.extract_month_from_query(query)
        
        if not tag_name:
            # Return top tags if no specific tag mentioned
            return self._get_top_tags_summary(data)
        
        if tag_name not in data.get("tags", {}):
            return {
                "error": f"Tag '{tag_name}' not found",
                "available_tags": list(data.get("tags", {}).keys())
            }
        
        tag_data = data["tags"][tag_name]
        summary = tag_data["summary"]
        monthly = tag_data.get("monthlyBreakdown", {})
        
        result = {
            "tag": tag_name,
            "query": query,
            "total_spent": summary["totalSpent"],
            "total_received": summary["totalReceived"],
            "net_amount": summary["netAmount"],
            "transaction_count": summary["transactionCount"],
            "avg_transaction": summary["avgTransactionAmount"],
            "monthly_breakdown": monthly,
            "overall_context": data.get("overallSummary", {})
        }
        
        # Add month-specific data if requested
        if month and month in monthly:
            result["requested_month"] = month
            result["month_data"] = monthly[month]
        
        return result
    
    def _get_top_tags_summary(self, data: Dict) -> Dict[str, Any]:
        """Get summary of top spending tags"""
        tags = data.get("tags", {})
        
        # Sort tags by total spent (descending)
        sorted_tags = sorted(
            tags.items(),
            key=lambda x: x[1]["summary"]["totalSpent"],
            reverse=True
        )
        
        top_5 = []
        for tag_name, tag_info in sorted_tags[:5]:
            top_5.append({
                "tag": tag_name,
                "spent": tag_info["summary"]["totalSpent"],
                "received": tag_info["summary"]["totalReceived"],
                "net": tag_info["summary"]["netAmount"],
                "transactions": tag_info["summary"]["transactionCount"]
            })
        
        return {
            "type": "top_tags_summary",
            "top_tags": top_5,
            "overall_summary": data.get("overallSummary", {}),
            "available_tags": list(tags.keys())
        }
    
    def get_tag_chart_data(self, query: str) -> Optional[Dict[str, Any]]:
        """
        Get chart-ready data for tag spending visualization over 3 months
        
        Returns chart data in format ready for frontend line chart:
        {
            "type": "tag_spending_chart",
            "tag_name": "🥘 Food",
            "months": ["September", "October", "November"],
            "spent": [644.18, 1055.40, 385.00],
            "received": [0.00, 0.00, 0.00],
            "currency": "INR",
            "period": "September - November 2025",
            "hasReceived": false
        }
        """
        data = self._load_tags_data()
        tag_name = self.extract_tag_from_query(query)
        
        if not tag_name:
            return None
        
        tags = data.get("tags", {})
        if tag_name not in tags:
            return None
        
        tag_info = tags[tag_name]
        monthly_data = tag_info.get("monthlyBreakdown", {})
        
        # Sort months chronologically
        month_order = ["2025-09", "2025-10", "2025-11"]
        month_names = ["September", "October", "November"]
        
        spent_values = []
        received_values = []
        
        for month_key in month_order:
            month_data = monthly_data.get(month_key, {})
            spent_values.append(round(month_data.get("spent", 0), 2))
            received_values.append(round(month_data.get("received", 0), 2))
        
        # Check if tag has any received amounts
        has_received = any(val > 0 for val in received_values)
        
        return {
            "type": "tag_spending_chart",
            "tag_name": tag_name,
            "months": month_names,
            "spent": spent_values,
            "received": received_values,
            "currency": "INR",
            "period": "September - November 2025",
            "hasReceived": has_received,
            "totalSpent": sum(spent_values),
            "totalReceived": sum(received_values)
        }
    
    def format_tag_response(self, insights: Dict[str, Any]) -> str:
        """
        Format tag insights into a readable response
        
        Returns markdown-formatted string ready for LLM or direct use
        """
        if "error" in insights:
            return f"❌ {insights['error']}\n\n**Available tags:** {', '.join(insights['available_tags'][:10])}..."
        
        if insights.get("type") == "top_tags_summary":
            response = "**📊 Your Top Spending Tags:**\n\n"
            
            for idx, tag_info in enumerate(insights["top_tags"], 1):
                response += f"{idx}. **{tag_info['tag']}**\n"
                response += f"   - Spent: ₹{tag_info['spent']:,.2f}\n"
                response += f"   - Received: ₹{tag_info['received']:,.2f}\n"
                response += f"   - Net: ₹{tag_info['net']:,.2f}\n"
                response += f"   - Transactions: {tag_info['transactions']}\n\n"
            
            overall = insights["overall_summary"]
            response += f"\n**Overall Total:**\n"
            response += f"- Total Spent: ₹{overall.get('totalSpent', 0):,.2f}\n"
            response += f"- Total Received: ₹{overall.get('totalReceived', 0):,.2f}\n"
            response += f"- Transactions: {overall.get('totalTransactionCount', 0)}\n"
            
            return response
        
        # Specific tag insights
        response = f"**{insights['tag']} Insights:**\n\n"
        response += f"💰 **Summary:**\n"
        response += f"- Total Spent: ₹{insights['total_spent']:,.2f}\n"
        response += f"- Total Received: ₹{insights['total_received']:,.2f}\n"
        response += f"- Net Amount: ₹{insights['net_amount']:,.2f}\n"
        response += f"- Transactions: {insights['transaction_count']}\n"
        response += f"- Avg per transaction: ₹{insights['avg_transaction']:,.2f}\n\n"
        
        # Monthly breakdown
        if insights.get("monthly_breakdown"):
            response += "📅 **Monthly Breakdown:**\n"
            for month, data in sorted(insights["monthly_breakdown"].items()):
                month_name = {
                    "2025-09": "September",
                    "2025-10": "October",
                    "2025-11": "November"
                }.get(month, month)
                
                response += f"**{month_name}:** "
                response += f"Spent ₹{data['spent']:,.2f}, "
                response += f"Received ₹{data['received']:,.2f}, "
                response += f"{data['transactionCount']} transactions\n"
        
        return response


# Global instance
_tag_data_service = None

def get_tag_data_service() -> TagDataService:
    """Get or create global tag data service instance"""
    global _tag_data_service
    if _tag_data_service is None:
        _tag_data_service = TagDataService()
    return _tag_data_service

