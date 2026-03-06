import { useState, useEffect } from 'react';
import { ArrowLeft, MoreVertical, MessageCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import BankCards from './components/home/BankCards';
import RecommendedSection from './components/home/RecommendedSection';
import SearchBar from './components/transactions/SearchBar';
import TransactionList from './components/transactions/TransactionList';
import ChatModal from './components/chat/ChatModal';
import { fetchProdTransactions, fetchProdSpendingSummary } from './services/api';

function App() {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [balance, setBalance] = useState(2169);
  const [monthlyStats, setMonthlyStats] = useState({
    month: 'November 2025',
    totalSpent: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const userId = '1417094886'; // Real production user ID

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch REAL production transactions and summary from November 2025
      const [txns, summary] = await Promise.all([
        fetchProdTransactions(userId, 500, 0),
        fetchProdSpendingSummary(userId)
      ]);
      
      setTransactions(txns);
      
      // Hardcoded balance (positive value)
      setBalance(2169);
      
      setMonthlyStats({
        month: summary.month,
        totalSpent: summary.currentMonthSpending
      });
    } catch (err) {
      console.error('Error loading data:', err);
      setError('Failed to load transactions. Please try again.');
      // Fallback to empty state
      setTransactions([]);
      setBalance(2169);
    } finally {
      setLoading(false);
    }
  };

  // Handle month change when scrolling through transactions
  const handleMonthChange = (monthData) => {
    console.log('App.jsx: Month changed to:', monthData.month, monthData.totalSpent);
    setMonthlyStats({
      month: monthData.month,
      totalSpent: monthData.totalSpent
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 flex justify-center">
      {/* Main App Container */}
      <div className="w-full max-w-2xl bg-white relative">
        {/* Header */}
        <div className="bg-blue-100 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button className="p-1">
              <ArrowLeft size={24} className="text-gray-900" />
            </button>
            <h1 className="text-lg font-bold text-gray-900">Balance & History</h1>
          </div>
          <div className="flex items-center gap-2">
            <div className="bg-white px-3 py-1.5 rounded-full flex items-center gap-1.5">
              <span className="text-yellow-500 text-sm">●</span>
              <span className="text-sm font-semibold text-gray-900">
                {balance.toLocaleString('en-IN')}
              </span>
            </div>
            <button className="p-1">
              <MoreVertical size={24} className="text-gray-900" />
            </button>
          </div>
        </div>

        {/* Your Accounts Header */}
        <div className="px-4 pt-3 pb-2">
          <h2 className="text-base font-bold text-gray-900">Your Accounts</h2>
        </div>

        {/* Bank Cards Section */}
        <BankCards />

        {/* Recommended Section */}
        <RecommendedSection />

        {/* Sticky Payment History Section */}
        <div className="sticky top-0 z-20 bg-white shadow-sm">
          {/* Payment History Title with Chatbot */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="px-4 pt-6 pb-2 flex items-center justify-between"
          >
            <h2 className="text-base font-bold text-gray-900">Payment History</h2>
            
            {/* Spent Analyser Chatbot - Branded */}
            <button 
              onClick={() => setIsChatOpen(true)}
              className="group flex items-center gap-1.5 px-2.5 py-2 bg-blue-100 hover:bg-blue-100 active:bg-blue-150 rounded-xl transition-all duration-200 shadow-sm hover:shadow-md active:scale-[0.98] relative overflow-hidden border border-blue-100/50"
              aria-label="Chat with Spent Analyser"
              title="Chat with Spent Analyser - Your AI Financial Assistant"
            >
              {/* Subtle hover effect */}
              <span className="absolute inset-0 bg-gradient-to-r from-blue-100/0 via-blue-100/10 to-blue-100/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
              
              {/* AI Logo with gradient - No border, blinking stars */}
              <svg 
                width="20" 
                height="20" 
                viewBox="0 0 24 24" 
                fill="none" 
                xmlns="http://www.w3.org/2000/svg"
                className="relative z-10 flex-shrink-0 drop-shadow-sm"
              >
                <defs>
                  <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#22d3ee" />
                    <stop offset="40%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#8b5cf6" />
                  </linearGradient>
                  <filter id="glow">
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
                  fontSize="11" 
                  fontWeight="800" 
                  fill="url(#logoGradient)" 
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
                    fill="url(#logoGradient)"
                    filter="url(#glow)"
                    style={{ animation: 'starBlink1 1.5s ease-in-out infinite' }}
                  />
                </g>
                <g transform="translate(18, 3.5)">
                  <path 
                    d="M2 2 L2.25 1.25 L2.5 2 L3.25 2.25 L2.5 2.5 L2.25 3.25 L2 2.5 L1.25 2.25 Z" 
                    fill="url(#logoGradient)"
                    filter="url(#glow)"
                    style={{ animation: 'starBlink2 1.5s ease-in-out infinite 0.5s' }}
                  />
                </g>
                <g transform="translate(19.5, 0.5)">
                  <path 
                    d="M1.5 1.5 L1.75 1 L2 1.5 L2.5 1.75 L2 2 L1.75 2.5 L1.5 2 L1 1.75 Z" 
                    fill="url(#logoGradient)"
                    filter="url(#glow)"
                    style={{ animation: 'starBlink3 1.5s ease-in-out infinite 1s' }}
                  />
                </g>
              </svg>
              
              <span className="text-gray-800 font-semibold text-xs relative z-10 whitespace-nowrap tracking-tight">Spent Analyser</span>
            </button>
          </motion.div>

          {/* Search Bar */}
          <SearchBar />

          {/* Monthly Stats - No gap */}
          {!loading && !error && (
            <div className="border-t border-gray-100 flex items-center justify-between px-4 py-3 cursor-pointer">
              <h2 className="text-base font-bold text-gray-900">
                {monthlyStats.month}
              </h2>
              <div className="flex items-center gap-2 text-gray-600">
                <div className="text-right">
                  <p className="text-[10px] text-gray-500">Total Spent</p>
                  <p className="text-sm font-bold text-gray-900">
                    ₹{monthlyStats.totalSpent.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                </div>
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="9 18 15 12 9 6"></polyline>
                </svg>
              </div>
            </div>
          )}
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            <span className="ml-3 text-gray-600">Loading transactions...</span>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="px-4 py-8 text-center">
            <p className="text-red-600 mb-4">{error}</p>
            <button
              onClick={loadData}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              Retry
            </button>
          </div>
        )}

        {/* Transaction List */}
        {!loading && !error && (
          <TransactionList 
            transactions={transactions}
            onMonthChange={handleMonthChange}
          />
        )}

        {/* Chat Modal */}
        <ChatModal 
          isOpen={isChatOpen} 
          onClose={() => setIsChatOpen(false)}
          userId={userId}
        />
      </div>
    </div>
  );
}

export default App;
