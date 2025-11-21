import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { formatCurrency } from '../../utils/formatters';
import { useState } from 'react';
import { ArrowDownCircle, ArrowUpCircle } from 'lucide-react';

const COLORS = [
  '#3b82f6', // blue
  '#8b5cf6', // purple
  '#ec4899', // pink
  '#f59e0b', // amber
  '#10b981', // emerald
  '#06b6d4', // cyan
  '#f97316', // orange
  '#ef4444', // red
  '#6366f1', // indigo
  '#14b8a6', // teal
];

/**
 * Format large numbers in Indian currency format (Lakhs/Crores)
 * with compact notation for better display in charts
 */
const formatCompactCurrency = (amount) => {
  const absAmount = Math.abs(amount);
  
  if (absAmount >= 10000000) { // 1 Crore or more
    return `₹${(amount / 10000000).toFixed(1)} Cr`;
  } else if (absAmount >= 100000) { // 1 Lakh or more
    return `₹${(amount / 100000).toFixed(1)} L`;
  } else if (absAmount >= 1000) { // 1 Thousand or more
    return `₹${(amount / 1000).toFixed(1)}K`;
  } else {
    return formatCurrency(amount);
  }
};

/**
 * Get dynamic font size based on text length to prevent overlap
 */
const getDynamicFontSize = (formattedText) => {
  const length = formattedText.length;
  
  if (length <= 8) return 'text-2xl';      // ₹19,765
  if (length <= 10) return 'text-xl';      // ₹1,99,765
  if (length <= 12) return 'text-lg';      // ₹19,99,765
  if (length <= 14) return 'text-base';    // ₹1,99,99,765
  if (length <= 16) return 'text-sm';      // ₹19,99,99,765
  return 'text-xs'; // Very large numbers ₹99,99,99,999+
};

