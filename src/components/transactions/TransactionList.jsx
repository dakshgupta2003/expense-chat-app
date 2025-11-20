import TransactionItem from './TransactionItem';

const TransactionList = ({ transactions }) => {
  // Sort transactions by date - newest first
  const sortedTransactions = [...transactions].sort((a, b) => {
    return new Date(b.date) - new Date(a.date);
  });

  return (
    <div className="bg-white">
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

