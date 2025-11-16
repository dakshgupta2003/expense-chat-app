import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { formatCurrency } from '../../utils/formatters';

const MonthOverMonthChart = ({ data, category = null }) => {
  // Safety check
  if (!data || !Array.isArray(data) || data.length === 0) {
    return (
      <div className="w-full py-4 text-center text-gray-500">
        No data available for chart
      </div>
    );
  }

  // Format month labels for display
  const formatMonth = (monthStr) => {
    if (!monthStr) return '';
    const [year, month] = monthStr.split('-');
    const date = new Date(year, parseInt(month) - 1);
    return date.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
  };

  const chartData = data.map(item => ({
    ...item,
    monthLabel: formatMonth(item.month),
    amount: parseFloat(item.amount || 0)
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
          <p className="text-white font-semibold mb-1">{payload[0].payload.monthLabel}</p>
          <p className="text-blue-400 font-bold text-lg">
            {formatCurrency(payload[0].value)}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full py-4">
      <div className="mb-3">
        <h3 className="text-sm font-semibold text-gray-700">
          {category ? `${category} Spending Over Months` : 'Monthly Spending Trend'}
        </h3>
      </div>
      <ResponsiveContainer width="100%" height={250}>
        <BarChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis 
            dataKey="monthLabel" 
            tick={{ fontSize: 12, fill: '#6b7280' }}
            angle={-45}
            textAnchor="end"
            height={60}
          />
          <YAxis 
            tick={{ fontSize: 12, fill: '#6b7280' }}
            tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}k`}
          />
          <Tooltip content={<CustomTooltip />} />
          <Bar 
            dataKey="amount" 
            fill="#3b82f6" 
            radius={[8, 8, 0, 0]}
            name="Spending"
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default MonthOverMonthChart;

