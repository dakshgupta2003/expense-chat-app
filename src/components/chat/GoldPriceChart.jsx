import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { formatCurrency } from '../../utils/formatters';

const GoldPriceChart = ({ data, currentPrice, returns }) => {
  if (!data || !Array.isArray(data) || data.length === 0) {
    return (
      <div className="w-full py-4 text-center text-gray-500">
        No gold price data available
      </div>
    );
  }

  // Format date for display
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
  };

  const chartData = data.map(item => ({
    ...item,
    dateLabel: formatDate(item.date),
    price: parseFloat(item.price_per_gram || 0)
  }));

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div
          className="p-3 rounded-lg shadow-lg"
          style={{
            backgroundColor: 'rgba(17, 24, 39, 0.98)',
            border: '2px solid rgba(55, 65, 81, 0.9)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
          }}
        >
          <p className="text-white font-semibold mb-1">{payload[0].payload.dateLabel}</p>
          <p className="text-yellow-400 font-bold text-lg">
            {formatCurrency(payload[0].value)}/gram
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full py-4">
      <div className="mb-4">
        <h3 className="text-base font-bold text-gray-900 mb-2">Paytm Gold Price Trend</h3>
        <div className="flex items-center gap-4 text-sm">
          <div>
            <span className="text-gray-600">Current Price: </span>
            <span className="font-bold text-gray-900">{formatCurrency(currentPrice)}/gram</span>
          </div>
          {returns && (
            <div>
              <span className="text-gray-600">2-Year Returns: </span>
              <span className={`font-bold ${returns.return_percentage >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {returns.return_percentage >= 0 ? '+' : ''}{returns.return_percentage.toFixed(1)}%
              </span>
            </div>
          )}
        </div>
      </div>
      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis 
            dataKey="dateLabel" 
            tick={{ fontSize: 11, fill: '#6b7280' }}
            angle={-45}
            textAnchor="end"
            height={60}
          />
          <YAxis 
            tick={{ fontSize: 11, fill: '#6b7280' }}
            tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}k`}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          <Line 
            type="monotone" 
            dataKey="price" 
            stroke="#f59e0b" 
            strokeWidth={2}
            dot={{ fill: '#f59e0b', r: 3 }}
            activeDot={{ r: 5 }}
            name="Gold Price (₹/gram)"
          />
        </LineChart>
      </ResponsiveContainer>
      <div className="mt-3 text-xs text-gray-500">
        <p>💡 Start investing in Paytm Gold from just ₹1. Secure digital storage, no charges.</p>
      </div>
    </div>
  );
};

export default GoldPriceChart;

