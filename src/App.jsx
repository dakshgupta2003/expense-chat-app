import { useState, useEffect } from 'react';
import { ArrowLeft, MoreVertical } from 'lucide-react';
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
  const [balance, setBalance] = useState(0);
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
      
      // Calculate balance from transactions
      const totalReceived = summary.totalReceived || 0;
      const totalSpent = summary.currentMonthSpending || 0;
      setBalance(Math.round(totalReceived - totalSpent));
      
      setMonthlyStats({
        month: summary.month,
        totalSpent: summary.currentMonthSpending
      });
    } catch (err) {
      console.error('Error loading data:', err);
      setError('Failed to load transactions. Please try again.');
      // Fallback to empty state
      setTransactions([]);
      setBalance(0);
    } finally {
      setLoading(false);
    }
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

        {/* Payment History Title */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="px-4 pt-6 pb-2"
        >
          <h2 className="text-base font-bold text-gray-900">Payment History</h2>
        </motion.div>

        {/* Search Bar */}
        <SearchBar onChatClick={() => setIsChatOpen(true)} />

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
            monthlyStats={monthlyStats}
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
