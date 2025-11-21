import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const TagSpendingChart = ({ data }) => {
  if (!data || !data.months || data.months.length === 0) {
    return (
      <div className="w-full py-4 text-center text-gray-500">
        No chart data available
      </div>
    );
  }

  // Prepare chart data combining months with spent and received values
  const chartData = data.months.map((month, index) => ({
    month: month,
    spent: data.spent[index],
    received: data.received[index],
    net: data.spent[index] - data.received[index]
  }));

  // Calculate trend
  const firstSpent = data.spent[0];
  const lastSpent = data.spent[data.spent.length - 1];
  const trend = lastSpent > firstSpent ? 'increasing' : lastSpent < firstSpent ? 'decreasing' : 'stable';
  const trendIcon = trend === 'increasing' ? '📈' : trend === 'decreasing' ? '📉' : '➡️';
  const trendColor = trend === 'increasing' ? 'text-red-600' : trend === 'decreasing' ? 'text-green-600' : 'text-gray-600';

  // Custom tooltip
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div
          className="p-3 rounded-lg shadow-lg"
          style={{
            backgroundColor: 'rgba(17, 24, 39, 0.98)',
            border: '2px solid rgba(239, 68, 68, 0.6)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
          }}
        >
          <p className="text-white font-semibold mb-2">{data.month} 2025</p>
          <p className="text-red-400 font-bold text-sm mb-1">
            Spent: ₹{data.spent.toLocaleString('en-IN')}
          </p>
          {data.received > 0 && (
            <p className="text-green-400 font-bold text-sm mb-1">
              Received: ₹{data.received.toLocaleString('en-IN')}
            </p>
          )}
          {data.received > 0 && (
            <p className="text-gray-300 text-xs border-t border-gray-600 pt-1 mt-1">
              Net: ₹{data.net.toLocaleString('en-IN')}
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  // Calculate average monthly spending
  const avgSpending = (data.totalSpent / data.months.length).toFixed(2);

  return (
    <div className="w-full py-4 bg-gradient-to-br from-orange-50 to-red-50 rounded-xl p-4 border border-orange-200">
      <div className="mb-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-bold text-gray-900">
            {data.tag_name} - Spending Trend
          </h3>
          <span className={`text-xs font-semibold px-2 py-1 rounded ${trendColor} bg-white shadow-sm`}>
            {trendIcon} {trend.charAt(0).toUpperCase() + trend.slice(1)}
          </span>
        </div>
        
        {/* Summary Cards */}
        <div className="grid grid-cols-2 gap-3 text-sm mb-3">
          <div className="bg-white rounded-lg p-3 shadow-sm">
            <span className="text-gray-600 text-xs block mb-1">Total Spent</span>
            <span className="font-bold text-gray-900 text-base">
              ₹{data.totalSpent.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="bg-white rounded-lg p-3 shadow-sm">
            <span className="text-gray-600 text-xs block mb-1">Avg per Month</span>
            <span className="font-bold text-gray-900 text-base">
              ₹{parseFloat(avgSpending).toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        {data.hasReceived && (
          <div className="bg-white rounded-lg p-3 shadow-sm mb-3 text-sm">
            <span className="text-gray-600 text-xs block mb-1">Total Received</span>
            <span className="font-bold text-green-600 text-base">
              ₹{data.totalReceived.toLocaleString('en-IN')}
            </span>
            <span className="text-gray-500 text-xs ml-2">
              (Net: ₹{(data.totalSpent - data.totalReceived).toLocaleString('en-IN')})
            </span>
          </div>
        )}
        
        <div className="flex items-center justify-between text-xs text-gray-600 bg-white rounded-lg p-2 shadow-sm">
          <div>
            <span className="font-medium">Period:</span> {data.period}
          </div>
          <div>
            <span className="font-medium">Currency:</span> {data.currency}
          </div>
        </div>
      </div>
      
      {/* Line Chart */}
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#fecaca" opacity={0.3} />
          <XAxis 
            dataKey="month" 
            tick={{ fontSize: 11, fill: '#991b1b' }}
            stroke="#ef4444"
          />
          <YAxis 
            tick={{ fontSize: 11, fill: '#991b1b' }}
            tickFormatter={(value) => `₹${value >= 1000 ? (value / 1000).toFixed(0) + 'k' : value}`}
            stroke="#ef4444"
            domain={[0, 'dataMax + 100']}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend 
            wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }}
            iconType="line"
          />
          <Line 
            type="monotone" 
            dataKey="spent" 
            stroke="#ef4444" 
            strokeWidth={3}
            dot={{ fill: '#f87171', r: 5, strokeWidth: 2, stroke: '#fff' }}
            activeDot={{ r: 7, stroke: '#ef4444', strokeWidth: 2 }}
            name="Spent (₹)"
          />
          {data.hasReceived && (
            <Line 
              type="monotone" 
              dataKey="received" 
              stroke="#22c55e" 
              strokeWidth={3}
              dot={{ fill: '#4ade80', r: 5, strokeWidth: 2, stroke: '#fff' }}
              activeDot={{ r: 7, stroke: '#22c55e', strokeWidth: 2 }}
              name="Received (₹)"
            />
          )}
        </LineChart>
      </ResponsiveContainer>
      
      {/* Insights */}
      <div className="mt-3 p-3 bg-white rounded-lg border border-orange-200">
        <p className="text-xs text-gray-700 mb-2">
          <span className="font-semibold">💡 Spending Insight:</span> Your spending on {data.tag_name} is{' '}
          <span className={`font-bold ${trendColor}`}>{trend}</span> over the past 3 months.
          {trend === 'decreasing' && ' Great job on reducing expenses in this category!'}
          {trend === 'increasing' && ' Consider reviewing if this increase is planned.'}
        </p>
        <p className="text-xs text-gray-600">
          Track your spending patterns across different tags to better manage your budget.
        </p>
      </div>
    </div>
  );
};

export default TagSpendingChart;

