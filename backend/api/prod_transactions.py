from fastapi import APIRouter, HTTPException
from typing import List, Optional
import json
import os
from pathlib import Path

router = APIRouter(prefix="/api/prod-transactions", tags=["prod-transactions"])

# Path to the 2025 transactions JSON file
TRANSACTIONS_FILE = Path(__file__).parent.parent.parent / "2025_transactions.json"


@router.get("", response_model=List[dict])
async def get_prod_transactions(
    user_id: str = "1417094886",
    limit: Optional[int] = 500,
    offset: Optional[int] = 0
):
    """Get real production transactions for 2025 from Elasticsearch data"""
    try:
        # Load the transactions from JSON file
        with open(TRANSACTIONS_FILE, 'r') as f:
            data = json.load(f)
        
        transactions = data.get('transactions', [])
        
        # Filter by user_id if needed
        if user_id != data.get('entityId'):
            return []
        
        # Apply pagination
        paginated_transactions = transactions[offset:offset + limit]
        
        return paginated_transactions
    except FileNotFoundError:
        raise HTTPException(
            status_code=404, 
            detail="Production transactions file not found"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/summary")
async def get_prod_summary(user_id: str = "1417094886", month: str = "november"):
    """Get spending summary for a specific month from 2025 transactions"""
    try:
        # Load the transactions from JSON file
        with open(TRANSACTIONS_FILE, 'r') as f:
            data = json.load(f)
        
        transactions = data.get('transactions', [])
        
        # Define month boundaries (timestamps in milliseconds) for 2025
        month_boundaries = {
            "september": (1756665000000, 1759256999000),  # Sep 1 - Sep 30, 2025
            "october": (1759257000000, 1761935399000),    # Oct 1 - Oct 31, 2025
            "november": (1761935400000, 1764527399000)    # Nov 1 - Nov 30, 2025
        }
        
        month_names = {
            "september": "September 2025",
            "october": "October 2025",
            "november": "November 2025"
        }
        
        # Get month boundaries
        month_key = month.lower()
        if month_key not in month_boundaries:
            month_key = "november"  # Default to November
        
        start_ts, end_ts = month_boundaries[month_key]
        month_name = month_names[month_key]
        
        # Filter transactions by month
        month_transactions = [
            txn for txn in transactions
            if start_ts <= txn.get('txnDate', 0) < end_ts
        ]
        
        # Calculate spending for the specific month (debit transactions only)
        month_spent = sum(
            txn['amount'] / 100  # Convert paisa to rupees
            for txn in month_transactions 
            if txn.get('txnIndicator') == 2  # 2 = debit
        )
        
        # Calculate received for the specific month (credit transactions)
        month_received = sum(
            txn['amount'] / 100  # Convert paisa to rupees
            for txn in month_transactions 
            if txn.get('txnIndicator') == 1  # 1 = credit
        )
        
        # Calculate total for all months (for reference)
        total_spent = sum(
            txn['amount'] / 100
            for txn in transactions 
            if txn.get('txnIndicator') == 2
        )
        
        total_received = sum(
            txn['amount'] / 100
            for txn in transactions 
            if txn.get('txnIndicator') == 1
        )
        
        return {
            "current_month_spending": month_spent,
            "current_month_received": month_received,
            "total_spending": total_spent,
            "total_received": total_received,
            "month": month_name,
            "transaction_count": len(month_transactions),
            "total_transaction_count": len(transactions)
        }
    except FileNotFoundError:
        raise HTTPException(
            status_code=404, 
            detail="Production transactions file not found"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/categories")
async def get_prod_categories(user_id: str = "1417094886", month: str = "november"):
    """Get category-wise spending for a specific month"""
    try:
        # Load the transactions from JSON file
        with open(TRANSACTIONS_FILE, 'r') as f:
            data = json.load(f)
        
        transactions = data.get('transactions', [])
        
        # Define month boundaries (timestamps in milliseconds) for 2025
        month_boundaries = {
            "september": (1756665000000, 1759256999000),
            "october": (1759257000000, 1761935399000),
            "november": (1761935400000, 1764527399000)
        }
        
        # Get month boundaries
        month_key = month.lower()
        if month_key not in month_boundaries:
            month_key = "november"  # Default to November
        
        start_ts, end_ts = month_boundaries[month_key]
        
        # Filter transactions by month
        month_transactions = [
            txn for txn in transactions
            if start_ts <= txn.get('txnDate', 0) < end_ts
        ]
        
        # Group by category and sum spending (debit transactions only)
        category_spending = {}
        category_received = {}
        
        for txn in month_transactions:
            category = txn.get('tags', {}).get('tag', 'Other')
            amount = txn['amount'] / 100  # Convert paisa to rupees
            
            if txn.get('txnIndicator') == 2:  # Debit
                if category in category_spending:
                    category_spending[category] += amount
                else:
                    category_spending[category] = amount
            elif txn.get('txnIndicator') == 1:  # Credit
                if category in category_received:
                    category_received[category] += amount
                else:
                    category_received[category] = amount
        
        total_spending = sum(category_spending.values())
        total_received = sum(category_received.values())
        
        return {
            "category_spending": category_spending,
            "category_received": category_received,
            "total_spending": total_spending,
            "total_received": total_received,
            "month": month_key.capitalize()
        }
    except FileNotFoundError:
        raise HTTPException(
            status_code=404, 
            detail="Production transactions file not found"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

