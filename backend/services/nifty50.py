import os
from typing import Dict, Any, List
from datetime import datetime, timedelta
from dotenv import load_dotenv

load_dotenv()

# Nifty 50 data - mock data for last 1 year
# In production, fetch from NSE API or financial data provider


def get_current_nifty50_price() -> Dict[str, Any]:
    """Get current Nifty 50 index value"""
    try:
        # Mock current Nifty 50 price (realistic value around 24,000-25,000)
        # In production, fetch from NSE API
        current_price = 24500.0
        
        return {
            "index_value": round(current_price, 2),
            "currency": "INR",
            "timestamp": int(datetime.now().timestamp() * 1000),
            "source": "mock"  # Change to "api" when using real API
        }
    except Exception as e:
        # Fallback to mock data
        return {
            "index_value": 24500.0,
            "currency": "INR",
            "timestamp": int(datetime.now().timestamp() * 1000),
            "source": "mock",
            "error": str(e)
        }


def get_nifty50_price_history(days: int = 365) -> List[Dict[str, Any]]:
    """Get historical Nifty 50 prices for chart (last N days)"""
    # Generate mock historical data with realistic trends
    # In production, fetch from NSE API
    current_price = get_current_nifty50_price()["index_value"]
    base_price = current_price * 0.88  # Start 12% lower 1 year ago
    
    history = []
    now = datetime.now()
    
    # Generate monthly data points for the last year
    for i in range(days, 0, -30):  # Monthly data points
        date = now - timedelta(days=i)
        # Simulate gradual price increase with some volatility
        days_ago = days - i
        price_multiplier = 0.88 + (days_ago / days) * 0.15  # 12% to 15% increase over 1 year
        price = base_price * price_multiplier
        # Add deterministic variation (±3%) based on date
        seed_value = hash(f"nifty_{date.strftime('%Y-%m')}") % 1000
        variation = 0.97 + (seed_value / 1000.0) * 0.06  # 0.97 to 1.03
        price = price * variation
        
        history.append({
            "date": date.strftime("%Y-%m-%d"),
            "index_value": round(price, 2)
        })
    
    # Add current price
    history.append({
        "date": now.strftime("%Y-%m-%d"),
        "index_value": current_price
    })
    
    return history


def calculate_nifty50_returns(days: int = 365) -> Dict[str, Any]:
    """Calculate Nifty 50 returns over the last N days"""
    history = get_nifty50_price_history(days)
    
    if len(history) < 2:
        return {
            "current_value": 24500.0,
            "value_1_year_ago": 24500.0,
            "return_percentage": 0.0,
            "return_amount": 0.0
        }
    
    current_value = history[-1]["index_value"]
    value_1_year_ago = history[0]["index_value"]
    
    return_amount = current_value - value_1_year_ago
    return_percentage = ((current_value - value_1_year_ago) / value_1_year_ago) * 100
    
    return {
        "current_value": round(current_value, 2),
        "value_1_year_ago": round(value_1_year_ago, 2),
        "return_percentage": round(return_percentage, 2),
        "return_amount": round(return_amount, 2),
        "period_days": days,
        "period_years": round(days / 365, 1)
    }


def get_paytm_money_nifty50_info() -> Dict[str, Any]:
    """Get Paytm Money Nifty 50 investment information with returns"""
    current_price = get_current_nifty50_price()
    returns = calculate_nifty50_returns(365)  # 1 year
    
    return {
        "product_name": "Paytm Money - Nifty 50",
        "current_index_value": current_price["index_value"],
        "returns_1_year": {
            "return_percentage": returns["return_percentage"],
            "return_amount": returns["return_amount"],
            "description": f"Nifty 50 has seen {returns['return_percentage']:.1f}% returns in the last 1 year"
        },
        "price_history": get_nifty50_price_history(365),
        "features": [
            "Invest in Nifty 50 Index Funds",
            "Low-cost index fund options",
            "Systematic Investment Plan (SIP) available",
            "Long-term wealth creation with 12% CAGR potential"
        ],
        "cagr": 12.0  # Expected CAGR for Nifty 50
    }

