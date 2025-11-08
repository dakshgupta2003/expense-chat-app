import { ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import TransactionItem from './TransactionItem';
import { formatCurrency } from '../../utils/formatters';

const TransactionList = ({ transactions, monthlyStats }) => {
  // Sort transactions by date - newest first
  const sortedTransactions = [...transactions].sort((a, b) => {
    return new Date(b.date) - new Date(a.date);
  });

  return (
    <div className="bg-white">
      {/* Monthly Header */}
      <motion.div 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4, delay: 0.3 }}
        className="flex items-center justify-between px-4 py-4 border-b border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer"
      >
        <h2 className="text-xl font-bold text-gray-900">
          {monthlyStats.month}
        </h2>
        <motion.div 
          whileHover={{ x: 5 }}
          className="flex items-center gap-2 text-gray-600"
        >
          <div className="text-right">
            <p className="text-xs text-gray-500">Total Spent</p>
            <p className="text-lg font-bold text-gray-900">
              {formatCurrency(monthlyStats.totalSpent)}
            </p>
          </div>
          <ChevronRight className="w-5 h-5" />
        </motion.div>
      </motion.div>

      {/* Transaction Items */}
      <div className="divide-y divide-gray-100">
        {sortedTransactions.map((transaction, index) => (
          <TransactionItem key={transaction.id} transaction={transaction} index={index} />
        ))}
      </div>
    </div>
  );
};

export default TransactionList;

