from fastapi import APIRouter, HTTPException
from typing import List, Optional
from ..models.transaction import Transaction, Tags, Participant, Location, UpiData, BankData, MobileData
from ..services.json_data_service import get_json_data_service

router = APIRouter(prefix="/api/transactions", tags=["transactions"])

# In-memory storage for demo (in production, this would be a database)
# This cache persists during the server run - data will NOT regenerate unless explicitly requested
# Cache is cleared only when:
# 1. Server restarts
# 2. Explicitly cleared via DELETE /api/transactions/cache/{user_id}
# 3. Explicitly regenerated via POST /api/transactions/regenerate
_transactions_cache = {}


def get_or_generate_transactions(user_id: str, force_regenerate: bool = False) -> List[Transaction]:
    """Get transactions for a user from JSON files (no random generation)"""
    # Always use cache if available and not forcing regeneration
    if not force_regenerate and user_id in _transactions_cache:
        return _transactions_cache[user_id]
    
    # Load transactions from JSON data service
    json_service = get_json_data_service()
    transactions_data = json_service.get_all_transactions(user_id=user_id)
    
    # Convert JSON data to Transaction model objects
    transactions = []
    for txn_data in transactions_data:
        try:
            # Convert participants with proper defaults
            participants = []
            for p in txn_data.get('participants', []):
                try:
                    # Handle nested objects
                    upi_data = None
                    if p.get('upiData'):
                        upi_data = UpiData(**p['upiData']) if isinstance(p['upiData'], dict) else p['upiData']
                    
                    bank_data = None
                    if p.get('bankData'):
                        bank_data = BankData(**p['bankData']) if isinstance(p['bankData'], dict) else p['bankData']
                    
                    mobile_data = None
                    if p.get('mobileData'):
                        mobile_data = MobileData(**p['mobileData']) if isinstance(p['mobileData'], dict) else p['mobileData']
                    
                    participant = Participant(
                        entityId=p.get('entityId'),
                        entityType=p.get('entityType'),
                        name=p.get('name'),
                        amount=p.get('amount', txn_data.get('amount', 0)),  # Use transaction amount as default
                        status=p.get('status', txn_data.get('status', 2)),  # Use transaction status as default
                        txnIndicator=p.get('txnIndicator', txn_data.get('txnIndicator', 2)),  # Use transaction indicator as default
                        paymentSystem=p.get('paymentSystem'),
                        txnDate=p.get('txnDate'),
                        updatedDate=p.get('updatedDate'),
                        upiData=upi_data,
                        bankData=bank_data,
                        mobileData=mobile_data
                    )
                    participants.append(participant)
                except Exception as pe:
                    print(f"⚠️ Error converting participant in transaction {txn_data.get('txnId', 'unknown')}: {pe}")
                    continue
            
            # Ensure all required fields are present with defaults
            txn_date = txn_data.get('txnDate', 0)
            transaction = Transaction(
                entityId=txn_data.get('entityId', user_id),
                entityType=txn_data.get('entityType', 1),
                showInListing=txn_data.get('showInListing', True),
                isVisible=txn_data.get('isVisible', True),
                amount=txn_data.get('amount', 0),
                txnType=txn_data.get('txnType', 1),
                txnIndicator=txn_data.get('txnIndicator', 2),
                status=txn_data.get('status', 2),
                txnId=txn_data.get('txnId', ''),
                tags=Tags(tag=txn_data.get('tags', {}).get('tag', 'Other')),
                docCreatedDate=txn_data.get('docCreatedDate', txn_date),
                docUpdatedDate=txn_data.get('docUpdatedDate', txn_data.get('updatedDate', txn_date)),
                txnDate=txn_date,
                updatedDate=txn_data.get('updatedDate', txn_date),
                location=Location(**txn_data.get('location', {})) if txn_data.get('location') else None,
                participants=participants
            )
            transactions.append(transaction)
        except Exception as e:
            print(f"⚠️ Error converting transaction {txn_data.get('txnId', 'unknown')}: {e}")
            continue
    
    print(f"✅ Loaded {len(transactions)} transactions from JSON for user: {user_id}")
    _transactions_cache[user_id] = transactions
    return transactions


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
    user_id: str = "14869243"
):
    """Reload transactions from JSON file (clears cache and reloads)"""
    try:
        # Force regeneration by clearing cache entry
        if user_id in _transactions_cache:
            del _transactions_cache[user_id]
        
        # Reload from JSON
        transactions = get_or_generate_transactions(user_id, force_regenerate=True)
        
        return {
            "message": f"Transactions reloaded from JSON for user {user_id}",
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

