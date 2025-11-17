import { 
  Store, 
  Car, 
  User, 
  UtensilsCrossed, 
  Bus, 
  Smartphone,
  ShoppingBag 
} from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/formatters';

const iconMap = {
  store: Store,
  car: Car,
  user: User,
  utensils: UtensilsCrossed,
  bus: Bus,
  smartphone: Smartphone,
  default: ShoppingBag
};

const TransactionItem = ({ transaction }) => {
  const IconComponent = iconMap[transaction.icon] || iconMap.default;

  return (
    <div className="flex items-center gap-3 p-3 cursor-pointer">
      {/* Icon */}
      <div className={`w-11 h-11 rounded-full ${transaction.categoryColor.split(' ')[0]} flex items-center justify-center flex-shrink-0`}>
        <IconComponent className={`w-5 h-5 ${transaction.categoryColor.split(' ')[1]}`} />
      </div>

      {/* Transaction Details */}
      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-gray-900 text-sm truncate">
          {transaction.merchant}
        </h3>
        <p className="text-xs text-gray-500 mt-0.5">
          {formatDate(transaction.date)}
        </p>
        <div className="mt-1.5">
          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium ${transaction.categoryColor}`}>
            {transaction.category}
          </span>
        </div>
      </div>

      {/* Amount and Source */}
      <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
        <span className={`text-sm font-bold ${transaction.type === 'credit' ? 'text-green-600' : 'text-gray-900'}`}>
          {transaction.type === 'credit' ? '+ ' : '- '}{formatCurrency(transaction.amount)}
        </span>
        <div className="flex items-center gap-1">
          <span className="text-[10px] text-gray-500">
            {transaction.type === 'credit' ? 'In' : 'From'}
          </span>
          {transaction.bank?.logo ? (
            // Bank logo image
            <img 
              src={transaction.bank.logo} 
              alt={transaction.bank.name}
              className="w-5 h-5 rounded-md object-contain border border-gray-200"
            />
          ) : (
            // Bank initials fallback
            <div className={`w-5 h-5 ${transaction.bank?.color || 'bg-red-500'} rounded-full flex items-center justify-center`}>
              <span className="text-white text-[7px] font-bold">
                {transaction.bank?.name?.substring(0, 3) || '•'}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TransactionItem;

