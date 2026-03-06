from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from ..services.chatbot import process_chatbot_query, get_quick_insights
from ..api.transactions import get_or_generate_transactions
from ..services.speech_enhancement import get_speech_enhancer
from ..services.conversation_manager import get_conversation_manager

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
    """Process a text query from the chatbot with conversation context"""
    try:
        print("query.query received:", query.query)
        
        # 🆕 STEP 1: Get or create conversation using OpenAI Conversations API
        conversation_manager = get_conversation_manager()
        user_id = query.user_id
        
        conversation_id = conversation_manager.get_or_create_conversation(
            user_id=user_id,
            metadata={
                "source": "expense_chat_app",
                "firstQuery": query.query[:100]  # Store first 100 chars of initial query
            }
        )
        print(f"✅ Using conversation: {conversation_id} for user {user_id}")
        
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
        is_merchant_query = result.get("is_merchant_query", False)
        uses_json_files = result.get("uses_json_files", False)  # Track if using JSON files (monthly data)
        
        if is_merchant_query:
            _merchant_query_context[context_key] = True
        else:
            # Clear merchant context if it's not a merchant query
            _merchant_query_context[context_key] = False
        
        # 🆕 STEP 2: Send through conversation manager to maintain Azure context
        # IMPORTANT: Skip conversation manager for queries that use pre-formatted JSON data
        should_skip_regeneration = is_merchant_query or uses_json_files
        
        if not should_skip_regeneration:
            # For non-merchant queries, use conversation context for natural follow-ups
            try:
                # Create a context-aware prompt that includes the transaction data
                context_prompt = f"""User Query: {query.query}

Transaction Analysis Result:
{result.get('response', 'No data available')}

Please provide a helpful response to the user's query based on this transaction data. 
If this is a follow-up question referring to previous queries (like "what about October?" or "compare the two months"), 
use the conversation history to understand the context and provide a relevant comparison."""

                # Send message with conversation context
                conversation_response = conversation_manager.send_message(
                    user_id=user_id,
                    user_message=context_prompt,
                    instructions="""You are a helpful financial assistant for Paytm expense tracking. 
Use the transaction data provided to answer the user's questions accurately. 
If the user asks follow-up questions, refer to the previous conversation context.""",
                    temperature=0.7,
                    max_tokens=2000
                )
                
                # Use the conversation-aware response if successful
                if conversation_response and conversation_response.get('text'):
                    print(f"✅ Generated response with conversation context (responseId: {conversation_response.get('responseId')})")
                    result['response'] = conversation_response['text']
                    result['conversationResponseId'] = conversation_response['responseId']
                else:
                    print("⚠️ Conversation response failed, using original response")
                    
            except Exception as conv_error:
                print(f"⚠️ Conversation API error: {conv_error}")
                print("⚠️ Continuing with original response (no conversation context)")
        else:
            # For merchant queries, manually store in conversation history without re-generating
            print(f"🏪 Merchant query - using original formatted response (no re-generation)")
            try:
                # Manually add to conversation history with the actual merchant response
                if user_id in conversation_manager._conversations:
                    merchant_response = result.get('response', '')
                    
                    # Add this exchange to conversation history
                    conversation_manager._conversations[user_id]["metadata"]["conversationHistory"].append({
                        "messageId": f"merchant_{datetime.now().timestamp()}",
                        "userMessage": query.query,
                        "assistantMessage": merchant_response,
                        "timestamp": datetime.now().isoformat()
                    })
                    
                    # Update metadata
                    conversation_manager._conversations[user_id]["lastActive"] = datetime.now().isoformat()
                    conversation_manager._conversations[user_id]["metadata"]["messageCount"] += 1
                    
                    print(f"✅ Merchant response stored in conversation history (history length: {len(conversation_manager._conversations[user_id]['metadata']['conversationHistory'])})")
            except Exception as e:
                print(f"⚠️ Could not store merchant response in history: {e}")
        
        # 🆕 STEP 3: Add conversation metadata to response
        response = {
            **result,
            "conversationId": conversation_id,
            "conversationMetadata": conversation_manager.get_conversation_metadata(user_id)
        }
        
        return response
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


@router.get("/conversation/{user_id}")
async def get_conversation_info(user_id: str):
    """Get conversation metadata for a user"""
    try:
        conversation_manager = get_conversation_manager()
        metadata = conversation_manager.get_conversation_metadata(user_id)
        
        if not metadata:
            return {
                "success": False,
                "message": f"No active conversation found for user {user_id}"
            }
        
        return {
            "success": True,
            "userId": user_id,
            "conversation": metadata
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/conversation/{user_id}")
async def clear_conversation(user_id: str):
    """Clear conversation history for a user"""
    try:
        conversation_manager = get_conversation_manager()
        success = conversation_manager.delete_conversation(user_id)
        
        if success:
            # Also clear local context
            if user_id in _conversation_context:
                del _conversation_context[user_id]
            if user_id in _merchant_query_context:
                del _merchant_query_context[user_id]
            
            return {
                "success": True,
                "message": f"Conversation cleared for user {user_id}"
            }
        else:
            return {
                "success": False,
                "message": f"No conversation found for user {user_id}"
            }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/conversation-stats")
async def get_conversation_stats():
    """Get overall conversation statistics"""
    try:
        conversation_manager = get_conversation_manager()
        stats = conversation_manager.get_stats()
        
        return {
            "success": True,
            "stats": stats
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

