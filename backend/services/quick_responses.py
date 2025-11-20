"""Predefined responses for quick questions about Paytm products"""

def get_paytm_gold_sip_response() -> str:
    """Get response for Paytm Gold SIP question"""
    return """**Steps to Start a Paytm Gold SIP**

**1. Access the Gold Section:**
- Open the Paytm App on your smartphone.
- In the search bar, type "Gold" or look for the "Gold & Silver" icon, usually found under the 'Invest & Pay' or 'Recharge & Pay Bills' sections.
- Tap on the "Buy Gold" option to enter the Gold section (powered by MMTC-PAMP).

**2. Set Up the SIP:**
- Look for the "Start a SIP" or "Gold Savings Plan" option. This option is usually located prominently near the Buy/Sell buttons.
- **Enter Investment Amount:** Decide on the fixed amount of money you want to invest (e.g., ₹100, ₹500, or ₹2,000). This amount will be converted into digital gold at the prevailing rate on the scheduled date.
- **Choose Frequency:** Select how often you want the SIP payment to occur:
  • Daily
  • Weekly
  • Monthly (This is the most common choice)
- **Select Date:** If you choose a monthly SIP, you will be asked to select the specific date of the month (e.g., the 5th, 10th, or 25th) when the money should be automatically deducted."""


def get_paytm_money_daily_sip_response() -> str:
    """Get response for Paytm Money Daily SIP question"""
    return """**Steps to Start a Daily SIP with Paytm Money**

**1. Choose Your Mutual Fund**
- Open the Paytm Money App: Log in to your account.
- Navigate to Mutual Funds: Go to the Mutual Funds section.
- Search and Select: Use the search bar or curated lists (e.g., "Top Performing," "Index Funds") to find the specific fund you want to invest in (e.g., a Nifty 50 Index Fund).
- Review Details: Check the fund's NAV, returns history, and minimum SIP amount.

**2. Set Up the Daily SIP**
- Tap 'Start SIP': On the fund's details page, select the 'Start SIP' option.
- **Enter Amount:** Input your desired daily investment amount (e.g., ₹100, ₹500). Note: Many funds have a minimum daily or monthly SIP requirement, so check the fund details.
- **Select Frequency:** When prompted to select the frequency, choose 'Daily'.
- **Select Start Date:** Choose the date you want your daily SIP to begin (usually the next business day)."""


def get_quick_response(query: str) -> str:
    """Get predefined response for quick questions"""
    query_lower = query.lower()
    
    # Check for "how to invest" queries
    how_to_keywords = ["how can i", "how do i", "how to", "steps to", "way to", "process to", "guide to"]
    is_how_to_query = any(keyword in query_lower for keyword in how_to_keywords)
    
    # Paytm Gold investment steps
    if "paytm gold" in query_lower and (is_how_to_query or "invest" in query_lower or "sip" in query_lower):
        return get_paytm_gold_sip_response()
    
    # Paytm Money investment steps
    if "paytm money" in query_lower and (is_how_to_query or "invest" in query_lower or "sip" in query_lower):
        return get_paytm_money_daily_sip_response()
    
    return None

