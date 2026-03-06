"""
Merchant Transaction Data Service
Loads and analyzes merchant transactions from local JSON file
"""

import json
import os
from typing import Dict, List, Any, Optional, Tuple
from pathlib import Path
import re


class MerchantDataService:
    """Service for loading and analyzing merchant transaction data"""
    
    def __init__(self):
        # Path to the merchant transactions JSON file
        self.data_path = Path(__file__).parent.parent.parent / "merchant_transactions_2025.json"
        self.data: Optional[Dict] = None
        self.last_loaded = None
    
    def load_data(self) -> Dict:
        """Load merchant transaction data from JSON file"""
        try:
            with open(self.data_path, 'r', encoding='utf-8') as f:
                self.data = json.load(f)
            print(f"✅ Merchant data loaded successfully from {self.data_path}")
            return self.data
        except FileNotFoundError:
            print(f"❌ Merchant data file not found: {self.data_path}")
            raise
        except json.JSONDecodeError as e:
            print(f"❌ Invalid JSON in merchant data file: {e}")
            raise
        except Exception as e:
            print(f"❌ Error loading merchant data: {e}")
            raise
    
    def get_data(self) -> Dict:
        """Get data (load if not already loaded)"""
        if self.data is None:
            self.load_data()
        return self.data
    
    def is_merchant_query(self, query: str) -> bool:
        """Detect if query is merchant-related (English + Hindi - both Roman & Devanagari)"""
        query_lower = query.lower()
        
        # Merchant-specific keywords (English + Hindi in both Roman & Devanagari script)
        merchant_keywords = [
            # English
            'merchant', 'merchants', 'store', 'shop', 'vendor', 'seller',
            'uber', 'blinkit', 'zomato', 'swiggy', 'hungerbox',
            'metro', 'recharge', 'airtel', 'jio',
            'bought from', 'paid to', 'spent at', 'purchased from',
            'transaction with', 'payment to', 'garg', 'abhibus',
            # Hindi (Roman script)
            'dukaan', 'dukaandar',  # shop, shopkeeper
            'vyapari',  # trader/merchant
            # Hindi (Devanagari script)
            'मर्चेंट', 'मर्चेंट्स',  # merchant, merchants
            'दुकान', 'दुकानदार',  # shop, shopkeeper
            'व्यापारी',  # trader
            'खरीदा', 'खरीदी',  # bought
            'भुगतान',  # payment
            'लेनदेन'  # transaction
        ]
        
        return any(keyword in query_lower for keyword in merchant_keywords)
    
    def extract_merchant_name(self, query: str) -> Optional[str]:
        """Extract merchant name from query"""
        query_lower = query.lower()
        
        # Common patterns
        patterns = [
            r'(?:spent (?:at|on|with)|paid to|bought from|transaction(?:s)? (?:with|from|at)) ([a-z\s]+)',
            r'(?:show|get|find|list) .*?([a-z\s]+) transaction',
            r'(uber|blinkit|zomato|swiggy|hungerbox|metro|airtel|jio|garg|abhibus)'
        ]
        
        for pattern in patterns:
            match = re.search(pattern, query_lower)
            if match and match.group(1):
                return match.group(1).strip()
        
        return None
    
    def extract_month(self, query: str) -> Optional[str]:
        """Extract month from query, including relative time queries"""
        query_lower = query.lower()
        
        # Relative time queries (based on available data: September, October, November 2025)
        # Current month = November (latest available)
        # Last month = October
        # Two months ago = September
        if any(phrase in query_lower for phrase in ["current month", "this month", "for this month", "in this month"]):
            return "november"  # Current month is November (latest available data)
        elif any(phrase in query_lower for phrase in ["last month", "previous month", "past month", "in last month", "for last month"]):
            return "october"  # Last month is October
        elif any(phrase in query_lower for phrase in ["two months ago", "2 months ago", "second last month"]):
            return "september"  # Two months ago is September
        elif "three months ago" in query_lower or "3 months ago" in query_lower:
            return "september"  # Three months ago is also September (earliest available)
        
        # Explicit month name detection (only if relative query not found)
        month_map = {
            'january': 'january', 'jan': 'january',
            'february': 'february', 'feb': 'february',
            'march': 'march', 'mar': 'march',
            'april': 'april', 'apr': 'april',
            'may': 'may',
            'june': 'june', 'jun': 'june',
            'july': 'july', 'jul': 'july',
            'august': 'august', 'aug': 'august',
            'september': 'september', 'sep': 'september', 'sept': 'september',
            'october': 'october', 'oct': 'october',
            'november': 'november', 'nov': 'november',
            'december': 'december', 'dec': 'december'
        }
        
        for key, value in month_map.items():
            if key in query_lower:
                return value
        
        return None
    
    def get_all_transactions(self, month_filter: Optional[str] = None) -> List[Dict]:
        """Get all transactions (optionally filtered by month)"""
        data = self.get_data()
        all_transactions = []
        
        if month_filter:
            month_data = data.get('months', {}).get(month_filter)
            if month_data:
                transactions = month_data.get('transactions', [])
                for txn in transactions:
                    txn_copy = txn.copy()
                    txn_copy['month'] = month_filter
                    all_transactions.append(txn_copy)
        else:
            # Get transactions from all months
            for month_key, month_data in data.get('months', {}).items():
                transactions = month_data.get('transactions', [])
                for txn in transactions:
                    txn_copy = txn.copy()
                    txn_copy['month'] = month_key
                    all_transactions.append(txn_copy)
        
        return all_transactions
    
    def search_by_merchant(self, merchant_name: str, month_filter: Optional[str] = None) -> List[Dict]:
        """Search transactions by merchant name"""
        all_transactions = self.get_all_transactions(month_filter)
        search_term = merchant_name.lower()
        
        matched_transactions = [
            txn for txn in all_transactions
            if search_term in txn.get('merchant_name', '').lower()
        ]
        
        return matched_transactions
    
    def get_top_merchants(self, limit: int = 10, month_filter: Optional[str] = None) -> List[Dict]:
        """Get top merchants by spending"""
        data = self.get_data()
        merchant_summaries = []
        
        if month_filter:
            month_data = data.get('months', {}).get(month_filter)
            if month_data and month_data.get('merchant_wise_summary'):
                merchant_summaries = month_data['merchant_wise_summary']
        else:
            # Aggregate across all months
            merchant_map = {}
            
            for month_key, month_data in data.get('months', {}).items():
                for txn in month_data.get('transactions', []):
                    merchant = txn.get('merchant_name')
                    amount = txn.get('amount_paid_inr', 0)
                    
                    if merchant in merchant_map:
                        merchant_map[merchant]['total_amount_inr'] += amount
                        merchant_map[merchant]['total_transactions'] += 1
                    else:
                        merchant_map[merchant] = {
                            'merchant_name': merchant,
                            'total_amount_inr': amount,
                            'total_transactions': 1
                        }
            
            merchant_summaries = sorted(
                merchant_map.values(),
                key=lambda x: x['total_amount_inr'],
                reverse=True
            )
        
        return merchant_summaries[:limit]
    
    def get_transactions_above_amount(self, amount: float, month_filter: Optional[str] = None) -> List[Dict]:
        """Get transactions above a certain amount"""
        all_transactions = self.get_all_transactions(month_filter)
        return [txn for txn in all_transactions if txn.get('amount_paid_inr', 0) >= amount]
    
    def get_transactions_below_amount(self, amount: float, month_filter: Optional[str] = None) -> List[Dict]:
        """Get transactions below a certain amount"""
        all_transactions = self.get_all_transactions(month_filter)
        return [txn for txn in all_transactions if txn.get('amount_paid_inr', 0) <= amount]
    
    def get_total_spending_by_merchant(self, merchant_name: str, month_filter: Optional[str] = None) -> Dict:
        """Get total spending by merchant"""
        transactions = self.search_by_merchant(merchant_name, month_filter)
        
        total = sum(txn.get('amount_paid_inr', 0) for txn in transactions)
        count = len(transactions)
        
        return {
            'merchant': merchant_name,
            'total_amount': total,
            'transaction_count': count,
            'transactions': transactions
        }
    
    def analyze_query(self, query: str) -> Dict[str, Any]:
        """Analyze query and get relevant data"""
        merchant_name = self.extract_merchant_name(query)
        month = self.extract_month(query)
        query_lower = query.lower()
        
        result = {
            'query': query,
            'type': 'general',
            'data': None,
            'context': {},
            'ambiguous': False  # Never ask for clarification - show all months by default
        }
        
        # Default behavior: If no month specified, show all available months
        # No need to check for ambiguity - always show data
        
        # Top merchants query
        if any(keyword in query_lower for keyword in ['top', 'most', 'highest']):
            result['type'] = 'top_merchants'
            result['data'] = self.get_top_merchants(10, month)
            result['context'] = {'month': month or 'all', 'limit': 10}
            # ambiguous = False (show all data by default)
        
        # Specific merchant query
        elif merchant_name:
            result['type'] = 'merchant_transactions'
            result['data'] = self.get_total_spending_by_merchant(merchant_name, month)
            result['context'] = {'merchant': merchant_name, 'month': month or 'all'}
            # ambiguous = False (show all data by default)
        
        # Amount-based query
        elif any(keyword in query_lower for keyword in ['above', 'more than', 'greater than']):
            amount_match = re.search(r'(\d+)', query_lower)
            if amount_match:
                amount = float(amount_match.group(1))
                result['type'] = 'amount_filter'
                result['data'] = self.get_transactions_above_amount(amount, month)
                result['context'] = {'amount': amount, 'filter': 'above', 'month': month or 'all'}
                # ambiguous = False (show all data by default)
        
        # General merchant list
        else:
            result['type'] = 'all_transactions'
            result['data'] = self.get_all_transactions(month)
            result['context'] = {'month': month or 'all'}
            # ambiguous = False (show all data by default)
        
        return result
    
    def format_summary(self) -> Dict[str, Any]:
        """Format data summary for display"""
        if self.data is None:
            return {'error': 'No merchant data loaded'}
        
        months = self.data.get('months', {})
        return {
            'user_id': self.data.get('user_id'),
            'year': self.data.get('year'),
            'total_transactions': self.data.get('total_transactions_year'),
            'total_amount': self.data.get('total_amount_paid_year'),
            'months_available': list(months.keys()),
            'months_count': len(months)
        }
    
    def get_merchant_chart_data(self, merchant_analysis: Dict[str, Any]) -> Dict[str, Any]:
        """
        Generate chart data for merchant queries to pass to frontend
        Returns: Dict with type, totalAmount, transactionCount, and period
        """
        if not merchant_analysis or not merchant_analysis.get('data'):
            return None
        
        data = merchant_analysis['data']
        context = merchant_analysis.get('context', {})
        month = context.get('month')
        query_type = merchant_analysis.get('type', '')
        
        # Determine period
        if month and month != 'all':
            period = f"{month.capitalize()} 2025"
        else:
            # All months
            period = "Sep - Nov 2025"
        
        # Calculate totals based on data type
        if isinstance(data, list):
            if query_type == 'all_transactions' or query_type == 'merchant_transactions' or query_type == 'amount_filter':
                # List of individual transactions - calculate from transactions
                total_amount = sum(txn.get('amount_paid_inr', 0) for txn in data)
                total_transactions = len(data)
            elif query_type == 'top_merchants':
                # List of merchant summaries - use their aggregated values
                # Field names from JSON: total_amount_inr, total_transactions
                total_amount = sum(item.get('total_amount_inr', 0) for item in data)
                total_transactions = sum(item.get('total_transactions', 0) for item in data)
                print(f"📊 Top merchants chart data: {len(data)} merchants, Total: ₹{total_amount}, Transactions: {total_transactions}")
            else:
                # Fallback: try to sum amount_paid_inr from transactions
                total_amount = sum(item.get('amount_paid_inr', 0) for item in data)
                total_transactions = len(data)
        else:
            # Unexpected data format
            print(f"⚠️ Unexpected data format in get_merchant_chart_data: {type(data)}")
            return None
        
        return {
            "type": "merchant_spending",
            "totalAmount": float(total_amount),
            "transactionCount": int(total_transactions),
            "period": period,
            "month": month or "all"
        }


# Singleton instance
merchant_data_service = MerchantDataService()

