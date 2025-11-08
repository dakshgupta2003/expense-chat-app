import { 
  Store, 
  Car, 
  User, 
  UtensilsCrossed, 
  Bus, 
  Smartphone,
  ShoppingBag 
} from 'lucide-react';
import { motion } from 'framer-motion';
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

const TransactionItem = ({ transaction, index }) => {
  const IconComponent = iconMap[transaction.icon] || iconMap.default;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-all cursor-pointer hover:shadow-sm active:scale-[0.99]"
    >
      {/* Icon */}
      <motion.div 
        whileHover={{ scale: 1.1, rotate: 5 }}
        className={`w-12 h-12 rounded-full ${transaction.categoryColor.split(' ')[0]} flex items-center justify-center flex-shrink-0`}
      >
        <IconComponent className={`w-6 h-6 ${transaction.categoryColor.split(' ')[1]}`} />
      </motion.div>

      {/* Transaction Details */}
      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-gray-900 truncate">
          {transaction.merchant}
        </h3>
        <p className="text-sm text-gray-500 mt-0.5">
          {formatDate(transaction.date)}
        </p>
        <div className="mt-2">
          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${transaction.categoryColor}`}>
            {transaction.category}
          </span>
        </div>
      </div>

      {/* Amount and Source */}
      <div className="flex flex-col items-end gap-2 flex-shrink-0">
        <span className={`text-lg font-bold ${transaction.type === 'credit' ? 'text-green-600' : 'text-gray-900'}`}>
          {transaction.type === 'credit' ? '+ ' : '- '}{formatCurrency(transaction.amount)}
        </span>
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-gray-500">
            {transaction.type === 'credit' ? 'In' : 'From'}
          </span>
          {transaction.bank?.logo ? (
            // Bank logo image
            <img 
              src={transaction.bank.logo} 
              alt={transaction.bank.name}
              className="w-6 h-6 rounded-md object-contain border border-gray-200"
            />
          ) : (
            // Bank initials fallback
            <div className={`w-6 h-6 ${transaction.bank?.color || 'bg-red-500'} rounded-full flex items-center justify-center`}>
              <span className="text-white text-[8px] font-bold">
                {transaction.bank?.name?.substring(0, 3) || '•'}
              </span>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default TransactionItem;

