import { useState } from 'react';
import { motion } from 'framer-motion';
import Header from './components/layout/Header';
import SearchBar from './components/transactions/SearchBar';
import TransactionList from './components/transactions/TransactionList';
import ChatButton from './components/chat/ChatButton';
import ChatModal from './components/chat/ChatModal';
import { mockTransactions, userBalance, monthlyStats } from './data/mockTransactions';

function App() {
  const [isChatOpen, setIsChatOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50 flex justify-center">
      {/* Main App Container with Borders */}
      <div className="w-full max-w-2xl border-x-2 border-gray-300 shadow-2xl bg-white relative">
        {/* Header */}
        <Header balance={userBalance} />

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

        {/* Transaction List */}
        <TransactionList 
          transactions={mockTransactions} 
          monthlyStats={monthlyStats}
        />

        {/* Chat Button */}
        <ChatButton onClick={() => setIsChatOpen(true)} />

        {/* Chat Modal */}
        <ChatModal isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
      </div>
    </div>
  );
}

export default App;
