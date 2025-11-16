from fastapi import APIRouter, HTTPException
from typing import Optional
from ..services.analytics import (
    get_category_spending,
    get_month_over_month_comparison,
    get_top_categories,
    get_total_spending,
    get_current_month_spending,
    get_current_month_category_spending,
    get_spending_trends
)
from ..api.transactions import get_or_generate_transactions

router = APIRouter(prefix="/api/analytics", tags=["analytics"])


@router.get("/categories")
async def get_category_analytics(user_id: str = "14869243"):
    """Get category-wise spending breakdown"""
    try:
        transactions = get_or_generate_transactions(user_id)
        category_spending = get_category_spending(transactions)
        return {
            "user_id": user_id,
            "category_spending": category_spending,
            "total_spending": sum(category_spending.values())
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/mom-comparison")
async def get_mom_comparison(user_id: str = "14869243"):
    """Get month-over-month spending comparison"""
    try:
        transactions = get_or_generate_transactions(user_id)
        mom_data = get_month_over_month_comparison(transactions)
        return {
            "user_id": user_id,
            **mom_data
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/top-categories")
async def get_top_categories_analytics(
    user_id: str = "14869243",
    top_n: int = 5
):
    """Get top spending categories"""
    try:
        transactions = get_or_generate_transactions(user_id)
        top_cats = get_top_categories(transactions, top_n=top_n)
        return {
            "user_id": user_id,
            "top_categories": top_cats
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/summary")
async def get_spending_summary(user_id: str = "14869243"):
    """Get overall spending summary and trends"""
    try:
        transactions = get_or_generate_transactions(user_id)
        trends = get_spending_trends(transactions)
        return {
            "user_id": user_id,
            **trends
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/categories/current-month")
async def get_current_month_category_analytics(user_id: str = "14869243"):
    """Get category-wise spending breakdown for current month only"""
    try:
        transactions = get_or_generate_transactions(user_id)
        category_spending = get_current_month_category_spending(transactions)
        current_month_total = get_current_month_spending(transactions)
        return {
            "user_id": user_id,
            "category_spending": category_spending,
            "total_spending": current_month_total
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

