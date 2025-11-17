import { useState } from 'react';
import { ArrowLeft, MoreVertical } from 'lucide-react';
import BankCards from './components/home/BankCards';
import RecommendedSection from './components/home/RecommendedSection';
import ChatSection from './components/home/ChatSection';
import SearchBar from './components/transactions/SearchBar';
import TransactionList from './components/transactions/TransactionList';
import ChatModal from './components/chat/ChatModal';
import { mockTransactions, monthlyStats } from './data/mockTransactions';

function App() {
  const [isChatOpen, setIsChatOpen] = useState(false);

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
              <span className="text-sm font-semibold text-gray-900">2,166</span>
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

        {/* Talk to Your Spends Section */}
        <ChatSection onClick={() => setIsChatOpen(true)} />

        {/* Payment History Title */}
        <div className="px-4 pt-3 pb-2">
          <h2 className="text-base font-bold text-gray-900">Payment History</h2>
        </div>

        {/* Search Bar */}
        <SearchBar />

        {/* Transaction List */}
        <TransactionList 
          transactions={mockTransactions} 
          monthlyStats={monthlyStats}
        />

        {/* Chat Modal */}
        <ChatModal isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
      </div>
    </div>
  );
}

export default App;