const SpendingDonutChart = ({ categorySpending, totalSpending, categoryReceived, totalReceived }) => {
  const [viewMode, setViewMode] = useState('spent'); // 'spent' or 'received'
  const [showAllTags, setShowAllTags] = useState(false); // Track if all tags should be shown
  
  // Determine which data to display based on viewMode
  const categoryData = viewMode === 'spent' ? categorySpending : categoryReceived;
  const totalAmount = viewMode === 'spent' ? totalSpending : totalReceived;
  
  // Convert category object to array format for chart
  const chartData = Object.entries(categoryData)
    .map(([name, value]) => ({
      name,
      value: parseFloat(value.toFixed(2))
    }))
    .sort((a, b) => b.value - a.value); // Sort by value descending - show all categories

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div 
          style={{
            backgroundColor: 'rgba(17, 24, 39, 0.95)',
            border: '1.5px solid rgba(55, 65, 81, 0.8)',
            borderRadius: '8px',
            padding: '8px 12px',
            minWidth: '110px',
            maxWidth: '160px',
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.3), 0 4px 6px -2px rgba(0, 0, 0, 0.2)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)'
          }}
        >
          <p className="font-semibold text-white text-xs mb-1 truncate">{payload[0].name}</p>
          <p className="text-blue-400 font-bold text-sm mb-0.5">
            {formatCurrency(payload[0].value)}
          </p>
          <p className="text-[10px] text-gray-400">
            {((payload[0].value / totalAmount) * 100).toFixed(1)}% of total
          </p>
        </div>
      );
    }
    return null;
  };

  // Removed renderCustomLabel to prevent overlapping labels

  return (
    <div className="w-full flex flex-col items-center py-1">
      {/* Toggle Button */}
      <div className="flex items-center gap-2 mb-1 bg-gray-100 rounded-full p-1">
        <button
          onClick={() => {
            setViewMode('spent');
            setShowAllTags(false); // Reset when switching modes
          }}
          className={`flex items-center gap-2 px-4 py-2 rounded-full font-medium text-sm transition-all ${
            viewMode === 'spent'
              ? 'bg-red-500 text-white shadow-md'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <ArrowUpCircle size={18} />
          Spent
        </button>
        <button
          onClick={() => {
            setViewMode('received');
            setShowAllTags(false); // Reset when switching modes
          }}
          className={`flex items-center gap-2 px-4 py-2 rounded-full font-medium text-sm transition-all ${
            viewMode === 'received'
              ? 'bg-green-500 text-white shadow-md'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <ArrowDownCircle size={18} />
          Received
        </button>
      </div>
      
      <div className="relative w-full max-w-sm" style={{ overflow: 'visible', padding: '0 20px' }}>
        <ResponsiveContainer width="100%" height={260} style={{ overflow: 'visible' }}>
          <PieChart style={{ overflow: 'visible' }} margin={{ top: 0, right: 20, bottom: 0, left: 20 }}>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              labelLine={false}
              outerRadius={90}
              innerRadius={65}
              fill="#8884d8"
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip 
              content={<CustomTooltip />}
              cursor={{ fill: 'transparent', stroke: 'transparent' }}
              allowEscapeViewBox={{ x: true, y: true }}
              offset={20}
              wrapperStyle={{ 
                zIndex: 9999,
                pointerEvents: 'none',
                outline: 'none'
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        
        {/* Center text showing total spending/received */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ zIndex: 1 }}>
          <div className="text-center max-w-[130px] px-2">
            <p className="text-xs text-gray-500 font-medium mb-1">
              {viewMode === 'spent' ? 'Total Spends' : 'Total Received'}
            </p>
            <p className={`${getDynamicFontSize(formatCurrency(totalAmount))} font-bold ${viewMode === 'spent' ? 'text-red-600' : 'text-green-600'} break-words leading-tight`}>
              {formatCurrency(totalAmount)}
            </p>
          </div>
        </div>
      </div>

      {/* Legend - Compact 2-Column Design */}
      <div className="w-full max-w-2xl mt-0 px-2">
        <div className="grid grid-cols-2 gap-3">
          {(showAllTags ? chartData : chartData.slice(0, 4)).map((entry) => {
            // Find the original index in chartData to maintain correct color
            const originalIndex = chartData.findIndex(item => item.name === entry.name);
            const percentage = ((entry.value / totalAmount) * 100).toFixed(1);
            return (
              <div 
                key={entry.name} 
                className="group bg-gradient-to-br from-white to-gray-50 rounded-lg p-2.5 shadow-sm hover:shadow-md transition-all duration-200 border border-gray-100 hover:border-blue-200"
              >
                {/* Top: Color indicator and name */}
                <div className="flex items-center gap-2 mb-2">
                  <div
                    className="w-3 h-3 rounded-md flex-shrink-0 shadow-sm group-hover:scale-110 transition-transform duration-200"
                    style={{ backgroundColor: COLORS[originalIndex % COLORS.length] }}
                  />
                  <span className="text-xs font-semibold text-gray-800 truncate flex-1">
                    {entry.name}
                  </span>
                </div>
                
                {/* Middle: Amount and percentage */}
                <div className="flex items-baseline justify-between mb-1.5">
                  <span className="text-sm font-bold text-gray-900">
                    {formatCurrency(entry.value)}
                  </span>
                  <span className="text-xs font-semibold text-blue-600">
                    {percentage}%
                  </span>
                </div>
                
                {/* Bottom: Mini progress bar */}
                <div className="w-full h-1 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500 ease-out"
                    style={{
                      backgroundColor: COLORS[originalIndex % COLORS.length],
                      width: `${percentage}%`
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
        
        {/* Show More Button - Only show if there are more than 4 tags */}
        {chartData.length > 4 && !showAllTags && (
          <div className="mt-3 flex justify-center">
            <button
              onClick={() => setShowAllTags(true)}
              className="px-4 py-1.5 bg-blue-500 hover:bg-blue-600 text-white text-xs font-medium rounded-md shadow-sm hover:shadow transition-all duration-200 flex items-center gap-1.5"
            >
              Show More ({chartData.length - 4} more)
            </button>
          </div>
        )}
        
        {/* Show Less Button - Only show when all tags are displayed */}
        {showAllTags && chartData.length > 4 && (
          <div className="mt-3 flex justify-center">
            <button
              onClick={() => setShowAllTags(false)}
              className="px-4 py-1.5 bg-gray-500 hover:bg-gray-600 text-white text-xs font-medium rounded-md shadow-sm hover:shadow transition-all duration-200 flex items-center gap-1.5"
            >
              Show Less
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SpendingDonutChart;