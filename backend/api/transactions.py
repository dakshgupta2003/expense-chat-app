from fastapi import APIRouter, HTTPException
from typing import List, Optional
from ..models.transaction import Transaction
from ..services.data_generator import generate_user_transactions

router = APIRouter(prefix="/api/transactions", tags=["transactions"])

# In-memory storage for demo (in production, this would be a database)
# This cache persists during the server run - data will NOT regenerate unless explicitly requested
# Cache is cleared only when:
# 1. Server restarts
# 2. Explicitly cleared via DELETE /api/transactions/cache/{user_id}
# 3. Explicitly regenerated via POST /api/transactions/regenerate
_transactions_cache = {}


def get_or_generate_transactions(user_id: str, force_regenerate: bool = False) -> List[Transaction]:
    """Get transactions for a user, generating if not exists or if force_regenerate is True"""
    if force_regenerate or user_id not in _transactions_cache:
        # Generate transactions for the user
        transactions = generate_user_transactions(
            user_id=user_id,
            months_back=3,
            transactions_per_month=25
        )
        _transactions_cache[user_id] = transactions
    return _transactions_cache[user_id]


@router.get("", response_model=List[dict])
async def get_transactions(
    user_id: str = "14869243",
    limit: Optional[int] = 50,
    offset: Optional[int] = 0
):
    """Get transaction history for a user"""
    try:
        transactions = get_or_generate_transactions(user_id)
        
        # Apply pagination
        paginated_transactions = transactions[offset:offset + limit]
        
        # Convert to dict for JSON response
        return [txn.model_dump() for txn in paginated_transactions]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{user_id}", response_model=List[dict])
async def get_user_transactions(
    user_id: str,
    limit: Optional[int] = 50,
    offset: Optional[int] = 0
):
    """Get transaction history for a specific user"""
    try:
        transactions = get_or_generate_transactions(user_id)
        paginated_transactions = transactions[offset:offset + limit]
        return [txn.model_dump() for txn in paginated_transactions]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/regenerate")
async def regenerate_transactions(
    user_id: str = "14869243",
    months_back: Optional[int] = 3,
    transactions_per_month: Optional[int] = 25
):
    """Explicitly regenerate transactions for a user (clears cache and generates new data)"""
    try:
        # Force regeneration by clearing cache entry
        if user_id in _transactions_cache:
            del _transactions_cache[user_id]
        
        # Generate new transactions
        transactions = generate_user_transactions(
            user_id=user_id,
            months_back=months_back,
            transactions_per_month=transactions_per_month
        )
        _transactions_cache[user_id] = transactions
        
        return {
            "message": f"Transactions regenerated for user {user_id}",
            "count": len(transactions),
            "user_id": user_id
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/cache/{user_id}")
async def clear_cache(user_id: str):
    """Clear cached transactions for a user"""
    try:
        if user_id in _transactions_cache:
            del _transactions_cache[user_id]
            return {"message": f"Cache cleared for user {user_id}", "user_id": user_id}
        else:
            return {"message": f"No cache found for user {user_id}", "user_id": user_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

