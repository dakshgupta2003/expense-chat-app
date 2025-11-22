"""
Follow-up Questions Service
Generates contextual follow-up questions based on AI responses
"""

import json
import os
import random
from typing import List, Dict, Any


class FollowUpQuestionsService:
    """Service to generate context-aware follow-up questions"""
    
    def __init__(self):
        """Load financial Q&A examples"""
        current_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        qa_file = os.path.join(current_dir, 'financial_qa_examples.json')
        
        with open(qa_file, 'r', encoding='utf-8') as f:
            self.qa_data = json.load(f)
        
        self.categories = self.qa_data['categories']
    
    def generate_followup_questions(
        self, 
        query: str, 
        response: str, 
        analytics_data: Dict[str, Any] = None
    ) -> List[str]:
        """
        Generate 4 contextual follow-up questions based on query and response
        Always includes 1-2 investment nudges for cross-selling Paytm Money/Gold
        
        Args:
            query: User's original query
            response: AI's response text
            analytics_data: Additional context about the response type
        
        Returns:
            List of 4 follow-up questions (2-3 contextual + 1-2 investment)
        """
        # Determine the context category based on query, response, and analytics
        category = self._determine_category(query, response, analytics_data)
        
        # Get questions from the determined category
        contextual_questions = self.categories.get(category, {}).get('questions', [])
        
        # If no questions found, use general spending analysis questions
        if not contextual_questions:
            contextual_questions = self.categories['spending_analysis']['questions']
        
        # Get investment questions for cross-selling
        investment_questions = self.categories['investment_opportunities']['questions']
        
        # Strategy: Mix contextual questions with investment nudges
        # If user already asked about investments, show 4 investment questions
        # Otherwise, show 2-3 contextual + 1-2 investment questions
        
        if category == 'investment_opportunities':
            # User is already interested in investing - show all investment questions
            return random.sample(investment_questions, min(4, len(investment_questions)))
        else:
            # Cross-sell strategy: Mix contextual with investment nudges
            # Take 2 contextual questions + 2 investment questions
            selected_contextual = random.sample(contextual_questions, min(2, len(contextual_questions)))
            selected_investment = random.sample(investment_questions, min(2, len(investment_questions)))
            
            # Combine and shuffle for natural feel
            mixed_questions = selected_contextual + selected_investment
            random.shuffle(mixed_questions)
            
            return mixed_questions[:4]  # Ensure we return exactly 4
    
    def _determine_category(
        self, 
        query: str, 
        response: str, 
        analytics_data: Dict[str, Any] = None
    ) -> str:
        """
        Determine the most relevant category for follow-up questions
        
        Args:
            query: User's query
            response: AI's response
            analytics_data: Response metadata
        
        Returns:
            Category name
        """
        query_lower = query.lower()
        response_lower = response.lower()
        
        # Check analytics data first (most reliable)
        if analytics_data:
            if analytics_data.get('spending_analysis'):
                return 'spending_analysis'
            elif analytics_data.get('merchant_query'):
                return 'merchant_analysis'
            elif analytics_data.get('tag_query'):
                return 'tag_insights'
        
        # Keyword-based category detection
        category_keywords = {
            'food_expenses': ['food', 'restaurant', 'dining', 'meal', 'khaana', 'khana', 'khaane'],
            'travel_expenses': ['travel', 'trip', 'uber', 'taxi', 'metro', 'flight', 'bus', 'safar'],
            'investment_opportunities': ['invest', 'gold', 'nifty', 'money', 'returns', 'portfolio', 'nivesh'],
            'merchant_analysis': ['merchant', 'store', 'shop', 'dukaan', 'vendor'],
            'tag_insights': ['tag', 'category', 'categories', 'breakdown'],
            'transfers': ['transfer', 'send', 'sent', 'money transfer', 'bheja', 'payment'],
            'savings_tips': ['save', 'saving', 'reduce', 'cut', 'optimize', 'bachat'],
            'monthly_summary': ['summary', 'total', 'month', 'mahina', 'overall'],
            'financial_health': ['health', 'budget', 'wellness', 'financial']
        }
        
        # Count keyword matches for each category
        category_scores = {}
        for category, keywords in category_keywords.items():
            score = 0
            for keyword in keywords:
                if keyword in query_lower:
                    score += 2  # Query keywords are more important
                if keyword in response_lower:
                    score += 1
            category_scores[category] = score
        
        # Get category with highest score
        best_category = max(category_scores, key=category_scores.get)
        best_score = category_scores[best_category]
        
        # If score is too low, default to spending_analysis
        if best_score < 1:
            return 'spending_analysis'
        
        return best_category


# Singleton instance
_followup_service = None

def get_followup_questions_service() -> FollowUpQuestionsService:
    """Get singleton instance of FollowUpQuestionsService"""
    global _followup_service
    if _followup_service is None:
        _followup_service = FollowUpQuestionsService()
    return _followup_service

