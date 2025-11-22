"""
Spending Analysis Service
Provides multi-tag trend analysis and investment suggestions
"""

import json
from pathlib import Path
from typing import Dict, Any, List


class SpendingAnalysisService:
    """Service for comprehensive spending analysis across all tags"""
    
    def __init__(self):
        self.data_path = Path(__file__).parent.parent.parent / "2025_tags.json"
        self.data = None
    
    def _load_tags_data(self) -> Dict:
        """Load tags data from JSON file"""
        if self.data is None:
            with open(self.data_path, 'r', encoding='utf-8') as f:
                self.data = json.load(f)
        return self.data
    
    def get_multi_tag_trends(self) -> Dict[str, Any]:
        """
        Get spending trends for all tags across all months
        
        Returns comprehensive trend data for visualization
        """
        data = self._load_tags_data()
        tags_info = []
        increasing_tags = []
        decreasing_tags = []
        stable_tags = []
        
        # Month mapping
        month_names = {
            "2025-09": "September",
            "2025-10": "October",
            "2025-11": "November"
        }
        
        # Calculate total spending across ALL tags for each month
        total_spending_by_month = {
            "September": 0,
            "October": 0,
            "November": 0
        }
        
        # Process each tag
        for tag_name, tag_data in data['tags'].items():
            total_spent = tag_data['summary'].get('totalSpent', 0)
            
            monthly_breakdown = tag_data.get('monthlyBreakdown', {})
            
            # Accumulate total spending for each month (for ALL tags including received)
            for month_key in ["2025-09", "2025-10", "2025-11"]:
                if month_key in monthly_breakdown:
                    month_name = month_names[month_key]
                    total_spending_by_month[month_name] += monthly_breakdown[month_key].get('spent', 0)
            
            # Skip tags with no spending or "Money Received" tag for chart display
            if total_spent == 0 or 'received' in tag_name.lower():
                continue
            
            # Extract amounts for each month
            months = []
            amounts = []
            
            for month_key in ["2025-09", "2025-10", "2025-11"]:
                if month_key in monthly_breakdown:
                    months.append(month_names[month_key])
                    amounts.append(monthly_breakdown[month_key].get('spent', 0))
            
            # Skip if no monthly data
            if len(amounts) < 2:
                continue
            
            # Calculate trend (comparing latest 2 months: October vs November)
            oct_amount = amounts[1] if len(amounts) > 1 else 0
            nov_amount = amounts[2] if len(amounts) > 2 else 0
            
            trend = "stable"
            trend_percentage = 0
            
            # Handle different scenarios for trend calculation
            if oct_amount > 0:
                # Both months have spending - calculate percentage change
                change_percentage = ((nov_amount - oct_amount) / oct_amount) * 100
                trend_percentage = round(change_percentage, 1)
                
                if change_percentage > 10:
                    trend = "increasing"
                    increasing_tags.append(tag_name)
                elif change_percentage < -10:
                    trend = "decreasing"
                    decreasing_tags.append(tag_name)
                else:
                    trend = "stable"
                    stable_tags.append(tag_name)
            elif oct_amount == 0 and nov_amount > 0:
                # Started spending in November (0 -> positive)
                trend = "increasing"
                trend_percentage = 100.0  # Infinite increase, but we cap at 100%
                increasing_tags.append(tag_name)
            elif oct_amount > 0 and nov_amount == 0:
                # Stopped spending in November (positive -> 0)
                trend = "decreasing"
                trend_percentage = -100.0
                decreasing_tags.append(tag_name)
            else:
                # Both months are 0 - stable
                trend = "stable"
                stable_tags.append(tag_name)
            
            # Calculate slope = (November - September) / 2
            sept_amount = amounts[0] if len(amounts) > 0 else 0
            nov_amount = amounts[2] if len(amounts) > 2 else 0
            slope = (nov_amount - sept_amount) / 2
            
            tags_info.append({
                "name": tag_name,
                "months": months,
                "amounts": amounts,
                "trend": trend,
                "trend_percentage": trend_percentage,
                "total_spent": total_spent,
                "slope": slope
            })
        
        # Sort by slope (descending - highest increasing trends first) and take top 5
        tags_info.sort(key=lambda x: x['slope'], reverse=True)
        top_tags = tags_info[:5]  # Top 5 tags by slope
        
        return {
            "tags": top_tags,
            "insights": {
                "increasing_tags": increasing_tags,
                "decreasing_tags": decreasing_tags,
                "stable_tags": stable_tags
            },
            "total_tags": len(tags_info),
            "total_spending_by_month": total_spending_by_month,
            "total_spending_all_tags": sum(total_spending_by_month.values())
        }
    
    def generate_investment_suggestions(self, trends_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Generate investment suggestions based on spending patterns
        
        Args:
            trends_data: Output from get_multi_tag_trends()
        
        Returns:
            Investment suggestion details
        """
        tags = trends_data['tags']
        
        if not tags:
            return None
        
        # Find the highest spending tag (excluding transfers)
        high_spend_tag = None
        for tag in tags:
            tag_name = tag['name'].lower()
            # Skip money transfer/received tags
            if 'transfer' not in tag_name and 'received' not in tag_name:
                high_spend_tag = tag
                break
        
        if not high_spend_tag:
            high_spend_tag = tags[0]
        
        # Calculate monthly average
        monthly_average = high_spend_tag['total_spent'] / len(high_spend_tag['amounts'])
        
        # Suggest 15-20% reduction for investment
        suggested_reduction = round(monthly_average * 0.18, 2)  # 18% of average
        
        # Split: 60% Paytm Money (higher returns), 40% Paytm Gold (hedging)
        paytm_money_amount = round(suggested_reduction * 0.6, 2)
        paytm_gold_amount = round(suggested_reduction * 0.4, 2)
        
        # Get latest month spending for rationale
        latest_month_amount = high_spend_tag['amounts'][-1]
        
        rationale = (
            f"You spent ₹{latest_month_amount:,.2f} on {high_spend_tag['name']} in the latest month. "
            f"By optimizing this spending by just 18% (₹{suggested_reduction:,.2f}/month), "
            f"you can build wealth through consistent investments while maintaining your lifestyle."
        )
        
        return {
            "high_spend_tag": high_spend_tag['name'],
            "monthly_average": round(monthly_average, 2),
            "suggested_reduction": suggested_reduction,
            "investment_split": {
                "paytm_money": paytm_money_amount,
                "paytm_gold": paytm_gold_amount
            },
            "rationale": rationale,
            "annual_potential": round(suggested_reduction * 12, 2)
        }
    
    def format_spending_analysis_response(
        self, 
        trends_data: Dict[str, Any], 
        investment_suggestion: Dict[str, Any]
    ) -> str:
        """Format the detailed text response for spending analysis"""
        
        tags = trends_data['tags']
        insights = trends_data['insights']
        
        # Get total spending across ALL tags (not just top 5)
        total_spending_all = trends_data.get('total_spending_all_tags', 0)
        total_spending_by_month = trends_data.get('total_spending_by_month', {})
        
        response = f"Your Spending Analysis (Sep - Nov 2025)\n\n"
        response += f"Total Spending: ₹{total_spending_all:,.2f}\n\n"
        
        # Month-wise breakdown (using actual total spending per month)
        response += "Month-wise Breakdown:\n\n"
        
        for month in ["November", "October", "September"]:
            if month in total_spending_by_month:
                response += f"{month} 2025: ₹{total_spending_by_month[month]:,.2f}\n"
        
        response += "\n"
        
        # Tag-wise breakdown (top 5 by slope)
        response += "Top 5 Fastest Growing Categories:\n\n"
        
        # Calculate total for top 5 tags
        top_5_total = sum(tag['total_spent'] for tag in tags[:5])
        
        for idx, tag in enumerate(tags[:5], 1):  # Top 5 tags by slope
            percentage = (tag['total_spent'] / top_5_total * 100) if top_5_total > 0 else 0
            response += f"{idx}. {tag['name']}: ₹{tag['total_spent']:,.2f} ({percentage:.2f}%)\n"
        
        response += "\n"
        
        # Trend Analysis
        if insights['increasing_tags']:
            response += "Increasing Spending Trends:\n"
            for tag_name in insights['increasing_tags'][:3]:  # Top 3
                tag = next((t for t in tags if t['name'] == tag_name), None)
                if tag:
                    amounts = tag['amounts']
                    response += f"• {tag['name']}: ₹{amounts[0]:,.0f} → ₹{amounts[1]:,.0f} → ₹{amounts[2]:,.0f}"
                    if tag['trend_percentage'] > 0:
                        response += f" (↑ {abs(tag['trend_percentage'])}%)"
                    response += "\n"
            response += "\n"
        
        if insights['decreasing_tags']:
            response += "Decreasing Spending Trends:\n"
            for tag_name in insights['decreasing_tags'][:3]:  # Top 3
                tag = next((t for t in tags if t['name'] == tag_name), None)
                if tag:
                    amounts = tag['amounts']
                    response += f"• {tag['name']}: ₹{amounts[0]:,.0f} → ₹{amounts[1]:,.0f} → ₹{amounts[2]:,.0f}"
                    if tag['trend_percentage'] < 0:
                        response += f" (↓ {abs(tag['trend_percentage'])}%)"
                    response += "\n"
            response += "\n"
        
        # Investment opportunity
        if investment_suggestion:
            response += "💰 Smart Investment Opportunity:\n\n"
            response += f"Based on your spending on {investment_suggestion['high_spend_tag']}:\n"
            response += f"• Monthly Average: ₹{investment_suggestion['monthly_average']:,.2f}\n"
            response += f"• Suggested Monthly Investment: ₹{investment_suggestion['suggested_reduction']:,.2f}\n"
            response += f"  - 💼 Paytm Money (Nifty 50): ₹{investment_suggestion['investment_split']['paytm_money']:,.2f}\n"
            response += f"  - 🥇 Paytm Gold: ₹{investment_suggestion['investment_split']['paytm_gold']:,.2f}\n\n"
            response += f"Annual Investment Potential: ₹{investment_suggestion['annual_potential']:,.2f}\n\n"
            response += "💡 Tip: Start small, stay consistent. Small optimizations in high-spend categories can build significant wealth over time!"
        
        return response


# Singleton instance
_spending_analysis_service = None

def get_spending_analysis_service() -> SpendingAnalysisService:
    """Get singleton instance of SpendingAnalysisService"""
    global _spending_analysis_service
    if _spending_analysis_service is None:
        _spending_analysis_service = SpendingAnalysisService()
    return _spending_analysis_service

