import { formatCurrency } from '../../utils/formatters';

const TransactionList = ({ transactions, category }) => {
  if (!transactions || transactions.length === 0) {
    return (
      <div className="text-sm text-gray-500 p-4 text-center">
        No transactions found for {category}
      </div>
    );
  }

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-IN', { 
      day: 'numeric', 
      month: 'short', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="w-full py-2">
      <div className="mb-3">
        <h3 className="text-sm font-semibold text-gray-700">
          {category} Transactions ({transactions.length})
        </h3>
      </div>
      <div className="max-h-96 overflow-y-auto space-y-2">
        {transactions.map((txn, index) => (
          <div
            key={txn.txnId || index}
            className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors"
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0"></div>
                <p className="text-sm font-medium text-gray-900 truncate">
                  {txn.merchant || 'Unknown Merchant'}
                </p>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {formatDate(txn.date)}
              </p>
            </div>
            <div className="ml-4 flex-shrink-0">
              <p className="text-sm font-semibold text-gray-900">
                {formatCurrency(txn.amount)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TransactionList;

