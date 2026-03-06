import os
import requests
from typing import Dict, Any, List
from datetime import datetime, timedelta
from dotenv import load_dotenv

load_dotenv()

# Gold price API endpoint (using a free API or mock data)
# For production, you can use: https://api.metals.live/v1/spot/gold
GOLD_API_URL = os.getenv("GOLD_API_URL", "https://api.metals.live/v1/spot/gold")


def get_current_gold_price() -> Dict[str, Any]:
    """Get current gold price in INR per gram"""
    try:
        # Try to fetch from API (if available)
        # For demo/hackathon, we'll use mock data with realistic values
        # In production, uncomment the API call below
        
        # response = requests.get(GOLD_API_URL, timeout=5)
        # if response.status_code == 200:
        #     data = response.json()
        #     price_per_gram = data.get('price', 6500)  # Convert from per ounce if needed
        # else:
        #     price_per_gram = 6500  # Fallback to mock price
        
        # Mock current gold price (realistic Indian gold price per gram)
        # Gold price in India is typically around ₹6,000-7,000 per gram
        price_per_gram = 6500.0
        
        return {
            "price_per_gram": round(price_per_gram, 2),
            "price_per_10_grams": round(price_per_gram * 10, 2),
            "currency": "INR",
            "timestamp": int(datetime.now().timestamp() * 1000),
            "source": "mock"  # Change to "api" when using real API
        }
    except Exception as e:
        # Fallback to mock data
        return {
            "price_per_gram": 6500.0,
            "price_per_10_grams": 65000.0,
            "currency": "INR",
            "timestamp": int(datetime.now().timestamp() * 1000),
            "source": "mock",
            "error": str(e)
        }


def get_gold_price_history(days: int = 730) -> List[Dict[str, Any]]:
    """Get historical gold prices for chart (last N days)"""
    # Generate mock historical data with realistic trends
    # In production, fetch from API
    current_price = get_current_gold_price()["price_per_gram"]
    base_price = current_price * 0.85  # Start 15% lower 2 years ago
    
    history = []
    now = datetime.now()
    
    for i in range(days, 0, -30):  # Monthly data points
        date = now - timedelta(days=i)
        # Simulate gradual price increase with some volatility
        days_ago = days - i
        price_multiplier = 0.85 + (days_ago / days) * 0.20  # 15% to 20% increase over 2 years
        price = base_price * price_multiplier
        # Add deterministic variation (±2%) based on date
        seed_value = hash(f"gold_{date.strftime('%Y-%m')}") % 1000
        variation = 0.98 + (seed_value / 1000.0) * 0.04  # 0.98 to 1.02
        price = price * variation
        
        history.append({
            "date": date.strftime("%Y-%m-%d"),
            "price_per_gram": round(price, 2),
            "price_per_10_grams": round(price * 10, 2)
        })
    
    # Add current price
    history.append({
        "date": now.strftime("%Y-%m-%d"),
        "price_per_gram": current_price,
        "price_per_10_grams": current_price * 10
    })
    
    return history


def calculate_gold_returns(days: int = 730) -> Dict[str, Any]:
    """Calculate gold returns over the last N days"""
    history = get_gold_price_history(days)
    
    if len(history) < 2:
        return {
            "current_price": 6500.0,
            "price_2_years_ago": 6500.0,
            "return_percentage": 0.0,
            "return_amount": 0.0
        }
    
    current_price = history[-1]["price_per_gram"]
    price_2_years_ago = history[0]["price_per_gram"]
    
    return_amount = current_price - price_2_years_ago
    return_percentage = ((current_price - price_2_years_ago) / price_2_years_ago) * 100
    
    return {
        "current_price": round(current_price, 2),
        "price_2_years_ago": round(price_2_years_ago, 2),
        "return_percentage": round(return_percentage, 2),
        "return_amount": round(return_amount, 2),
        "period_days": days,
        "period_years": round(days / 365, 1)
    }


def get_paytm_gold_investment_info() -> Dict[str, Any]:
    """Get Paytm Gold investment information with returns"""
    current_price = get_current_gold_price()
    returns = calculate_gold_returns(730)  # 2 years
    
    return {
        "product_name": "Paytm Gold",
        "current_price_per_gram": current_price["price_per_gram"],
        "current_price_per_10_grams": current_price["price_per_10_grams"],
        "returns_2_years": {
            "return_percentage": returns["return_percentage"],
            "return_amount_per_gram": returns["return_amount"],
            "description": f"Gold has seen {returns['return_percentage']:.1f}% returns in the last 2 years"
        },
        "price_history": get_gold_price_history(730),
        "features": [
            "Buy 24K pure gold starting from ₹1",
            "Secure digital gold storage",
            "Easy to buy and sell anytime",
            "No storage or insurance charges"
        ]
    }

