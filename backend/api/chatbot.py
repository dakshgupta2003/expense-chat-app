from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from ..services.chatbot import process_chatbot_query, get_quick_insights
from ..api.transactions import get_or_generate_transactions
from ..services.speech_enhancement import get_speech_enhancer

router = APIRouter(prefix="/api/chatbot", tags=["chatbot"])

# Conversation context cache - stores last query context per user
# This allows follow-up queries to reference previous context
_conversation_context = {}
_merchant_query_context = {}  # Track if user was asking about merchants


class ChatQuery(BaseModel):
    query: str
    user_id: Optional[str] = "1417094886"
    conversation_id: Optional[str] = None  # Optional conversation ID for context tracking


class VoiceQuery(BaseModel):
    audio_data: Optional[str] = None  # Base64 encoded audio or text from speech-to-text
    user_id: Optional[str] = "1417094886"


class SpeechTextRequest(BaseModel):
    text: str
    language: str = "hi-IN"  # Default to Hindi
    source: str = "web_speech_api"  # Source of transcription


@router.post("/enhance-speech")
async def enhance_speech_text(request: SpeechTextRequest):
    """
    Enhance raw speech-to-text output for better LLM comprehension
    
    Takes conversational speech input and refines it to clear, concise queries.
    Removes filler words, fixes grammar, and translates Hindi/Hinglish to English.
    
    Args:
        request: SpeechTextRequest with raw text, language, and source
        
    Returns:
        Enhanced text ready for LLM processing
    """
    try:
        enhancer = get_speech_enhancer()
        result = enhancer.enhance_text(request.text, request.language)
        
        return {
            "success": True,
            "original": result["original_text"],
            "enhanced": result["enhanced_text"],
            "language_detected": result["language"],
            "transformation_applied": result["transformation_applied"],
            "confidence": result["confidence"],
            "source": request.source
        }
    except Exception as e:
        print(f"❌ Speech enhancement error: {e}")
        # Return original text if enhancement fails
        return {
            "success": False,
            "original": request.text,
            "enhanced": request.text,
            "language_detected": "unknown",
            "transformation_applied": False,
            "confidence": 0.0,
            "error": str(e)
        }


@router.post("/query")
async def process_query(query: ChatQuery):
    """Process a text query from the chatbot"""
    try:
        print("query.query received:", query.query)
        transactions = get_or_generate_transactions(query.user_id)
        
        # Get previous context for this user
        context_key = query.conversation_id or query.user_id
        previous_context = _conversation_context.get(context_key, {})
        
        # Check if user was previously asking about merchants
        was_merchant_query = _merchant_query_context.get(context_key, False)
        
        result = process_chatbot_query(
            query=query.query,
            transactions=transactions,
            user_id=query.user_id,
            previous_context=previous_context,
            was_merchant_context=was_merchant_query
        )
        
        # Store current context for next query
        query_lower = query.query.lower()
        is_current_month = "this month" in query_lower or "current month" in query_lower or "for this month" in query_lower or "in this month" in query_lower
        
        if result.get("visualization"):
            viz = result["visualization"]
            _conversation_context[context_key] = {
                "category": viz.get("category"),
                "query_type": viz.get("type"),
                "is_current_month": is_current_month
            }
        else:
            # Try to extract category from query for context
            category_keywords = {
                "Food": ["food", "restaurant", "dining", "groceries", "eat", "zomato", "swiggy"],
                "Travel": ["travel", "trip", "flight", "hotel"],
                "Transport": ["transport", "uber", "ola", "metro", "cab"],
                "Shopping": ["shopping", "purchase", "buy", "amazon", "flipkart"],
                "Entertainment": ["entertainment", "movie", "streaming", "music", "netflix", "prime"],
                "Bills & Recharges": ["bill", "utility", "electricity", "water", "internet", "recharge"],
                "Money Transfer": ["transfer", "send money", "p2p"],
                "Healthcare": ["health", "pharmacy", "medicine", "hospital"],
                "Education": ["education", "course", "tuition"]
            }
            
            mentioned_category = None
            for category, keywords in category_keywords.items():
                if any(kw in query_lower for kw in keywords):
                    mentioned_category = category
                    break
            
            # Also check if query mentions spending/expenses
            is_spending_query = any(keyword in query_lower for keyword in ["spend", "spending", "expense", "expenses", "cost"])
            is_transaction_query = any(keyword in query_lower for keyword in ["transaction", "transactions", "list"])
            
            if mentioned_category:
                query_type = None
                if is_transaction_query:
                    query_type = "transaction_list"
                elif is_spending_query:
                    query_type = "spending"
                
                _conversation_context[context_key] = {
                    "category": mentioned_category,
                    "query_type": query_type,
                    "is_current_month": is_current_month
                }
        
        # Track if this was a merchant query for context in next query
        if result.get("is_merchant_query"):
            _merchant_query_context[context_key] = True
        else:
            # Clear merchant context if it's not a merchant query
            _merchant_query_context[context_key] = False
        
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/voice")
async def process_voice_query(query: VoiceQuery):
    """Process a voice query (text should be extracted from audio on frontend)"""
    try:
        # For now, treat it as text query
        # In production, you'd decode the audio_data here
        if not query.audio_data:
            raise HTTPException(status_code=400, detail="No audio data provided")
        
        transactions = get_or_generate_transactions(query.user_id)
        result = process_chatbot_query(
            query=query.audio_data,  # Assuming audio_data contains transcribed text
            transactions=transactions,
            user_id=query.user_id
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/insights")
async def get_insights(user_id: str = "1417094886"):
    """Get quick insights for the user"""
    try:
        transactions = get_or_generate_transactions(user_id)
        insights = get_quick_insights(transactions)
        return {
            "user_id": user_id,
            **insights
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

