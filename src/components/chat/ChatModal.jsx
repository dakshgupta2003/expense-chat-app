import { X, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect, useRef } from 'react';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';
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
  const lastBotMessageRef = useRef(null);
  const messagesContainerRef = useRef(null);

  // Scroll to the start of the new bot message instead of bottom
  const scrollToNewMessage = () => {
    // If there's a last bot message ref, scroll to it
    if (lastBotMessageRef.current) {
      lastBotMessageRef.current.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'start' // Scroll to the start of the message
      });
    }
  };

  // Only scroll when a new bot message is added (not on every message change)
  useEffect(() => {
    const lastMessage = messages[messages.length - 1];
    
    // Only scroll if the last message is from the bot and we're not loading
    if (lastMessage && lastMessage.sender === 'bot' && !isLoading) {
      // Small delay to ensure the DOM has updated and ref is set
      setTimeout(() => {
        scrollToNewMessage();
      }, 150);
    }
  }, [messages.length, isLoading]);

  // Fetch category spending when modal opens or month changes
  useEffect(() => {
    if (isOpen) {
      loadCategorySpending();
    }
  }, [isOpen, selectedMonth]);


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
      
      // 🔍 Detect general chart intents (Gold / Nifty50)
      // Show charts for trend/price queries even if "Paytm Gold" or "Paytm Money" is mentioned
      const queryLower = queryText.toLowerCase();
      const isPaytmSpecific = queryLower.includes('paytm gold') || queryLower.includes('paytm money');
      
      // Check if query is asking for trends/price/charts (should show chart even for Paytm-specific)
      const isTrendPriceQuery = queryLower.includes('trend') || 
                                queryLower.includes('trends') || 
                                queryLower.includes('price') || 
                                queryLower.includes('rate') || 
                                queryLower.includes('chart') ||
                                queryLower.includes('performance') ||
                                queryLower.includes('returns') ||
                                queryLower.includes('benefits') ||
                                queryLower.includes('benefit');
      
      // Check if it's a "how to" query (should NOT show chart, use backend steps)
      const isHowToQuery = queryLower.includes('how to') || 
                          queryLower.includes('how can i') || 
                          queryLower.includes('how do i') ||
                          queryLower.includes('steps to') ||
                          queryLower.includes('way to');
      
      // Only skip charts for Paytm-specific "how to" queries, but show charts for trend/price queries
      const shouldSkipChart = isPaytmSpecific && isHowToQuery && !isTrendPriceQuery;
      
      let isNifty50Intent = false;
      let isGoldIntent = false;
      let chartContextData = null;
      
      if (!shouldSkipChart) {
        // Detect chart intents for gold/stock queries (including Paytm Gold trends/price)
        isNifty50Intent = detectNifty50Intent(queryText);
        isGoldIntent = !isNifty50Intent && detectGoldIntent(queryText);
        
        if (isNifty50Intent) {
          console.log('📈 Nifty 50 intent detected!');
          chartContextData = getNifty50ContextMessage(queryText);
        } else if (isGoldIntent) {
          console.log('🪙 Gold intent detected!');
          chartContextData = getGoldContextMessage(queryText);
        }
      } else {
        console.log('🚫 Paytm-specific "how to" query detected - no charts, backend text only');
      }

      // Call backend API (Python FastAPI + Azure OpenAI) with enhanced query
      const response = await sendChatQuery(queryText, userId);
      
      // 📊 LOG AI RESPONSE BEFORE CHART PREPARATION
      console.log('═══════════════════════════════════════════════════════════');
      console.log('🤖 AI RESPONSE TEXT (before chart processing):');
      console.log('═══════════════════════════════════════════════════════════');
      console.log(response.text || response);
      console.log('═══════════════════════════════════════════════════════════');
      console.log('📊 Visualization data:', response.visualization);
      console.log('═══════════════════════════════════════════════════════════');
      
      // Determine message text based on intent
      let responseText;
      if (chartContextData) {
        // Use frontend chart message for Gold/Nifty50 (general queries only)
        responseText = chartContextData.message;
      } else {
        // Use backend response for other queries (including Paytm-specific)
        responseText = response.text || response;
        if (response.is_quick_response) {
          responseText = `**Answer**\n\n**Q: ${displayText}**\n\n${responseText}`;
        }
      }
      
      const botMessage = {
        id: Date.now() + 1,
        sender: 'bot',
        text: responseText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        visualization: response.visualization || null,
        followup_questions: response.followup_questions || [],
        // Add chart flags only for general queries (not Paytm-specific)
        ...(isNifty50Intent && chartContextData && { showNifty50Chart: chartContextData.showChart, showSteps: chartContextData.showSteps }),
        // For gold intent, always show chart unless it's explicitly a "how to" query
        ...(isGoldIntent && chartContextData && { 
          showGoldChart: chartContextData.showChart !== false, // Default to true if not explicitly false
          showSteps: chartContextData.showSteps 
        })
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
            <div className="bg-blue-100 text-gray-800 px-6 py-3 rounded-t-3xl flex items-center justify-between shadow-lg">
              <div className="flex items-center gap-1">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm flex-shrink-0">
                  <svg 
                    width="36" 
                    height="36" 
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
                      fontSize="15" 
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
                  <p className="text-xs text-gray-600">Your Spends Analyser</p>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                {/* Paytm Loves AI Logo - Same size as Aura.AI */}
                <img 
                  src="/paytm-ai-logo.png" 
                  alt="Paytm ❤️ AI" 
                  className="w-auto"
                  style={{ height: '64px' }}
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
            <div 
              ref={messagesContainerRef}
              className="flex-1 overflow-y-auto p-4 scrollbar-hide" 
              style={{ overflowX: 'visible' }}
            >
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
                
                {messages.map((message, index) => {
                  // Check if this is the last message and it's from the bot
                  const isLastBotMessage = message.sender === 'bot' && index === messages.length - 1;
                  
                  return (
                    <div 
                      key={message.id}
                      ref={isLastBotMessage ? lastBotMessageRef : null}
                    >
                      <ChatMessage 
                        message={message}
                        onFollowUpClick={handleSendMessage}
                      />
                    </div>
                  );
                })}
                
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

