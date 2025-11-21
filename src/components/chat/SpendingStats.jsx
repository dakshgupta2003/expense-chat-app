import { Wallet, TrendingUp, Calendar, Receipt } from 'lucide-react';
import { formatCurrency } from '../../utils/chatDataParser';

const SpendingStats = ({ summary, categories }) => {
  if (!summary) return null;

  const topCategory = categories && categories.length > 0 
    ? categories.reduce((max, cat) => cat.amount > max.amount ? cat : max, categories[0])
    : null;

  // Format period display - if start and end are the same, show once; otherwise show range
  const getPeriodDisplay = () => {
    if (!summary.dateRange) return '-';
    
    const { start, end } = summary.dateRange;
    
    // If start and end are identical, just show once
    if (start === end) {
      return start;
    }
    
    // Otherwise show range (take first word from each)
    const startMonth = start.split(' ')[0];
    const endMonth = end.split(' ')[0];
    return `${startMonth} - ${endMonth}`;
  };

  const stats = [
    {
      icon: Wallet,
      label: 'Total Spent',
      value: formatCurrency(summary.totalAmount),
      color: 'bg-blue-50 text-blue-600',
    },
    {
      icon: Receipt,
      label: 'Transactions',
      value: summary.transactionCount || '-',
      color: 'bg-green-50 text-green-600',
    },
    {
      icon: TrendingUp,
      label: 'Top Category',
      value: topCategory ? topCategory.name.split(' ')[0] : '-',
      color: 'bg-purple-50 text-purple-600',
    },
    {
      icon: Calendar,
      label: 'Period',
      value: getPeriodDisplay(),
      color: 'bg-orange-50 text-orange-600',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3">
      {stats.map((stat, index) => (
        <div
          key={index}
          className="bg-white rounded-xl p-3.5 border border-gray-200 shadow-sm"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <p className="text-[10px] text-gray-500 font-medium mb-1.5">{stat.label}</p>
              <p className="text-sm font-bold text-gray-900 truncate">{stat.value}</p>
            </div>
            <div className={`${stat.color} p-2 rounded-lg flex-shrink-0`}>
              <stat.icon size={16} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default SpendingStats;

