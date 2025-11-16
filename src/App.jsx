import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Header from './components/layout/Header';
import SearchBar from './components/transactions/SearchBar';
import TransactionList from './components/transactions/TransactionList';
import ChatButton from './components/chat/ChatButton';
import ChatModal from './components/chat/ChatModal';
import { fetchTransactions, fetchSpendingSummary, calculateBalance } from './services/api';

function App() {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [balance, setBalance] = useState(0);
  const [monthlyStats, setMonthlyStats] = useState({
    month: new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }),
    totalSpent: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const userId = '14869243'; // Default user ID

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch transactions and summary in parallel
      const [txns, summary] = await Promise.all([
        fetchTransactions(userId, 50, 0),
        fetchSpendingSummary(userId)
      ]);
      
      setTransactions(txns);
      setBalance(calculateBalance(txns));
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
      {/* Main App Container with Borders */}
      <div className="w-full max-w-2xl border-x-2 border-gray-300 shadow-2xl bg-white relative">
        {/* Header */}
        <Header balance={balance} />

        {/* Payment History Title */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-white px-4 pt-6 pb-2"
        >
          <h2 className="text-2xl font-bold text-gray-900">
            Payment History
          </h2>
        </motion.div>

        {/* Search Bar */}
        <SearchBar />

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

        {/* Chat Button */}
        <ChatButton onClick={() => setIsChatOpen(true)} />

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
