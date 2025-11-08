import { X, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect, useRef } from 'react';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';

// Mock responses for the chatbot
const getMockResponse = (userMessage) => {
  const lowerMessage = userMessage.toLowerCase();
  
  if (lowerMessage.includes('food') || lowerMessage.includes('eat')) {
    return "You've spent ₹100 on food in November 2025. Your largest food expense was at HUNGERBOX (₹100).";
  }
  
  if (lowerMessage.includes('travel') || lowerMessage.includes('uber')) {
    return "Your travel expenses for November 2025 total ₹1,438. This includes Uber (₹38.70) and ABHIBUS (₹1,399.30).";
  }
  
  if (lowerMessage.includes('total') || lowerMessage.includes('spent')) {
    return "You've spent a total of ₹4,425 in November 2025. Your largest expense was the Goa Trip at ₹1,399.30.";
  }
  
  if (lowerMessage.includes('save') || lowerMessage.includes('saving')) {
    return "Based on your spending pattern, you could save approximately ₹500-800 monthly by reducing discretionary spending like food delivery.";
  }
  
  return "I can help you analyze your spending! Try asking about specific categories like food, travel, or your total expenses.";
};

const suggestedQuestions = [
  "How much did I spend on food?",
  "Show my travel expenses",
  "What's my total spending?",
  "Any saving tips?"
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
  
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = (text) => {
    // Add user message
    const userMessage = {
      id: Date.now(),
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    setMessages(prev => [...prev, userMessage]);

    // Simulate bot thinking and response
    setTimeout(() => {
      const botMessage = {
        id: Date.now() + 1,
        sender: 'bot',
        text: getMockResponse(text),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, botMessage]);
    }, 800);
  };

  const handleSuggestedQuestion = (question) => {
    handleSendMessage(question);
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
                
                {/* Suggested Questions */}
                {messages.length === 1 && (
                  <div className="mt-6">
                    <p className="text-xs text-gray-500 mb-3 text-center">Quick questions:</p>
                    <div className="grid grid-cols-2 gap-2">
                      {suggestedQuestions.map((question, index) => (
                        <button
                          key={index}
                          onClick={() => handleSuggestedQuestion(question)}
                          className="text-sm px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg transition-colors text-left"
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
            <ChatInput onSendMessage={handleSendMessage} />
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default ChatModal;

