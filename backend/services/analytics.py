from typing import List, Dict, Any
from datetime import datetime, timedelta
from collections import defaultdict
from ..models.transaction import Transaction
from ..utils.category_mapper import get_category_from_transaction, group_transactions_by_category


def get_category_spending(transactions: List[Transaction]) -> Dict[str, float]:
    """Calculate total spending per category (in rupees)"""
    category_totals = defaultdict(float)
    
    for txn in transactions:
        # Only count DEBIT transactions (spending)
        if txn.txnIndicator == 2:  # DEBIT
            category = get_category_from_transaction(txn)
            # Convert from paisa to rupees
            amount_rupees = txn.amount / 100.0
            category_totals[category] += amount_rupees
    
    return dict(category_totals)


def get_month_over_month_comparison(transactions: List[Transaction]) -> Dict[str, Any]:
    """Calculate month-over-month spending comparison"""
    # Group transactions by month
    monthly_spending = defaultdict(lambda: defaultdict(float))
    
    for txn in transactions:
        if txn.txnIndicator == 2:  # DEBIT
            # Convert timestamp to datetime
            txn_date = datetime.fromtimestamp(txn.txnDate / 1000)
            month_key = txn_date.strftime("%Y-%m")
            category = get_category_from_transaction(txn)
            amount_rupees = txn.amount / 100.0
            monthly_spending[month_key][category] += amount_rupees
    
    # Sort months
    sorted_months = sorted(monthly_spending.keys(), reverse=True)
    
    # Calculate totals per month
    monthly_totals = {}
    for month in sorted_months:
        monthly_totals[month] = sum(monthly_spending[month].values())
    
    # Calculate category-wise MoM comparison
    category_mom = {}
    all_categories = set()
    for month_data in monthly_spending.values():
        all_categories.update(month_data.keys())
    
    for category in all_categories:
        category_data = []
        for month in sorted_months:
            amount = monthly_spending[month].get(category, 0)
            category_data.append({
                "month": month,
                "amount": round(amount, 2)
            })
        category_mom[category] = category_data
    
    # Calculate percentage change for last 2 months
    mom_change = None
    if len(sorted_months) >= 2:
        current_month_total = monthly_totals[sorted_months[0]]
        previous_month_total = monthly_totals[sorted_months[1]]
        if previous_month_total > 0:
            mom_change = round(((current_month_total - previous_month_total) / previous_month_total) * 100, 2)
        else:
            mom_change = 100.0 if current_month_total > 0 else 0.0
    
    return {
        "monthly_totals": {month: round(amount, 2) for month, amount in monthly_totals.items()},
        "category_wise": category_mom,
        "mom_percentage_change": mom_change,
        "months": sorted_months
    }


def get_top_categories(transactions: List[Transaction], top_n: int = 5) -> List[Dict[str, Any]]:
    """Get top N spending categories"""
    category_spending = get_category_spending(transactions)
    
    # Sort by amount descending
    sorted_categories = sorted(
        category_spending.items(),
        key=lambda x: x[1],
        reverse=True
    )[:top_n]
    
    return [
        {
            "category": category,
            "amount": round(amount, 2),
            "percentage": round((amount / sum(category_spending.values())) * 100, 2) if sum(category_spending.values()) > 0 else 0
        }
        for category, amount in sorted_categories
    ]


def get_total_spending(transactions: List[Transaction]) -> float:
    """Calculate total spending (in rupees)"""
    total = sum(
        txn.amount / 100.0
        for txn in transactions
        if txn.txnIndicator == 2  # DEBIT
    )
    return round(total, 2)


def get_current_month_spending(transactions: List[Transaction]) -> float:
    """Calculate spending for current month"""
    now = datetime.now()
    current_month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    current_month_start_ts = int(current_month_start.timestamp() * 1000)
    
    total = sum(
        txn.amount / 100.0
        for txn in transactions
        if txn.txnIndicator == 2 and txn.txnDate >= current_month_start_ts
    )
    return round(total, 2)


def get_current_month_category_spending(transactions: List[Transaction]) -> Dict[str, float]:
    """Calculate category-wise spending for current month only (in rupees)"""
    now = datetime.now()
    current_month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    current_month_start_ts = int(current_month_start.timestamp() * 1000)
    
    category_totals = defaultdict(float)
    
    for txn in transactions:
        # Only count DEBIT transactions (spending) from current month
        if txn.txnIndicator == 2 and txn.txnDate >= current_month_start_ts:
            category = get_category_from_transaction(txn)
            # Convert from paisa to rupees
            amount_rupees = txn.amount / 100.0
            category_totals[category] += amount_rupees
    
    return dict(category_totals)


def get_spending_trends(transactions: List[Transaction]) -> Dict[str, Any]:
    """Get overall spending trends and insights"""
    category_spending = get_category_spending(transactions)
    total_spending = sum(category_spending.values())
    top_categories = get_top_categories(transactions, top_n=3)
    mom_comparison = get_month_over_month_comparison(transactions)
    current_month = get_current_month_spending(transactions)
    
    return {
        "total_spending": round(total_spending, 2),
        "current_month_spending": current_month,
        "top_categories": top_categories,
        "category_breakdown": {cat: round(amt, 2) for cat, amt in category_spending.items()},
        "mom_comparison": mom_comparison,
        "total_categories": len(category_spending),
        "total_transactions": len([t for t in transactions if t.txnIndicator == 2])
    }

