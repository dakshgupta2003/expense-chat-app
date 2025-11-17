import { motion } from 'framer-motion';
import { CreditCard, Plus, Landmark, Wallet, Building2 } from 'lucide-react';

const bankCards = [
  {
    id: 1,
    name: 'UPI Lite',
    IconComponent: CreditCard,
    subtitle: 'PIN-less & Super fast payments',
    buttonText: 'Activate',
    balance: '₹0',
    showBalance: true,
    bgColor: 'bg-blue-500',
    textColor: 'text-white',
    addMoney: true,
  },
  {
    id: 2,
    name: 'PNB Bank',
    accountNo: 'A/c No - 8127',
    isPrimary: true,
    IconComponent: Landmark,
    buttonText: 'Check Balance',
    addMoney: true,
    bgColor: 'bg-red-900',
    textColor: 'text-white',
  },
  {
    id: 3,
    name: 'ICICI Bank',
    accountNo: 'A/c No - 3854',
    IconComponent: Landmark,
    buttonText: 'Check Balance',
    addMoney: true,
    bgColor: 'bg-red-800',
    textColor: 'text-white',
  },
  {
    id: 4,
    name: 'HDFC Bank',
    accountNo: 'A/c No - 4521',
    IconComponent: Building2,
    buttonText: 'Check Balance',
    addMoney: true,
    bgColor: 'bg-blue-800',
    textColor: 'text-white',
  },
  {
    id: 5,
    name: 'Paytm Wallet',
    IconComponent: Wallet,
    subtitle: 'Digital payments & cashback',
    buttonText: 'Open Wallet',
    balance: '₹1,245',
    showBalance: true,
    bgColor: 'bg-indigo-600',
    textColor: 'text-white',
    addMoney: true,
  },
  {
    id: 6,
    name: 'SBI Bank',
    accountNo: 'A/c No - 7890',
    IconComponent: Landmark,
    buttonText: 'Check Balance',
    addMoney: true,
    bgColor: 'bg-teal-700',
    textColor: 'text-white',
  },
  {
    id: 7,
    name: 'Axis Bank',
    accountNo: 'A/c No - 2341',
    IconComponent: Building2,
    buttonText: 'Check Balance',
    addMoney: true,
    bgColor: 'bg-purple-800',
    textColor: 'text-white',
  },
];

const BankCards = () => {
  return (
    <div className="px-4 pt-3 pb-2 overflow-x-auto scrollbar-hide">
      <div className="flex gap-3 pb-2">
        {bankCards.map((card) => (
          <div
            key={card.id}
            className={`${card.bgColor} ${card.textColor} rounded-2xl p-4 w-[200px] flex-shrink-0 relative`}
          >
            {/* Primary Badge */}
            {card.isPrimary && (
              <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 bg-yellow-400 text-gray-900 px-3 py-0.5 rounded-full text-[10px] font-semibold">
                Primary
              </div>
            )}

            {/* Card Header */}
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <h3 className="text-base font-semibold mb-0.5">{card.name}</h3>
                {card.accountNo && (
                  <p className="text-[11px] opacity-80">{card.accountNo}</p>
                )}
                {card.subtitle && (
                  <p className="text-[10px] opacity-75 mt-1 leading-tight">{card.subtitle}</p>
                )}
              </div>
              {/* Icon - Small and Simple */}
              <div className="bg-white bg-opacity-20 p-1.5 rounded-lg ml-2">
                <card.IconComponent size={20} className="text-white" strokeWidth={2} />
              </div>
            </div>

            {/* Add Money Button */}
            {card.addMoney && (
              <button className="w-full bg-black bg-opacity-15 py-2 rounded-lg mb-2 font-medium text-xs flex items-center justify-center gap-1 text-white">
                <span>Add Money</span>
                <Plus size={14} strokeWidth={2.5} />
              </button>
            )}

            {/* Balance Display */}
            {card.showBalance && (
              <div className="mb-2">
                <p className="text-lg font-bold">{card.balance}</p>
              </div>
            )}

            {/* Action Button */}
            <button className="w-full bg-white text-gray-900 py-2 rounded-lg font-semibold text-xs">
              {card.buttonText}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BankCards;

