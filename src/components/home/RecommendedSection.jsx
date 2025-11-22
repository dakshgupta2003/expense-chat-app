const recommendations = [
  {
    id: 1,
    title: 'Save in Gold',
    subtitle: 'Upto 3% Off',
    emoji: '🏆',
    bgColor: 'bg-yellow-50',
  },
  {
    id: 2,
    title: 'Pay ₹0* Brokerage',
    subtitle: 'With Paytm Money',
    emoji: '🔺',
    bgColor: 'bg-blue-50',
  },
  {
    id: 3,
    title: 'Fixed Deposit',
    subtitle: 'Earn up to 9% p.a.',
    emoji: '💰',
    bgColor: 'bg-green-50',
  },
  {
    id: 4,
    title: 'Mutual Funds',
    subtitle: 'Start SIP with ₹100',
    emoji: '↗️',
    bgColor: 'bg-purple-50',
  },
  {
    id: 5,
    title: 'Credit Score',
    subtitle: 'Check for Free',
    emoji: '⭐',
    bgColor: 'bg-pink-50',
  },
  {
    id: 6,
    title: 'Insurance Plans',
    subtitle: 'Protect your family',
    emoji: '🛡️',
    bgColor: 'bg-orange-50',
  },
];

const RecommendedSection = () => {
  return (
    <div className="px-4 py-3">
      <h2 className="text-base font-bold text-gray-900 mb-2.5">Recommended</h2>
      
      <div className="flex gap-2.5 overflow-x-auto scrollbar-hide pb-2">
        {recommendations.map((item) => (
          <div
            key={item.id}
            className={`${item.bgColor} rounded-xl p-3 min-w-[200px] flex items-center gap-3 cursor-pointer flex-shrink-0`}
          >
            {/* Icon */}
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-lg flex-shrink-0">
              {item.emoji}
            </div>

            {/* Content */}
            <div>
              <h3 className="text-sm font-semibold text-gray-900">{item.title}</h3>
              <p className="text-xs text-gray-600 mt-0.5">{item.subtitle}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecommendedSection;

