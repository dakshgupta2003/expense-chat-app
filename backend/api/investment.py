from fastapi import APIRouter, HTTPException
from typing import Optional
from ..services.investment import (
    generate_investment_suggestions,
    get_category_investment_opportunity,
    calculate_total_investment_potential
)
from ..api.transactions import get_or_generate_transactions

router = APIRouter(prefix="/api/investment", tags=["investment"])


@router.get("/suggestions")
async def get_investment_suggestions(
    user_id: str = "14869243",
    investment_percentage: float = 0.10
):
    """Get investment suggestions based on spending patterns"""
    try:
        transactions = get_or_generate_transactions(user_id)
        suggestions = generate_investment_suggestions(
            transactions=transactions,
            investment_percentage=investment_percentage
        )
        return {
            "user_id": user_id,
            "investment_percentage": investment_percentage * 100,
            "suggestions": suggestions
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/category/{category}")
async def get_category_investment(
    category: str,
    user_id: str = "14869243",
    investment_percentage: float = 0.10
):
    """Get investment opportunity for a specific category"""
    try:
        transactions = get_or_generate_transactions(user_id)
        opportunity = get_category_investment_opportunity(
            transactions=transactions,
            category=category,
            investment_percentage=investment_percentage
        )
        return {
            "user_id": user_id,
            **opportunity
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/potential")
async def get_total_investment_potential(
    user_id: str = "14869243",
    investment_percentage: float = 0.10
):
    """Get total investment potential across all categories"""
    try:
        transactions = get_or_generate_transactions(user_id)
        potential = calculate_total_investment_potential(
            transactions=transactions,
            investment_percentage=investment_percentage
        )
        return {
            "user_id": user_id,
            **potential
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

