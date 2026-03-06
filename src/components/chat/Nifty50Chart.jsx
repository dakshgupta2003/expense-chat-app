import { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { getNifty50TrendData, getOneYearReturns } from '../../utils/nifty50DataLoader';

const Nifty50Chart = () => {
  const [selectedYear, setSelectedYear] = useState('2025');
  
  // Load data from JSON file based on selected year
  const niftyData = getNifty50TrendData(selectedYear);
  const oneYearReturns = getOneYearReturns();

  if (!niftyData || !niftyData.priceHistory || niftyData.priceHistory.length === 0) {
    return (
      <div className="w-full py-4 text-center text-gray-500">
        No Nifty 50 data available
      </div>
    );
  }

  // Prepare chart data - values are index points
  const chartData = niftyData.priceHistory.map(item => ({
    month: item.monthShort,
    value: item.value,
    indexValue: item.indexValue,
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
            border: '2px solid rgba(59, 130, 246, 0.6)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
          }}
        >
          <p className="text-white font-semibold mb-1">{data.month} {selectedYear}</p>
          <p className="text-blue-400 font-bold text-base mb-1">
            ₹{data.value.toLocaleString('en-IN')}
          </p>
          <p className="text-gray-300 text-xs">
            Nifty 50 Index
          </p>
        </div>
      );
    }
    return null;
  };

  const returnPercentage = selectedYear === '2025' ? oneYearReturns.returnPercentage : niftyData.yearToDateChangePercent;
  const returnAmount = selectedYear === '2025' ? oneYearReturns.returnAmount : niftyData.yearToDateChange;

  return (
    <div className="w-full py-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-200">
      <div className="mb-4">
        {/* Header with Year Selector */}
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-bold text-gray-900">
            Nifty 50 Performance
          </h3>
          
          {/* Year Toggle Buttons */}
          <div className="flex items-center gap-1 bg-white rounded-lg p-1 shadow-sm border border-blue-200">
            <button
              onClick={() => setSelectedYear('2025')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                selectedYear === '2025'
                  ? 'bg-blue-500 text-white shadow-md'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              2025
            </button>
            <button
              onClick={() => setSelectedYear('2024')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                selectedYear === '2024'
                  ? 'bg-blue-500 text-white shadow-md'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              2024
            </button>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-3 text-sm mb-3">
          <div className="bg-white rounded-lg p-3 shadow-sm">
            <span className="text-gray-600 text-xs block mb-1">Current Value</span>
            <span className="font-bold text-gray-900 text-base">
              ₹{niftyData.currentValue.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="bg-white rounded-lg p-3 shadow-sm">
            <span className="text-gray-600 text-xs block mb-1">
              {selectedYear === '2025' ? '1 Year Returns' : 'YTD Returns'}
            </span>
            <span className={`font-bold text-base ${returnPercentage >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {returnPercentage >= 0 ? '+' : ''}{returnPercentage.toFixed(1)}%
            </span>
            <span className="text-gray-500 text-xs ml-1">
              (₹{returnAmount.toLocaleString('en-IN')})
            </span>
          </div>
        </div>
        
        <div className="flex items-center justify-between text-xs text-gray-600 bg-white rounded-lg p-2 shadow-sm">
          <div>
            <span className="font-medium">High:</span> ₹{niftyData.yearHigh.toLocaleString('en-IN')}
          </div>
          <div>
            <span className="font-medium">Low:</span> ₹{niftyData.yearLow.toLocaleString('en-IN')}
          </div>
          <div>
            <span className="font-medium">Year:</span> {selectedYear}
          </div>
        </div>
      </div>
      
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#bfdbfe" opacity={0.3} />
          <XAxis 
            dataKey="month" 
            tick={{ fontSize: 11, fill: '#1e3a8a' }}
            stroke="#3b82f6"
          />
          <YAxis 
            tick={{ fontSize: 11, fill: '#1e3a8a' }}
            tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}k`}
            stroke="#3b82f6"
            domain={['dataMin - 1000', 'dataMax + 1000']}
          />
          <Tooltip content={<CustomTooltip />} />
          <Line 
            type="monotone" 
            dataKey="value" 
            stroke="#3b82f6" 
            strokeWidth={3}
            dot={{ fill: '#60a5fa', r: 4, strokeWidth: 2, stroke: '#fff' }}
            activeDot={{ r: 6, stroke: '#3b82f6', strokeWidth: 2 }}
            name="Nifty 50 Index"
          />
        </LineChart>
      </ResponsiveContainer>
      
      <div className="mt-3 p-3 bg-white rounded-lg border border-blue-200">
        <p className="text-xs text-gray-700 mb-2">
          <span className="font-semibold">💡 Investment Tip:</span> {selectedYear === '2025' 
            ? 'Nifty 50 has shown strong performance in 2025, with steady growth throughout the year and a notable rally in October-November.' 
            : 'Nifty 50 in 2024 showed good growth with a strong rally in the middle of the year, reaching highs above 25,800 in September.'}
        </p>
        <p className="text-xs text-gray-600">
          Start investing in Nifty 50 Index Funds via Paytm Money. Low expense ratios, diversified portfolio, and potential for 12% CAGR returns.
        </p>
      </div>
    </div>
  );
};

export default Nifty50Chart;

