import React, { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const MultiTagTrendChart = ({ data }) => {
  const [hoveredLine, setHoveredLine] = useState(null);

  // Custom Tooltip that shows only the hovered line's data
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length > 0) {
      // If a specific line is being hovered, show only that line
      let displayData = payload;
      
      if (hoveredLine !== null) {
        displayData = payload.filter(p => p.dataKey === hoveredLine);
      }
      
      // Filter out zero/null values
      displayData = displayData.filter(p => p.value !== undefined && p.value !== null && p.value > 0);
      
      if (displayData.length === 0) return null;
      
      return (
        <div 
          className="bg-gray-900 bg-opacity-95 border border-indigo-400 rounded-md p-2 shadow-lg"
          style={{ backdropFilter: 'blur(10px)' }}
        >
          <p className="text-white font-semibold text-xs mb-1.5 border-b border-indigo-400 pb-1">{label} 2025</p>
          <div className="space-y-1 mt-1">
            {displayData.map((entry, index) => (
              <div key={index} className="flex items-center gap-1.5">
                <div 
                  className="w-2 h-2 rounded-full" 
                  style={{ backgroundColor: entry.color }}
                />
                <span className="text-gray-300 text-xs">{entry.name}:</span>
                <span className="text-white font-semibold text-xs ml-auto">
                  ₹{parseFloat(entry.value).toLocaleString('en-IN', { 
                    minimumFractionDigits: 2, 
                    maximumFractionDigits: 2 
                  })}
                </span>
              </div>
            ))}
          </div>
        </div>
      );
    }
    return null;
  };
  if (!data || !data.tags || data.tags.length === 0) {
    return (
      <div className="w-full py-4 text-center text-gray-500">
        No spending trend data available.
      </div>
    );
  }

  // Transform data for Recharts
  // Create array of objects: [{ month: "September", "Food": 644, "Shopping": 5000, ... }, ...]
  const monthsSet = new Set();
  data.tags.forEach(tag => {
    tag.months.forEach(month => monthsSet.add(month));
  });
  
  const months = Array.from(monthsSet);
  
  const chartData = months.map((month, monthIndex) => {
    const dataPoint = { month };
    
    data.tags.forEach(tag => {
      if (tag.months[monthIndex]) {
        dataPoint[tag.name] = tag.amounts[monthIndex] || 0;
      }
    });
    
    return dataPoint;
  });

  // Color palette for different tags
  const colors = [
    '#ef4444', // red
    '#f97316', // orange
    '#eab308', // yellow
    '#10b981', // green
    '#3b82f6', // blue
    '#8b5cf6', // purple
    '#ec4899', // pink
    '#f59e0b', // amber
    '#06b6d4', // cyan
    '#84cc16'  // lime
  ];

  // Calculate total spending across top 5 tags only
  const top5TotalSpending = data.tags.reduce((sum, tag) => sum + tag.total_spent, 0);
  
  // Get total spending across ALL tags (from backend)
  const totalSpendingAll = data.total_spending_all_tags || top5TotalSpending;
  
  // DEBUG: Log what we're receiving from backend
  console.log('🔍 MultiTagTrendChart - Received data:', {
    total_spending_all_tags: data.total_spending_all_tags,
    total_spending_by_month: data.total_spending_by_month,
    top5TotalSpending: top5TotalSpending,
    totalSpendingAll: totalSpendingAll,
    fullData: data
  });

  return (
    <div className="w-full">
      <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl p-4 border border-purple-200">
        <h3 className="text-lg font-bold text-gray-900 mb-3">
          Top 5 Spending Trends by Slope (Sep - Nov 2025)
        </h3>

        <div className="mb-4 p-3 bg-white rounded-lg shadow-sm">
          <div className="text-sm text-gray-600">Total Spending Analyzed</div>
          <div className="text-2xl font-bold text-gray-900">
            ₹{totalSpendingAll.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="text-xs text-gray-500 mt-2 pt-2 border-t border-gray-200">
            <span className="font-medium text-gray-700">Top 5 categories: </span>
            ₹{top5TotalSpending.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
        </div>

        <ResponsiveContainer width="100%" height={350}>
          <LineChart 
            data={chartData} 
            margin={{ top: 10, right: 10, left: 10, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e0e7ff" opacity={0.4} />
            <XAxis 
              dataKey="month" 
              tick={{ fontSize: 11, fill: '#4b5563' }}
              stroke="#6366f1"
            />
            <YAxis 
              tick={{ fontSize: 11, fill: '#4b5563' }}
              tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}k`}
              stroke="#6366f1"
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend 
              wrapperStyle={{ fontSize: '11px' }}
              iconType="line"
            />
            
            {/* Dynamically create Line for each tag */}
            {data.tags.map((tag, index) => (
              <Line 
                key={tag.name}
                type="monotone"
                dataKey={tag.name}
                stroke={colors[index % colors.length]}
                strokeWidth={2.5}
                dot={{ fill: colors[index % colors.length], r: 4, strokeWidth: 2, stroke: '#fff' }}
                activeDot={{ 
                  r: 8, 
                  fill: colors[index % colors.length],
                  stroke: '#fff', 
                  strokeWidth: 3,
                  style: { cursor: 'pointer' }
                }}
                name={tag.name}
                connectNulls={false}
                onMouseEnter={() => setHoveredLine(tag.name)}
                onMouseLeave={() => setHoveredLine(null)}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
        
        <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
          <div className="bg-red-100 p-2 rounded border border-red-200">
            <div className="font-semibold text-red-900">Increasing</div>
            <div className="text-red-700">{data.insights?.increasing_tags?.length || 0} tags</div>
          </div>
          <div className="bg-green-100 p-2 rounded border border-green-200">
            <div className="font-semibold text-green-900">Decreasing</div>
            <div className="text-green-700">{data.insights?.decreasing_tags?.length || 0} tags</div>
          </div>
          <div className="bg-gray-100 p-2 rounded border border-gray-200">
            <div className="font-semibold text-gray-900">Stable</div>
            <div className="text-gray-700">{data.insights?.stable_tags?.length || 0} tags</div>
          </div>
        </div>

        {/* Info Note Box - Moved below Increasing/Decreasing/Stable */}
        <div className="mt-3 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg">
          <div className="flex items-start gap-2">
            <span className="text-blue-600 text-lg mt-0.5">ℹ️</span>
            <p className="text-xs text-gray-700 leading-relaxed">
              <span className="font-semibold text-blue-900">What you're seeing: </span>
              Categories with the highest rate of spending change from September to November. These are your fastest growing expenses.
            </p>
          </div>
        </div>
      </div>

      {/* Investment Insights Section - Below the chart */}
      {data.investment_suggestion && (
        <div className="mt-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
          <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <span className="text-xl">💡</span>
            <span>Smart Investment Insights</span>
          </h4>
          
          {/* Trend Analysis */}
          <div className="space-y-2 mb-4">
            {data.insights.increasing_tags.length > 0 && (
              <div className="text-sm">
                <span className="text-red-600 font-medium">Increasing Spending: </span>
                <span className="text-gray-700">
                  {data.insights.increasing_tags.slice(0, 3).join(', ')}
                  {data.insights.increasing_tags.length > 3 && 
                    ` +${data.insights.increasing_tags.length - 3} more`}
                </span>
              </div>
            )}
            
            {data.insights.decreasing_tags.length > 0 && (
              <div className="text-sm">
                <span className="text-green-600 font-medium"> Decreasing Spending: </span>
                <span className="text-gray-700">
                  {data.insights.decreasing_tags.slice(0, 3).join(', ')}
                  {data.insights.decreasing_tags.length > 3 && 
                    ` +${data.insights.decreasing_tags.length - 3} more`}
                </span>
              </div>
            )}
          </div>
          
          {/* Investment Suggestion Card */}
          <div className="p-4 bg-white rounded-lg border border-indigo-200 shadow-sm">
            <p className="text-sm font-semibold text-indigo-900 mb-2 flex items-center gap-2">
              <span>💰</span>
              <span>Monthly Investment Opportunity</span>
            </p>
            <p className="text-xs text-gray-700 mb-3 leading-relaxed">
              {data.investment_suggestion.rationale}
            </p>
            
            <div className="grid grid-cols-2 gap-3">
              {/* Paytm Money - Clickable */}
              <a 
                href="https://www.paytmmoney.com/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="block bg-gradient-to-br from-blue-50 to-blue-100 p-3 rounded-lg border border-blue-200 cursor-pointer hover:shadow-lg hover:scale-105 hover:border-blue-400 transition-all duration-200"
              >
                <div className="text-xs font-semibold text-blue-900 mb-1">💼 Paytm Money</div>
                <div className="text-lg font-bold text-blue-700">
                  ₹{data.investment_suggestion.investment_split.paytm_money.toLocaleString('en-IN')}
                </div>
                <div className="text-xs text-blue-600 mt-1">60% allocation</div>
              </a>
              
              {/* Paytm Gold - Clickable */}
              <a 
                href="https://paytm.com/digitalgold" 
                target="_blank" 
                rel="noopener noreferrer"
                className="block bg-gradient-to-br from-yellow-50 to-yellow-100 p-3 rounded-lg border border-yellow-200 cursor-pointer hover:shadow-lg hover:scale-105 hover:border-yellow-400 transition-all duration-200"
              >
                <div className="text-xs font-semibold text-yellow-900 mb-1">🥇 Paytm Gold</div>
                <div className="text-lg font-bold text-yellow-700">
                  ₹{data.investment_suggestion.investment_split.paytm_gold.toLocaleString('en-IN')}
                </div>
                <div className="text-xs text-yellow-600 mt-1">40% allocation</div>
              </a>
            </div>
            
            <div className="mt-3 p-2 bg-gradient-to-r from-purple-50 to-pink-50 rounded border border-purple-200">
              <div className="text-xs text-purple-900">
                <span className="font-semibold">Annual Potential: </span>
                <span className="font-bold text-purple-700">
                  ₹{data.investment_suggestion.annual_potential.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MultiTagTrendChart;

