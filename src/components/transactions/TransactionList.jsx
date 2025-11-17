import { ChevronRight } from 'lucide-react';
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
      <div className="flex items-center justify-between px-4 py-3 cursor-pointer">
        <h2 className="text-base font-bold text-gray-900">
          {monthlyStats.month}
        </h2>
        <div className="flex items-center gap-2 text-gray-600">
          <div className="text-right">
            <p className="text-[10px] text-gray-500">Total Spent</p>
            <p className="text-sm font-bold text-gray-900">
              {formatCurrency(monthlyStats.totalSpent)}
            </p>
          </div>
          <ChevronRight className="w-4 h-4" />
        </div>
      </div>

      {/* Transaction Items */}
      <div className="divide-y divide-gray-100">
        {sortedTransactions.map((transaction) => (
          <TransactionItem key={transaction.id} transaction={transaction} />
        ))}
      </div>
    </div>
  );
};

export default TransactionList;

