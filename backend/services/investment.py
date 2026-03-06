from typing import List, Dict, Any
from ..models.transaction import Transaction
from ..services.analytics import get_category_spending
from ..utils.category_mapper import get_category_from_transaction

# Fixed CAGR for investment calculations
CAGR = 0.12  # 12% annual return


def calculate_future_value(principal: float, years: int, cagr: float = CAGR) -> float:
    """Calculate future value using compound interest formula: FV = PV * (1 + r)^n"""
    return principal * ((1 + cagr) ** years)


def calculate_monthly_investment_projection(
    monthly_investment: float,
    months: int,
    cagr: float = CAGR
) -> Dict[str, Any]:
    """Calculate investment projection for monthly SIP (Systematic Investment Plan)"""
    # Convert annual CAGR to monthly rate
    monthly_rate = (1 + cagr) ** (1/12) - 1
    
    # Calculate future value of SIP
    # FV = P * [((1 + r)^n - 1) / r] * (1 + r)
    if monthly_rate > 0:
        fv = monthly_investment * (((1 + monthly_rate) ** months - 1) / monthly_rate) * (1 + monthly_rate)
    else:
        fv = monthly_investment * months
    
    total_invested = monthly_investment * months
    returns = fv - total_invested
    
    return {
        "monthly_investment": round(monthly_investment, 2),
        "total_invested": round(total_invested, 2),
        "future_value": round(fv, 2),
        "returns": round(returns, 2),
        "return_percentage": round((returns / total_invested) * 100, 2) if total_invested > 0 else 0,
        "months": months,
        "years": round(months / 12, 1),
        "cagr": cagr * 100
    }


def generate_investment_suggestions(
    transactions: List[Transaction],
    investment_percentage: float = 0.10  # 10% of spending
) -> List[Dict[str, Any]]:
    """Generate investment suggestions based on spending patterns"""
    category_spending = get_category_spending(transactions)
    suggestions = []
    
    # Focus on discretionary spending categories
    discretionary_categories = [
        "Food", "Shopping", "Entertainment", "Transport"
    ]
    
    for category, monthly_spending in category_spending.items():
        if category in discretionary_categories and monthly_spending > 0:
            # Calculate monthly investment amount (10% of monthly spending)
            monthly_investment = monthly_spending * investment_percentage
            
            # Projections for different time periods
            projections = {
                "1_year": calculate_monthly_investment_projection(monthly_investment, 12),
                "3_years": calculate_monthly_investment_projection(monthly_investment, 36),
                "5_years": calculate_monthly_investment_projection(monthly_investment, 60),
                "10_years": calculate_monthly_investment_projection(monthly_investment, 120)
            }
            
            suggestions.append({
                "category": category,
                "monthly_spending": round(monthly_spending, 2),
                "suggested_monthly_investment": round(monthly_investment, 2),
                "investment_percentage": investment_percentage * 100,
                "projections": projections,
                "message": f"If you invest {investment_percentage*100}% of your {category} spending (₹{monthly_investment:.2f}/month) in Nifty50 with {CAGR*100}% CAGR, you could save:"
            })
    
    # Sort by monthly spending (highest first)
    suggestions.sort(key=lambda x: x["monthly_spending"], reverse=True)
    
    return suggestions


def get_category_investment_opportunity(
    transactions: List[Transaction],
    category: str,
    investment_percentage: float = 0.10
) -> Dict[str, Any]:
    """Get investment opportunity for a specific category"""
    category_spending = get_category_spending(transactions)
    monthly_spending = category_spending.get(category, 0)
    
    if monthly_spending == 0:
        return {
            "category": category,
            "monthly_spending": 0,
            "message": f"No spending found in {category} category"
        }
    
    monthly_investment = monthly_spending * investment_percentage
    
    # Calculate 5-year projection
    projection_5y = calculate_monthly_investment_projection(monthly_investment, 60)
    
    return {
        "category": category,
        "monthly_spending": round(monthly_spending, 2),
        "suggested_monthly_investment": round(monthly_investment, 2),
        "investment_percentage": investment_percentage * 100,
        "projection_5_years": projection_5y,
        "message": f"By investing {investment_percentage*100}% of your {category} spending (₹{monthly_investment:.2f}/month) in Nifty50 with {CAGR*100}% CAGR, in 5 years you could have ₹{projection_5y['future_value']:.2f} (invested: ₹{projection_5y['total_invested']:.2f}, returns: ₹{projection_5y['returns']:.2f})"
    }


def calculate_total_investment_potential(
    transactions: List[Transaction],
    investment_percentage: float = 0.10
) -> Dict[str, Any]:
    """Calculate total investment potential across all categories"""
    category_spending = get_category_spending(transactions)
    total_monthly_spending = sum(category_spending.values())
    total_monthly_investment = total_monthly_spending * investment_percentage
    
    # Calculate projections
    projections = {
        "1_year": calculate_monthly_investment_projection(total_monthly_investment, 12),
        "3_years": calculate_monthly_investment_projection(total_monthly_investment, 36),
        "5_years": calculate_monthly_investment_projection(total_monthly_investment, 60),
        "10_years": calculate_monthly_investment_projection(total_monthly_investment, 120)
    }
    
    return {
        "total_monthly_spending": round(total_monthly_spending, 2),
        "suggested_monthly_investment": round(total_monthly_investment, 2),
        "investment_percentage": investment_percentage * 100,
        "projections": projections,
        "category_breakdown": {
            cat: {
                "spending": round(amt, 2),
                "investment": round(amt * investment_percentage, 2)
            }
            for cat, amt in category_spending.items()
        }
    }

