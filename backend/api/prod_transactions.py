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
async def get_prod_summary(user_id: str = "1417094886"):
    """Get spending summary for 2025 transactions"""
    try:
        # Load the transactions from JSON file
        with open(TRANSACTIONS_FILE, 'r') as f:
            data = json.load(f)
        
        transactions = data.get('transactions', [])
        
        # Calculate total spending (debit transactions only)
        total_spent = sum(
            txn['amount'] / 100  # Convert paisa to rupees
            for txn in transactions 
            if txn.get('txnIndicator') == 2  # 2 = debit
        )
        
        # Calculate total received (credit transactions)
        total_received = sum(
            txn['amount'] / 100  # Convert paisa to rupees
            for txn in transactions 
            if txn.get('txnIndicator') == 1  # 1 = credit
        )
        
        return {
            "current_month_spending": total_spent,
            "total_spending": total_spent,
            "total_received": total_received,
            "month": data.get('month', 'November 2025'),
            "transaction_count": len(transactions)
        }
    except FileNotFoundError:
        raise HTTPException(
            status_code=404, 
            detail="Production transactions file not found"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/categories")
async def get_prod_categories(user_id: str = "1417094886"):
    """Get category-wise spending for 2025 transactions"""
    try:
        # Load the transactions from JSON file
        with open(TRANSACTIONS_FILE, 'r') as f:
            data = json.load(f)
        
        transactions = data.get('transactions', [])
        
        # Group by category and sum spending (debit transactions only)
        category_spending = {}
        
        for txn in transactions:
            if txn.get('txnIndicator') == 2:  # Debit only
                category = txn.get('tags', {}).get('tag', 'Other')
                amount = txn['amount'] / 100  # Convert paisa to rupees
                
                if category in category_spending:
                    category_spending[category] += amount
                else:
                    category_spending[category] = amount
        
        total_spending = sum(category_spending.values())
        
        return {
            "category_spending": category_spending,
            "total_spending": total_spending
        }
    except FileNotFoundError:
        raise HTTPException(
            status_code=404, 
            detail="Production transactions file not found"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

