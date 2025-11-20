"""
Azure OpenAI Chat Completions Manager with Manual History
Handles conversation context using message history with in-memory storage
"""

from openai import AzureOpenAI
from datetime import datetime
from typing import Optional, Dict, Any
import os

class ConversationManager:
    """
    Manages Azure OpenAI Conversations using Chat Completions API with manual history
    Stores userId → conversation history and metadata in memory
    """
    
    def __init__(self):
        """Initialize Azure OpenAI client and in-memory storage"""
        # Get Azure OpenAI credentials from environment
        endpoint = os.getenv('AZURE_OPENAI_ENDPOINT')
        api_key = os.getenv('AZURE_OPENAI_API_KEY') or os.getenv('AZURE_OPENAI_KEY')
        api_version = os.getenv('AZURE_OPENAI_API_VERSION', '2024-08-01-preview')
        deployment = os.getenv('AZURE_OPENAI_DEPLOYMENT', 'gpt-4o')
        
        if not endpoint or not api_key:
            raise ValueError("AZURE_OPENAI_ENDPOINT and AZURE_OPENAI_API_KEY must be set")
        
        # Initialize Azure OpenAI client
        self.client = AzureOpenAI(
            azure_endpoint=endpoint,
            api_key=api_key,
            api_version=api_version
        )
        self.deployment = deployment
        
        # In-memory storage: userId → conversation data
        # Structure: {
        #   "userId": {
        #       "lastResponseId": "msg_abc123",  # Last message ID
        #       "createdAt": "2025-11-20T10:30:00Z",
        #       "lastActive": "2025-11-20T11:45:00Z",
        #       "metadata": {
        #           "messageCount": 5,
        #           "conversationHistory": [  # Full message history for context
        #               {
        #                   "messageId": "msg_123",
        #                   "userMessage": "Show expenses",
        #                   "assistantMessage": "Here are your expenses...",
        #                   "timestamp": "2025-11-20T10:30:00Z"
        #               }
        #           ]
        #       }
        #   }
        # }
        self._conversations = {}
        
        print("✅ ConversationManager initialized with Azure OpenAI Chat Completions API")
        print(f"   📦 Deployment: {self.deployment}")
        print(f"   🔗 Endpoint: {endpoint}")
        print(f"   💾 Mode: Manual message history (in-memory)")
    
    def get_or_create_conversation(self, user_id: str, metadata: Optional[Dict[str, Any]] = None) -> Optional[str]:
        """
        Get existing conversation or create new one for user
        For Azure, this just initializes the conversation tracking
        
        Args:
            user_id: User identifier
            metadata: Optional metadata to store with conversation
            
        Returns:
            userId (for consistency with API) or None if first message
        """
        # Check if user already has a conversation
        if user_id in self._conversations:
            # Update last active timestamp
            self._conversations[user_id]["lastActive"] = datetime.now().isoformat()
            self._conversations[user_id]["metadata"]["messageCount"] += 1
            
            last_response_id = self._conversations[user_id].get("lastResponseId")
            print(f"📖 Using existing conversation for user {user_id} (last response: {last_response_id})")
            return user_id
        
        # Create new conversation tracking
        print(f"🆕 Creating new conversation tracking for user {user_id}...")
        
        self._conversations[user_id] = {
            "lastResponseId": None,  # Will be set after first response
            "createdAt": datetime.now().isoformat(),
            "lastActive": datetime.now().isoformat(),
            "metadata": {
                "messageCount": 1,
                "conversationHistory": [],
                **(metadata or {})
            }
        }
        
        print(f"✅ Created conversation tracking for user {user_id}")
        return user_id
    
    def send_message(
        self, 
        user_id: str,
        user_message: str,
        instructions: Optional[str] = None,
        temperature: float = 0.7,
        max_tokens: int = 4096
    ) -> Dict[str, Any]:
        """
        Send message using Azure OpenAI Chat Completions API with manual message history
        
        Args:
            user_id: User identifier
            user_message: User's message
            instructions: Optional system instructions
            temperature: Response creativity (0-2)
            max_tokens: Maximum response length
            
        Returns:
            Dictionary with response text and message_id
        """
        try:
            # Get conversation history for this user
            conversation_history = []
            if user_id in self._conversations:
                conversation_history = self._conversations[user_id]["metadata"].get("conversationHistory", [])
            
            # Build messages array with full history
            messages = []
            
            # Add system message if instructions provided
            if instructions:
                messages.append({"role": "system", "content": instructions})
            
            # Add conversation history (last 10 messages for context)
            for hist_item in conversation_history[-10:]:
                messages.append({"role": "user", "content": hist_item["userMessage"]})
                messages.append({"role": "assistant", "content": hist_item["assistantMessage"]})
            
            # Add current user message
            messages.append({"role": "user", "content": user_message})
            
            print(f"💬 Sending message for user {user_id} (history: {len(conversation_history)} messages)...")
            
            # Create chat completion using Azure OpenAI
            response = self.client.chat.completions.create(
                model=self.deployment,
                messages=messages,
                temperature=temperature,
                max_tokens=max_tokens,
            )
            
            # Extract response details
            response_text = response.choices[0].message.content
            message_id = response.id
            
            # Update conversation tracking
            if user_id not in self._conversations:
                self._conversations[user_id] = {
                    "lastResponseId": None,
                    "createdAt": datetime.now().isoformat(),
                    "lastActive": datetime.now().isoformat(),
                    "metadata": {"messageCount": 0, "conversationHistory": []}
                }
            
            # Store this message in history
            self._conversations[user_id]["lastResponseId"] = message_id
            self._conversations[user_id]["lastActive"] = datetime.now().isoformat()
            self._conversations[user_id]["metadata"]["messageCount"] += 1
            
            # Store in history
            self._conversations[user_id]["metadata"]["conversationHistory"].append({
                "messageId": message_id,
                "userMessage": user_message,
                "assistantMessage": response_text,
                "timestamp": datetime.now().isoformat()
            })
            
            print(f"✅ Received response (ID: {message_id}, tokens: {response.usage.total_tokens})")
            
            return {
                "text": response_text,
                "responseId": message_id,
                "tokensUsed": response.usage.total_tokens
            }
            
        except Exception as e:
            print(f"❌ Error sending message: {e}")
            raise Exception(f"Failed to send message: {str(e)}")
    
    def get_conversation_history(self, user_id: str, limit: int = 50) -> list:
        """
        Retrieve conversation history from local storage
        
        Args:
            user_id: User identifier
            limit: Maximum number of messages to retrieve
            
        Returns:
            List of conversation items
        """
        if user_id not in self._conversations:
            return []
        
        history = self._conversations[user_id]["metadata"].get("conversationHistory", [])
        return history[-limit:] if limit else history
    
    def delete_conversation(self, user_id: str) -> bool:
        """
        Delete conversation for user (clears memory)
        
        Args:
            user_id: User identifier
            
        Returns:
            True if successful
        """
        if user_id not in self._conversations:
            return False
        
        try:
            # Delete from memory
            del self._conversations[user_id]
            
            print(f"🗑️  Deleted conversation for user {user_id}")
            return True
            
        except Exception as e:
            print(f"❌ Error deleting conversation: {e}")
            return False
    
    def get_conversation_metadata(self, user_id: str) -> Optional[Dict[str, Any]]:
        """
        Get conversation metadata for user
        
        Args:
            user_id: User identifier
            
        Returns:
            Conversation metadata or None
        """
        if user_id not in self._conversations:
            return None
        
        conv_data = self._conversations[user_id]
        return {
            "userId": user_id,
            "lastResponseId": conv_data.get("lastResponseId"),
            "createdAt": conv_data.get("createdAt"),
            "lastActive": conv_data.get("lastActive"),
            "metadata": conv_data.get("metadata", {})
        }
    
    def update_metadata(self, user_id: str, metadata: Dict[str, Any]) -> bool:
        """
        Update conversation metadata
        
        Args:
            user_id: User identifier
            metadata: Metadata to update
            
        Returns:
            True if successful
        """
        if user_id not in self._conversations:
            return False
        
        self._conversations[user_id]["metadata"].update(metadata)
        return True
    
    def get_stats(self) -> Dict[str, Any]:
        """
        Get conversation statistics
        
        Returns:
            Dictionary with stats
        """
        total_conversations = len(self._conversations)
        total_messages = sum(
            conv["metadata"].get("messageCount", 0) 
            for conv in self._conversations.values()
        )
        
        return {
            "activeConversations": total_conversations,
            "totalMessages": total_messages,
            "memoryUsage": f"{total_conversations * 200} bytes (approx)",
            "apiType": "Azure OpenAI Chat Completions API",
            "contextMethod": "Manual message history (in-memory)"
        }


# Create singleton instance
_conversation_manager = None

def get_conversation_manager() -> ConversationManager:
    """Get or create singleton conversation manager instance"""
    global _conversation_manager
    if _conversation_manager is None:
        _conversation_manager = ConversationManager()
    return _conversation_manager
