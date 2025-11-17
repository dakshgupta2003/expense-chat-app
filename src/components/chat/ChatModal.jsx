import { X, Sparkles, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect, useRef } from 'react';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';
import { sendMessage, formatTransactionData } from '../../services/chatApi';
import { detectIntent, getLocalResponse, INTENT } from '../../utils/intentDetector';

const suggestedQuestions = [
  "Show me my transactions this month",
  "What are my recent expenses?",
  "Show my top spending categories",
  "Show me my 2 recent transactions"
];

const ChatModal = ({ isOpen, onClose }) => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: 'Hello! 👋 I can help you understand your spending patterns. Ask me anything about your expenses!',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId] = useState(() => `session-${Date.now()}`);
  
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (text) => {
    // Add user message
    const userMessage = {
      id: Date.now(),
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    setMessages(prev => [...prev, userMessage]);

    // 🧠 STEP 1: Detect Intent (Frontend Quick Filter)
    const intent = detectIntent(text);
    console.log('🎯 Detected intent:', intent, 'for message:', text);

    // 💬 Handle conversational intents locally (no API call)
    if (intent !== INTENT.DATA_QUERY) {
      console.log('✅ Handling locally - no backend call needed');
      
      // Simulate brief thinking time for natural feel
      setIsLoading(true);
      setTimeout(() => {
        const botMessage = {
          id: Date.now() + 1,
          sender: 'bot',
          text: getLocalResponse(intent, text),
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isLocal: true, // Mark as local response
        };
        
        setMessages(prev => [...prev, botMessage]);
        setIsLoading(false);
      }, 500); // Brief delay for natural conversation flow
      
      return; // Don't call backend API
    }

    // 📊 DATA QUERY: Call backend API with AI + Elasticsearch
    console.log('📡 Data query detected - calling backend API...');
    setIsLoading(true);

    try {
      // Call the real backend API
      const response = await sendMessage(text, sessionId);
      
      // Format the response
      let botText = response.message;
      let transactionData = null;
      
      if (response.success && response.data) {
        transactionData = formatTransactionData(response.data);
        
        // If we have transaction data, enhance the message
        if (transactionData && transactionData.total > 0) {
          botText += `\n\n📊 Found ${transactionData.total} transaction${transactionData.total > 1 ? 's' : ''}`;
        }
      }

      const botMessage = {
        id: Date.now() + 1,
        sender: 'bot',
        text: botText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        transactionData, // Attach transaction data for special rendering
      };
      
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error('Error sending message:', error);
      
      // Add error message
      const errorMessage = {
        id: Date.now() + 1,
        sender: 'bot',
        text: `⚠️ Sorry, I encountered an error: ${error.message}. Please make sure the backend server is running on port 3001.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isError: true,
      };
      
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuggestedQuestion = (question) => {
    if (!isLoading) {
      handleSendMessage(question);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
          />

          {/* Chat Modal */}
          <motion.div
            initial={{ opacity: 0, y: '100%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed inset-x-0 bottom-0 top-20 bg-white rounded-t-3xl shadow-2xl z-50 flex flex-col max-w-2xl mx-auto"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-4 rounded-t-3xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-lg font-bold">Chat with Your Expenses</h2>
                  <p className="text-xs text-blue-100">AI-powered insights</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 scrollbar-hide">
              <div className="max-w-2xl mx-auto">
                {messages.map((message) => (
                  <ChatMessage key={message.id} message={message} />
                ))}
                
                {/* Loading Indicator */}
                {isLoading && (
                  <div className="flex items-start gap-3 mb-4">
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                      <Sparkles className="w-4 h-4 text-white" />
                    </div>
                    <div className="bg-gray-100 rounded-2xl px-4 py-3 max-w-[80%]">
                      <div className="flex items-center gap-2">
                        <div className="flex gap-1">
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                        </div>
                        <span className="text-xs text-gray-500">Analyzing your expenses...</span>
                      </div>
                    </div>
                  </div>
                )}
                
                {/* Suggested Questions */}
                {messages.length === 1 && !isLoading && (
                  <div className="mt-6">
                    <p className="text-xs text-gray-500 mb-3 text-center">Quick questions:</p>
                    <div className="grid grid-cols-2 gap-2">
                      {suggestedQuestions.map((question, index) => (
                        <button
                          key={index}
                          onClick={() => handleSuggestedQuestion(question)}
                          disabled={isLoading}
                          className="text-sm px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg transition-colors text-left disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {question}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                
                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Input Area */}
            <ChatInput onSendMessage={handleSendMessage} disabled={isLoading} />
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default ChatModal;

