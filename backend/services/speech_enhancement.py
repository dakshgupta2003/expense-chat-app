"""
Speech Text Enhancement Service

Enhances raw speech-to-text output for better LLM comprehension.
Cleans up filler words, fixes grammar, and refines conversational queries.
"""

import re
from typing import Dict, Any
from openai import AzureOpenAI
import os

class SpeechTextEnhancer:
    """
    Enhances raw speech-to-text output for better LLM processing
    """
    
    def __init__(self):
        """Initialize Azure OpenAI client for query refinement"""
        try:
            self.client = AzureOpenAI(
                api_key=os.getenv("AZURE_OPENAI_KEY"),
                api_version=os.getenv("AZURE_OPENAI_API_VERSION", "2024-08-01-preview"),
                azure_endpoint=os.getenv("AZURE_OPENAI_ENDPOINT")
            )
            self.deployment_name = os.getenv("AZURE_DEPLOYMENT_NAME", "gpt-4o")
            print("✅ Speech Enhancement Service initialized")
        except Exception as e:
            print(f"⚠️ Speech Enhancement Service initialization warning: {e}")
            self.client = None
        
        # Common speech-to-text corrections
        self.replacements = {
            # Hindi transliterations to English
            "मर्चेंट": "merchant",
            "ट्रांजेक्शन": "transaction",
            "खर्चा": "spending",
            "खर्च": "spend",
            "पैसा": "money",
            "पैसे": "money",
            "दिखाओ": "show",
            "बताओ": "tell",
            "कितना": "how much",
            "कब": "when",
            "क्या": "what",
            
            # Common speech patterns (conversational to concise)
            "show me my": "show my",
            "can you tell me": "tell me",
            "can you show me": "show me",
            "i want to know": "show me",
            "please show": "show",
            "please tell": "tell",
            "could you": "",
            "would you": "",
        }
        
        # Filler words to remove
        self.filler_words = [
            "um", "uh", "like", "you know", "I mean", "sort of", "kind of",
            "basically", "actually", "literally", "honestly",
            "आम्म", "उह्ह", "अरे", "तो", "यार"
        ]
    
    def enhance_text(self, raw_text: str, language: str = "hi-IN") -> Dict[str, Any]:
        """
        Enhance raw speech text for LLM processing
        
        Args:
            raw_text: Raw transcribed text from speech
            language: Language code (hi-IN, en-IN, etc.)
            
        Returns:
            Dict with enhanced_text, original_text, language, confidence
        """
        
        print(f"\n🎙️ Enhancing speech text...")
        print(f"   Original: {raw_text}")
        print(f"   Language: {language}")
        
        # Step 1: Basic cleaning
        cleaned = self._basic_cleaning(raw_text)
        print(f"   After basic cleaning: {cleaned}")
        
        # Step 2: Apply common replacements
        for pattern, replacement in self.replacements.items():
            cleaned = re.sub(pattern, replacement, cleaned, flags=re.IGNORECASE)
        print(f"   After replacements: {cleaned}")
        
        # Step 3: Use Azure OpenAI to refine query (if available)
        enhanced = self._llm_enhancement(cleaned, language) if self.client else cleaned
        print(f"   Final enhanced: {enhanced}")
        
        return {
            "enhanced_text": enhanced,
            "original_text": raw_text,
            "cleaned_text": cleaned,
            "language": self._detect_language(raw_text),
            "transformation_applied": enhanced != raw_text,
            "confidence": 0.9 if enhanced != raw_text else 1.0
        }
    
    def _basic_cleaning(self, text: str) -> str:
        """Remove filler words, fix spacing, normalize text"""
        text = text.strip()
        
        # Remove filler words
        for filler in self.filler_words:
            text = re.sub(rf'\b{filler}\b', '', text, flags=re.IGNORECASE)
        
        # Fix multiple spaces
        text = re.sub(r'\s+', ' ', text)
        
        # Remove extra punctuation
        text = re.sub(r'[,;]+', ',', text)
        text = re.sub(r'\.{2,}', '.', text)
        
        # Capitalize first letter
        if text:
            text = text[0].upper() + text[1:]
        
        return text.strip()
    
    def _detect_language(self, text: str) -> str:
        """Detect if text is English, Hindi, or Hinglish"""
        # Count Devanagari script characters
        hindi_chars = len(re.findall(r'[\u0900-\u097F]', text))
        total_chars = len(text.replace(' ', ''))
        
        if total_chars == 0:
            return "unknown"
        
        hindi_percentage = hindi_chars / total_chars
        
        if hindi_percentage > 0.7:
            return "hindi"
        elif hindi_percentage > 0.3:
            return "hinglish"
        else:
            return "english"
    
    def _llm_enhancement(self, text: str, language: str) -> str:
        """
        Use Azure OpenAI to convert conversational speech to clear query
        """
        if not self.client:
            print("   ⚠️ LLM enhancement skipped (no client)")
            return text
        
        try:
            response = self.client.chat.completions.create(
                model=self.deployment_name,
                messages=[
                    {
                        "role": "system",
                        "content": """You are a query refinement assistant for a financial chatbot.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎯 YOUR TASK: Convert Casual Speech → Clear Financial Queries
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

**Rules:**
1. Keep the user's intent intact - don't change what they're asking
2. Remove ALL filler words and redundancy
3. Convert questions to direct statements when appropriate
4. Preserve important financial terms (merchant names, amounts, dates, categories)
5. If text is in Hindi/Hinglish, translate to English
6. Make it concise but complete
7. Fix grammar errors from speech recognition
8. Output ONLY the refined query, nothing else (no explanations)

**Examples:**

Input: "um so like can you tell me how much money I spent on food last month"
Output: "total food spending last month"

Input: "मुझे दिखाओ कि मैंने नवंबर में कितना खर्च किया"
Output: "show total spending in november"

Input: "what were my you know top merchant transactions"
Output: "top merchant transactions"

Input: "basically I want to see like where I spent the most money"
Output: "show highest spending categories"

Input: "क्या तुम मुझे बता सकते हो कि मैंने swiggy पर कितना खर्च किया"
Output: "total spending on swiggy"

Input: "I mean can you show me my um food expenses for this month actually"
Output: "food expenses this month"

Input: "मैंने gold में कितना invest किया है यार"
Output: "total gold investment"
"""
                    },
                    {
                        "role": "user",
                        "content": f"Refine this speech query: {text}"
                    }
                ],
                temperature=0.3,
                max_tokens=100
            )
            
            enhanced = response.choices[0].message.content.strip()
            
            # Remove quotes if LLM added them
            enhanced = enhanced.strip('"\'')
            
            return enhanced if enhanced else text
            
        except Exception as e:
            print(f"   ❌ LLM enhancement failed: {e}")
            return text  # Return cleaned text if enhancement fails


# Global instance
_speech_enhancer = None

def get_speech_enhancer():
    """Get or create global speech enhancer instance"""
    global _speech_enhancer
    if _speech_enhancer is None:
        _speech_enhancer = SpeechTextEnhancer()
    return _speech_enhancer

