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
                ₹{balance.toLocaleString('en-IN')}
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
            
            {/* Aura.AI Chatbot - Branded */}
            <button 
              onClick={() => setIsChatOpen(true)}
              className="group flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 rounded-full transition-all shadow-lg hover:shadow-xl relative overflow-hidden"
              aria-label="Chat with Aura.AI"
              title="Chat with Aura.AI - Your AI Financial Assistant"
            >
              {/* Pulsing animation overlay */}
              <span className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity"></span>
              
              {/* Animated pulse ring */}
              <span className="absolute inset-0 rounded-full animate-ping opacity-20 bg-purple-400"></span>
              
              <MessageCircle className="w-4 h-4 text-white relative z-10" />
              <span className="text-white font-semibold text-sm relative z-10">Aura.AI</span>
              
              {/* AI Badge */}
              <span className="bg-white/20 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full relative z-10">AI</span>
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
