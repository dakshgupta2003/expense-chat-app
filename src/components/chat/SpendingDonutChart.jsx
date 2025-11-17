import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { formatCurrency } from '../../utils/formatters';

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

const SpendingDonutChart = ({ categorySpending, totalSpending }) => {
  // Convert category spending object to array format for chart
  const chartData = Object.entries(categorySpending)
    .map(([name, value]) => ({
      name,
      value: parseFloat(value.toFixed(2))
    }))
    .sort((a, b) => b.value - a.value) // Sort by value descending
    .slice(0, 8); // Show top 8 categories

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div 
          style={{
            backgroundColor: 'rgba(17, 24, 39, 0.98)', // Dense dark gray background
            border: '2px solid rgba(55, 65, 81, 0.9)',
            borderRadius: '12px',
            padding: '16px',
            minWidth: '160px',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 10px 10px -5px rgba(0, 0, 0, 0.2)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)'
          }}
        >
          <p className="font-bold text-white text-base mb-2">{payload[0].name}</p>
          <p className="text-blue-400 font-semibold text-lg mb-1">
            {formatCurrency(payload[0].value)}
          </p>
          <p className="text-xs text-gray-300">
            {((payload[0].value / totalSpending) * 100).toFixed(1)}% of total
          </p>
        </div>
      );
    }
    return null;
  };

  // Removed renderCustomLabel to prevent overlapping labels

  return (
    <div className="w-full flex flex-col items-center py-4">
      <div className="relative w-full max-w-sm" style={{ overflow: 'visible' }}>
        <ResponsiveContainer width="100%" height={280} style={{ overflow: 'visible' }}>
          <PieChart style={{ overflow: 'visible' }}>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              labelLine={false}
              outerRadius={100}
              innerRadius={70}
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
              wrapperStyle={{ 
                zIndex: 9999,
                pointerEvents: 'none',
                outline: 'none'
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        
        {/* Center text showing total spending */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ zIndex: 1 }}>
          <div className="text-center">
            <p className="text-xs text-gray-500 font-medium mb-1">Total Spends</p>
            <p className="text-2xl font-bold text-gray-900">
              {formatCurrency(totalSpending)}
            </p>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="w-full max-w-sm mt-4">
        <div className="grid grid-cols-2 gap-2 text-xs">
          {chartData.map((entry, index) => (
            <div key={entry.name} className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: COLORS[index % COLORS.length] }}
              />
              <span className="text-gray-700 truncate">{entry.name}</span>
              <span className="text-gray-500 ml-auto">
                {formatCurrency(entry.value)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SpendingDonutChart;

