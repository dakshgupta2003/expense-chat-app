"""
Service to load and analyze data from local JSON files
This replaces Elasticsearch queries with direct JSON file access
"""

import json
import os
from pathlib import Path
from typing import Dict, Any, List, Optional

class JSONDataService:
    """Service to read spending data from local JSON files"""
    
    def __init__(self):
        # Get the project root directory
        self.base_path = Path(__file__).parent.parent.parent
        
        # Paths to JSON files
        self.monthly_analysis_path = self.base_path / "monthly_expense_analysis.json"
        self.merchant_data_path = self.base_path / "merchant_transactions_2025.json"
        self.all_transactions_path = self.base_path / "2025_transactions.json"
        
        # Cache loaded data
        self._monthly_data = None
        self._merchant_data = None
        self._all_transactions = None
        
        print(f"✅ JSON Data Service initialized")
        print(f"   Monthly analysis: {self.monthly_analysis_path.exists()}")
        print(f"   Merchant data: {self.merchant_data_path.exists()}")
        print(f"   All transactions: {self.all_transactions_path.exists()}")
    
    def _load_monthly_analysis(self) -> Dict:
        """Load monthly expense analysis JSON"""
        if self._monthly_data is None:
            try:
                with open(self.monthly_analysis_path, 'r', encoding='utf-8') as f:
                    self._monthly_data = json.load(f)
                print(f"✅ Loaded monthly analysis data")
            except Exception as e:
                print(f"❌ Error loading monthly analysis: {e}")
                self._monthly_data = {"monthly_data": {}}
        return self._monthly_data
    
    def _load_merchant_data(self) -> Dict:
        """Load merchant transactions JSON"""
        if self._merchant_data is None:
            try:
                with open(self.merchant_data_path, 'r', encoding='utf-8') as f:
                    self._merchant_data = json.load(f)
                print(f"✅ Loaded merchant data")
            except Exception as e:
                print(f"❌ Error loading merchant data: {e}")
                self._merchant_data = {"months": {}}
        return self._merchant_data
    
    def _load_all_transactions(self) -> Dict:
        """Load all transactions from 2025_transactions.json"""
        if self._all_transactions is None:
            try:
                with open(self.all_transactions_path, 'r', encoding='utf-8') as f:
                    self._all_transactions = json.load(f)
                print(f"✅ Loaded all transactions data")
            except Exception as e:
                print(f"❌ Error loading all transactions: {e}")
                self._all_transactions = {"transactions": [], "entityId": None}
        return self._all_transactions
    
    def get_all_transactions(self, user_id: Optional[str] = None) -> List[Dict]:
        """
        Get all transactions from JSON file
        
        Args:
            user_id: Optional user ID to filter transactions
            
        Returns:
            List of transaction dictionaries
        """
        data = self._load_all_transactions()
        transactions = data.get('transactions', [])
        
        # Filter by user_id if provided
        if user_id and data.get('entityId') != user_id:
            # If the file's entityId doesn't match, return empty list
            return []
        
        return transactions
    
    def get_month_summary(self, month: str = "november") -> Dict[str, Any]:
        """
        Get spending summary for a specific month
        
        Args:
            month: Month name (november, october, september)
            
        Returns:
            Dict with total_spent, total_received, categories, etc.
        """
        data = self._load_monthly_analysis()
        month_key = f"{month.lower()}_2025"
        
        if month_key not in data.get("monthly_data", {}):
            return {
                "error": f"No data found for {month} 2025",
                "available_months": list(data.get("monthly_data", {}).keys())
            }
        
        month_data = data["monthly_data"][month_key]
        
        # Format response
        return {
            "month": month.capitalize() + " 2025",
            "total_spent": month_data["summary"]["total_spent"]["amount"],
            "total_received": month_data["summary"]["total_received"]["amount"],
            "transaction_count_spent": month_data["summary"]["total_spent"]["transaction_count"],
            "transaction_count_received": month_data["summary"]["total_received"]["transaction_count"],
            "net_balance": month_data["summary"].get("net_balance", {}).get("amount", 0),
            "spending_by_category": month_data.get("spending_by_tag", {}),
            "received_by_category": month_data.get("received_by_tag", {}),
            "analysis_period": month_data.get("analysis_period", {})
        }
    
    def get_all_months_summary(self) -> Dict[str, Any]:
        """Get summary for all available months"""
        data = self._load_monthly_analysis()
        months = data.get("monthly_data", {})
        
        summary = {
            "total_months": len(months),
            "months": {}
        }
        
        for month_key, month_data in months.items():
            month_name = month_key.replace("_", " ").title()
            summary["months"][month_key] = {
                "month": month_name,
                "total_spent": month_data["summary"]["total_spent"]["amount"],
                "total_received": month_data["summary"]["total_received"]["amount"],
                "transaction_count": month_data["summary"]["total_spent"]["transaction_count"],
                "net_balance": month_data["summary"].get("net_balance", {}).get("amount", 0)
            }
        
        return summary
    
    def get_merchant_transactions(self, month: Optional[str] = None) -> Dict[str, Any]:
        """Get merchant transaction data"""
        data = self._load_merchant_data()
        
        if month:
            month_key = month.lower()
            if month_key in data.get("months", {}):
                return data["months"][month_key]
            else:
                return {
                    "error": f"No merchant data for {month}",
                    "available_months": list(data.get("months", {}).keys())
                }
        
        # Return all months
        return data.get("months", {})
    
    def detect_query_intent(self, query: str) -> Dict[str, Any]:
        """
        Detect what the user is asking for
        
        Returns:
            Dict with intent and extracted entities
        """
        query_lower = query.lower()
        
        # Month detection - check for relative time queries first
        month = None
        
        # Relative time queries (based on available data: September, October, November 2025)
        # Current month = November (latest available)
        # Last month = October
        # Two months ago = September
        if any(phrase in query_lower for phrase in ["current month", "this month", "for this month", "in this month"]):
            month = "november"  # Current month is November (latest available data)
        elif any(phrase in query_lower for phrase in ["last month", "previous month", "past month", "in last month", "for last month"]):
            month = "october"  # Last month is October
        elif any(phrase in query_lower for phrase in ["two months ago", "2 months ago", "second last month"]):
            month = "september"  # Two months ago is September
        elif "three months ago" in query_lower or "3 months ago" in query_lower:
            month = "september"  # Three months ago is also September (earliest available)
        
        # Explicit month name detection (only if relative query not found)
        if month is None:
            if "november" in query_lower or "nov" in query_lower:
                month = "november"
            elif "october" in query_lower or "oct" in query_lower:
                month = "october"
            elif "september" in query_lower or "sep" in query_lower:
                month = "september"
        
        # Intent detection
        intent = "general"
        if any(word in query_lower for word in ["spend", "spending", "spent", "expense", "expenses", "kharch", "खर्च"]):
            if "merchant" in query_lower or "transactions" in query_lower:
                intent = "merchant_analysis"
            else:
                intent = "spending_summary"
        elif any(word in query_lower for word in ["merchant", "vendor", "store"]):
            intent = "merchant_analysis"
        elif any(word in query_lower for word in ["received", "income", "credit", "mila", "मिला"]):
            intent = "received_summary"
        
        # Default to November if no month specified and intent is spending/received summary
        if month is None and intent in ["spending_summary", "received_summary"]:
            month = "november"
        
        return {
            "intent": intent,
            "month": month,
            "wants_all_months": "all" in query_lower or "total" in query_lower or "overall" in query_lower
        }


# Global instance
_json_data_service = None

def get_json_data_service() -> JSONDataService:
    """Get or create global JSON data service instance"""
    global _json_data_service
    if _json_data_service is None:
        _json_data_service = JSONDataService()
    return _json_data_service

