import { X, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect, useRef } from 'react';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';
import QuickQuestions from './QuickQuestions';
import SpendingDonutChart from './SpendingDonutChart';
import { sendChatQuery } from '../../services/api';
import { loadCurrentMonthSpending } from '../../utils/monthlyDataLoader';
import { detectGoldIntent, getGoldContextMessage } from '../../utils/goldKeywordDetector';
import { detectNifty50Intent, getNifty50ContextMessage } from '../../utils/nifty50KeywordDetector';

const suggestedQuestions = [
  "How much did I spend on food?",
  "Show my travel expenses",
  "What's my total spending?",
  "Show me gold price trends"
];

const ChatModal = ({ isOpen, onClose, userId = '14869243' }) => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: 'Hello! 👋 I\'m Aura.AI, your AI financial assistant. I can help you understand your spending patterns. Use the month selector above to view different months. Ask me anything about your expenses!',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  
  const [isLoading, setIsLoading] = useState(false);
  const [categorySpending, setCategorySpending] = useState({});
  const [totalSpending, setTotalSpending] = useState(0);
  const [categoryReceived, setCategoryReceived] = useState({});
  const [totalReceived, setTotalReceived] = useState(0);
  const [chartLoading, setChartLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState('november_2025'); // Default to current month
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Fetch category spending when modal opens or month changes
  useEffect(() => {
    if (isOpen) {
      loadCategorySpending();
    }
  }, [isOpen, selectedMonth]);

  // Listen for SIP instruction events from QuickQuestions
  useEffect(() => {
    const handleSIPInstructions = (event) => {
      const { title, instructions } = event.detail;
      
      // Format instructions as a bot message using existing backend content
      const formattedText = `**${title}**\n\n${instructions.content}`;
      
      const botMessage = {
        id: Date.now() + 1,
        sender: 'bot',
        text: formattedText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        showSIPInstructions: true
      };
      
      setMessages(prev => [...prev, botMessage]);
    };
    
    window.addEventListener('showSIPInstructions', handleSIPInstructions);
    
    return () => {
      window.removeEventListener('showSIPInstructions', handleSIPInstructions);
    };
  }, []);

  const loadCategorySpending = async () => {
    try {
      setChartLoading(true);
      // Load data from local JSON file for selected month
      const { loadMonthSpending } = await import('../../utils/monthlyDataLoader');
      const data = loadMonthSpending(selectedMonth);
      setCategorySpending(data.categorySpending);
      setTotalSpending(data.totalSpending);
      setCategoryReceived(data.categoryReceived);
      setTotalReceived(data.totalReceived);
      console.log(`Loaded spending data for ${selectedMonth}:`, data);
    } catch (error) {
      console.error('Error loading category spending:', error);
    } finally {
      setChartLoading(false);
    }
  };

  const handleSendMessage = async (text) => {
    // Check if this is a speech input (marked by ChatInput)
    const isSpeechInput = text.startsWith('[SPEECH:');
    let language = 'hi-IN';
    let displayText = text;
    let queryText = text;
    
    // Extract language and clean text if it's speech input
    if (isSpeechInput) {
      const match = text.match(/\[SPEECH:(.*?)\] (.*)/);
      if (match) {
        language = match[1];
        displayText = match[2];
        queryText = match[2];
      }
    }
    
    // Add user message (show cleaned text, not the [SPEECH:] marker)
    const userMessage = {
      id: Date.now(),
      sender: 'user',
      text: displayText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isSpeechInput: isSpeechInput
    };
    
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // 🎙️ Enhance speech text before processing
      if (isSpeechInput) {
        console.log('🎙️ Speech input detected, enhancing...');
        console.log('   Original:', queryText);
        console.log('   Language:', language);
        
        try {
          const enhanceResponse = await fetch('http://localhost:8081/api/chatbot/enhance-speech', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
              text: queryText,
              language: language,
              source: 'web_speech_api'
            })
          });
          
          const enhanceData = await enhanceResponse.json();
          
          if (enhanceData.success) {
            queryText = enhanceData.enhanced;
            console.log('✅ Speech enhanced:', queryText);
            console.log('   Language detected:', enhanceData.language_detected);
            console.log('   Transformation applied:', enhanceData.transformation_applied);
          } else {
            console.warn('⚠️ Speech enhancement failed, using original text');
          }
        } catch (enhanceError) {
          console.error('❌ Speech enhancement API error:', enhanceError);
          console.log('⚠️ Proceeding with original text');
        }
      }
      
      // 🔍 Check for Nifty 50 / Paytm Money intent FIRST (more specific)
      if (detectNifty50Intent(queryText)) {
        console.log('📈 Nifty 50 intent detected!');
        
        // Generate contextual message based on user's query
        const contextData = getNifty50ContextMessage(queryText);
        
        const botMessage = {
          id: Date.now() + 1,
          sender: 'bot',
          text: contextData.message,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          showNifty50Chart: contextData.showChart, // Only show chart if not asking for steps
          showSteps: contextData.showSteps
        };
        
        setMessages(prev => [...prev, botMessage]);
        setIsLoading(false);
        return; // Don't call backend API for Nifty 50 queries
      }

      // 🔍 Check for gold intent (only if Nifty 50 not detected)
      if (detectGoldIntent(queryText)) {
        console.log('🪙 Gold intent detected!');
        
        // Generate contextual message based on user's query
        const contextData = getGoldContextMessage(queryText);
        
        const botMessage = {
          id: Date.now() + 1,
          sender: 'bot',
          text: contextData.message,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          showGoldChart: contextData.showChart, // Only show chart if not asking for steps
          showSteps: contextData.showSteps
        };
        
        setMessages(prev => [...prev, botMessage]);
        setIsLoading(false);
        return; // Don't call backend API for gold queries
      }

      // Call backend API (Python FastAPI + Azure OpenAI) with enhanced query
      const response = await sendChatQuery(queryText, userId);
      
      // Debug logging
      console.log('Chatbot response:', response);
      console.log('Visualization data:', response.visualization);
      
      // Format quick response with "Answer" label
      let responseText = response.text || response;
      if (response.is_quick_response) {
        responseText = `**Answer**\n\n**Q: ${displayText}**\n\n${responseText}`;
      }
      
      const botMessage = {
        id: Date.now() + 1,
        sender: 'bot',
        text: responseText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        visualization: response.visualization || null
      };
      
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage = {
        id: Date.now() + 1,
        sender: 'bot',
        text: 'Sorry, I encountered an error. Please make sure the backend is running and try again.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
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
            <div className="bg-blue-50 text-gray-800 px-6 py-3 rounded-t-3xl flex items-center justify-between shadow-lg">
              <div className="flex items-center gap-1">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm flex-shrink-0">
                  <svg 
                    width="28" 
                    height="28" 
                    viewBox="0 0 24 24" 
                    fill="none" 
                    xmlns="http://www.w3.org/2000/svg"
                    className="drop-shadow-sm"
                  >
                    <defs>
                      <linearGradient id="modalLogoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#22d3ee" />
                        <stop offset="40%" stopColor="#3b82f6" />
                        <stop offset="100%" stopColor="#8b5cf6" />
                      </linearGradient>
                      <filter id="modalGlow">
                        <feGaussianBlur stdDeviation="1" result="coloredBlur"/>
                        <feMerge>
                          <feMergeNode in="coloredBlur"/>
                          <feMergeNode in="SourceGraphic"/>
                        </feMerge>
                      </filter>
                    </defs>
                    {/* AI text - Larger and bolder */}
                    <text 
                      x="12" 
                      y="16.5" 
                      fontSize="13" 
                      fontWeight="800" 
                      fill="url(#modalLogoGradient)" 
                      textAnchor="middle"
                      fontFamily="system-ui, -apple-system, sans-serif"
                      letterSpacing="-0.5"
                    >
                      AI
                    </text>
                    {/* Blinking stars in top-right corner */}
                    <g transform="translate(15.5, 1.5)">
                      <path 
                        d="M2.5 2.5 L3 1 L3.5 2.5 L5 3 L3.5 3.5 L3 5 L2.5 3.5 L1 3 Z" 
                        fill="url(#modalLogoGradient)"
                        filter="url(#modalGlow)"
                        style={{ animation: 'starBlink1 1.5s ease-in-out infinite' }}
                      />
                    </g>
                    <g transform="translate(18, 3.5)">
                      <path 
                        d="M2 2 L2.25 1.25 L2.5 2 L3.25 2.25 L2.5 2.5 L2.25 3.25 L2 2.5 L1.25 2.25 Z" 
                        fill="url(#modalLogoGradient)"
                        filter="url(#modalGlow)"
                        style={{ animation: 'starBlink2 1.5s ease-in-out infinite 0.5s' }}
                      />
                    </g>
                    <g transform="translate(19.5, 0.5)">
                      <path 
                        d="M1.5 1.5 L1.75 1 L2 1.5 L2.5 1.75 L2 2 L1.75 2.5 L1.5 2 L1 1.75 Z" 
                        fill="url(#modalLogoGradient)"
                        filter="url(#modalGlow)"
                        style={{ animation: 'starBlink3 1.5s ease-in-out infinite 1s' }}
                      />
                    </g>
                  </svg>
                </div>
                <div className="text-left">
                  <h2 className="text-lg font-bold">
                    Aura.AI
                  </h2>
                  <p className="text-xs text-gray-600">Your Spent Analyser</p>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                {/* Paytm Loves AI Logo - Balanced Size */}
                <img 
                  src="/paytm-ai-logo.png" 
                  alt="Paytm ❤️ AI" 
                  className="w-auto"
                  style={{ height: '50px' }}
                />
                
                <button
                  onClick={onClose}
                  className="w-8 h-8 hover:bg-gray-300 rounded-full flex items-center justify-center transition-colors"
                >
                  <X className="w-6 h-6 text-gray-800" />
                </button>
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 scrollbar-hide" style={{ overflowX: 'visible' }}>
              <div className="max-w-2xl mx-auto" style={{ position: 'relative', overflow: 'visible' }}>
                {/* Donut Chart - Always visible at top */}
                {!isLoading && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className="mb-6 bg-gray-50 rounded-2xl p-4"
                    style={{ overflow: 'visible', position: 'relative' }}
                  >
                    {/* Month Selector - Top Right */}
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-sm font-semibold text-gray-700">Spending Overview</h3>
                      <div className="flex items-center gap-1 bg-white rounded-lg p-1 shadow-sm border border-gray-200">
                        <button
                          onClick={() => setSelectedMonth('november_2025')}
                          className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                            selectedMonth === 'november_2025'
                              ? 'bg-blue-500 text-white shadow-md'
                              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                          }`}
                        >
                          Nov
                        </button>
                        <button
                          onClick={() => setSelectedMonth('october_2025')}
                          className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                            selectedMonth === 'october_2025'
                              ? 'bg-blue-500 text-white shadow-md'
                              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                          }`}
                        >
                          Oct
                        </button>
                        <button
                          onClick={() => setSelectedMonth('september_2025')}
                          className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                            selectedMonth === 'september_2025'
                              ? 'bg-blue-500 text-white shadow-md'
                              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                          }`}
                        >
                          Sep
                        </button>
                      </div>
                    </div>
                    
                    {chartLoading ? (
                      <div className="flex items-center justify-center py-12">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                        <span className="ml-3 text-gray-600">Loading chart...</span>
                      </div>
                    ) : (
                      <SpendingDonutChart
                        categorySpending={categorySpending}
                        totalSpending={totalSpending}
                        categoryReceived={categoryReceived}
                        totalReceived={totalReceived}
                      />
                    )}
                  </motion.div>
                )}
                
                {messages.map((message) => (
                  <ChatMessage key={message.id} message={message} />
                ))}
                
                {/* Loading indicator */}
                {isLoading && (
                  <div className="flex items-center gap-2 p-3">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                    </div>
                    <span className="text-sm text-gray-500">Thinking...</span>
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

            {/* Quick Questions - Only show when gold chart or spending analysis chart is visible in recent messages */}
            {(() => {
              // Check if any of the last 3 messages has a gold chart or spending analysis chart
              const recentMessages = messages.slice(-3);
              return recentMessages.some(msg => 
                msg.showGoldChart || 
                (msg.visualization && msg.visualization.type === 'multi_tag_trend_chart')
              );
            })() && <QuickQuestions onQuestionClick={handleSendMessage} />}
            
            {/* Input Area */}
            <ChatInput onSendMessage={handleSendMessage} disabled={isLoading} />
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default ChatModal;

