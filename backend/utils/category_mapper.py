from typing import Dict, List
from ..models.transaction import Transaction


def normalize_category(tag: str) -> str:
    """Normalize category tag to standard format"""
    # Remove emojis and extra whitespace
    category = tag.strip()
    
    # Handle emoji-based tags
    emoji_map = {
        "💰": "Money Transfer",
        "🍔": "Food",
        "🚗": "Transport",
        "🛒": "Shopping",
        "🏥": "Healthcare",
        "🎓": "Education",
        "✈️": "Travel",
        "💳": "Bills & Recharges",
        "🎬": "Entertainment"
    }
    
    for emoji, category_name in emoji_map.items():
        if emoji in category:
            category = category.replace(emoji, "").strip()
            if not category:
                category = category_name
            break
    
    # Normalize common variations
    category_lower = category.lower()
    if "transfer" in category_lower or "send" in category_lower:
        return "Money Transfer"
    elif "grocery" in category_lower or "groceries" in category_lower:
        return "Groceries"
    elif "food" in category_lower or "restaurant" in category_lower or "zomato" in category_lower or "swiggy" in category_lower:
        return "Food"
    elif "shopping" in category_lower or "amazon" in category_lower or "flipkart" in category_lower:
        return "Shopping"
    elif "transport" in category_lower or "uber" in category_lower or "ola" in category_lower or "metro" in category_lower:
        return "Transport"
    elif "bill" in category_lower or "recharge" in category_lower:
        return "Bills & Recharges"
    elif "entertainment" in category_lower or "netflix" in category_lower or "prime" in category_lower:
        return "Entertainment"
    elif "health" in category_lower or "pharmacy" in category_lower:
        return "Healthcare"
    elif "education" in category_lower or "course" in category_lower:
        return "Education"
    elif "travel" in category_lower or "flight" in category_lower or "hotel" in category_lower:
        return "Travel"
    elif "investment" in category_lower or "mutual fund" in category_lower or "stock" in category_lower:
        return "Investment"
    
    # Return as-is if no match
    return category if category else "Other"


def get_category_from_transaction(transaction: Transaction) -> str:
    """Extract and normalize category from transaction"""
    return normalize_category(transaction.tags.tag)


def group_transactions_by_category(transactions: List[Transaction]) -> Dict[str, List[Transaction]]:
    """Group transactions by normalized category"""
    grouped = {}
    for txn in transactions:
        category = get_category_from_transaction(txn)
        if category not in grouped:
            grouped[category] = []
        grouped[category].append(txn)
    return grouped

