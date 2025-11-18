import { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { formatCurrency } from '../../utils/formatters';
import { getGoldTrendData, getYearToDateStats } from '../../utils/goldDataLoader';

const GoldPriceChart = () => {
  const [selectedYear, setSelectedYear] = useState('2025');
  
  // Load data from JSON file based on selected year
  const goldData = getGoldTrendData(selectedYear);
  const ytdStats = getYearToDateStats();

  if (!goldData || !goldData.priceHistory || goldData.priceHistory.length === 0) {
    return (
      <div className="w-full py-4 text-center text-gray-500">
        No gold price data available
      </div>
    );
  }

  // Prepare chart data - prices are per 10gm, convert to per gram for display
  const chartData = goldData.priceHistory.map(item => ({
    month: item.monthShort,
    price: item.price,
    pricePerGram: Math.round(item.price / 10),
    date: item.date,
    notes: item.notes
  }));

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div
          className="p-3 rounded-lg shadow-lg"
          style={{
            backgroundColor: 'rgba(17, 24, 39, 0.98)',
            border: '2px solid rgba(249, 115, 22, 0.6)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
          }}
        >
          <p className="text-white font-semibold mb-1">{data.month} {selectedYear}</p>
          <p className="text-orange-400 font-bold text-base mb-1">
            ₹{data.price.toLocaleString('en-IN')}/10gm
          </p>
          <p className="text-gray-300 text-xs">
            ₹{data.pricePerGram.toLocaleString('en-IN')}/gram
          </p>
          {data.notes && (
            <p className="text-gray-400 text-xs mt-1 italic">{data.notes}</p>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full py-4 bg-gradient-to-br from-orange-50 to-yellow-50 rounded-xl p-4 border border-orange-200">
      <div className="mb-4">
        {/* Header with Year Selector */}
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-bold text-gray-900">
            Gold Price Trend
          </h3>
          
          {/* Year Toggle Buttons */}
          <div className="flex items-center gap-1 bg-white rounded-lg p-1 shadow-sm border border-orange-200">
            <button
              onClick={() => setSelectedYear('2025')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                selectedYear === '2025'
                  ? 'bg-orange-500 text-white shadow-md'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              2025
            </button>
            <button
              onClick={() => setSelectedYear('2024')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                selectedYear === '2024'
                  ? 'bg-orange-500 text-white shadow-md'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              2024
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm mb-3">
          <div className="bg-white rounded-lg p-3 shadow-sm">
            <span className="text-gray-600 text-xs block mb-1">Current Price</span>
            <span className="font-bold text-gray-900 text-base">
              ₹{goldData.currentPrice.toLocaleString('en-IN')}
            </span>
            <span className="text-gray-500 text-xs ml-1">/10gm</span>
          </div>
          <div className="bg-white rounded-lg p-3 shadow-sm">
            <span className="text-gray-600 text-xs block mb-1">YTD Returns</span>
            <span className={`font-bold text-base ${goldData.yearToDateChangePercent >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {goldData.yearToDateChangePercent >= 0 ? '+' : ''}{goldData.yearToDateChangePercent.toFixed(1)}%
            </span>
            <span className="text-gray-500 text-xs ml-1">
              (₹{goldData.yearToDateChange.toLocaleString('en-IN')})
            </span>
          </div>
        </div>
        <div className="flex items-center justify-between text-xs text-gray-600 bg-white rounded-lg p-2 shadow-sm">
          <div>
            <span className="font-medium">High:</span> ₹{goldData.yearHigh.toLocaleString('en-IN')}
          </div>
          <div>
            <span className="font-medium">Low:</span> ₹{goldData.yearLow.toLocaleString('en-IN')}
          </div>
          <div>
            <span className="font-medium">Year:</span> {selectedYear}
          </div>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#fed7aa" opacity={0.3} />
          <XAxis 
            dataKey="month" 
            tick={{ fontSize: 11, fill: '#78350f' }}
            stroke="#f97316"
          />
          <YAxis 
            tick={{ fontSize: 11, fill: '#78350f' }}
            tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}k`}
            stroke="#f97316"
          />
          <Tooltip content={<CustomTooltip />} />
          <Line 
            type="monotone" 
            dataKey="price" 
            stroke="#f97316" 
            strokeWidth={3}
            dot={{ fill: '#fb923c', r: 4, strokeWidth: 2, stroke: '#fff' }}
            activeDot={{ r: 6, stroke: '#f97316', strokeWidth: 2 }}
            name="Price (₹/10gm)"
          />
        </LineChart>
      </ResponsiveContainer>
      <div className="mt-3 p-3 bg-white rounded-lg border border-orange-200">
        <p className="text-xs text-gray-700 mb-2">
          <span className="font-semibold">💡 Investment Tip:</span> {selectedYear === '2025' 
            ? 'Gold prices showed significant volatility in 2025, with a notable dip in July and strong recovery thereafter.' 
            : 'Gold prices in 2024 showed steady growth throughout the year, with a significant surge in November reaching ₹77,800.'}
        </p>
        <p className="text-xs text-gray-600">
          Start investing in Paytm Gold from just ₹1 via Paytm Money. Secure digital storage, 24K purity, zero making charges.
        </p>
      </div>
    </div>
  );
};

export default GoldPriceChart;

