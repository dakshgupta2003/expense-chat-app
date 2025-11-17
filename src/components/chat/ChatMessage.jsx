import { useState } from 'react';
import { Bot, User, BarChart3, FileText } from 'lucide-react';
import { parseSpendingData, hasVisualizableData } from '../../utils/chatDataParser';
import SpendingPieChart from './SpendingPieChart';
import DailySpendingChart from './DailySpendingChart';
import SpendingStats from './SpendingStats';

const ChatMessage = ({ message }) => {
  const isBot = message.sender === 'bot';
  const [showCharts, setShowCharts] = useState(true);
  
  // Parse spending data if this is a bot message
  const spendingData = isBot ? parseSpendingData(message.text) : null;
  const hasCharts = hasVisualizableData(message.text);

  // Debug logging
  if (isBot && hasCharts) {
    console.log('📊 Charts detected for message:', message.text.substring(0, 50) + '...');
    console.log('📊 Parsed data:', spendingData);
  }

  return (
    <div className={`flex gap-3 ${isBot ? 'justify-start' : 'justify-end'} mb-4`}>
      {isBot && (
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center flex-shrink-0">
          <Bot className="w-5 h-5 text-white" />
        </div>
      )}
      
      <div
        className={`${isBot ? 'max-w-[85%]' : 'max-w-[70%]'} ${
          isBot
            ? 'bg-gray-50 text-gray-800'
            : 'bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-tr-none px-4 py-3 rounded-2xl'
        }`}
      >
        {/* Bot messages with potential charts */}
        {isBot ? (
          <div>
            {/* Toggle button for charts/text view */}
            {hasCharts && (
              <div className="flex items-center justify-between mb-3 px-4 pt-3">
                <h4 className="text-sm font-semibold text-gray-900">Spending Analysis</h4>
                <button
                  onClick={() => setShowCharts(!showCharts)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  {showCharts ? (
                    <>
                      <FileText size={14} />
                      <span>Show Text</span>
                    </>
                  ) : (
                    <>
                      <BarChart3 size={14} />
                      <span>Show Charts</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Charts view */}
            {hasCharts && showCharts && spendingData && (
              <div className="px-4 pb-4">
                {/* Stats Cards */}
                <div className="mb-4">
                  <SpendingStats 
                    summary={spendingData.summary} 
                    categories={spendingData.categories}
                  />
                </div>

                {/* Pie Chart - Category Breakdown */}
                {spendingData.categories.length > 0 && (
                  <div className="mb-4">
                    <SpendingPieChart data={spendingData.categories} />
                  </div>
                )}

                {/* Bar Chart - Transaction Timeline */}
                {spendingData.transactions.length > 0 && (
                  <div>
                    <DailySpendingChart data={spendingData.transactions} />
                  </div>
                )}
              </div>
            )}

            {/* Text view (always show if no charts, or when toggled) */}
            {(!hasCharts || !showCharts) && (
              <div className="px-4 py-3 rounded-2xl bg-gray-100 rounded-tl-none">
                {hasCharts && spendingData ? (
                  /* Beautiful formatted view for spending data */
                  <div className="space-y-4">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-4 rounded-xl">
                      <h3 className="font-bold text-base mb-1">Spending Summary</h3>
                      {spendingData.summary.dateRange && (
                        <p className="text-xs opacity-90">
                          {spendingData.summary.dateRange.start} to {spendingData.summary.dateRange.end}
                        </p>
                      )}
                    </div>

                    {/* Transactions List */}
                    {spendingData.transactions.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wide">Transactions</h4>
                        {spendingData.transactions.map((tx, index) => (
                          <div 
                            key={index}
                            className="bg-white rounded-lg p-3 border-l-4 shadow-sm hover:shadow-md transition-shadow"
                            style={{ borderLeftColor: tx.color }}
                          >
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <span className="inline-block bg-gray-100 text-gray-700 text-[10px] font-semibold px-2 py-0.5 rounded">
                                  #{index + 1}
                                </span>
                                <p className="text-xs text-gray-500 mt-1">{tx.date}</p>
                              </div>
                              <div className="text-right">
                                <p className="text-base font-bold text-gray-900">{tx.formattedAmount}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Summary Stats */}
                    <div className="bg-white rounded-xl p-4 border border-gray-200">
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="text-xs text-gray-500">Total Amount</p>
                          <p className="text-lg font-bold text-gray-900">
                            ₹{spendingData.summary.totalAmount.toLocaleString('en-IN')}
                          </p>
                        </div>
                        {spendingData.summary.transactionCount > 0 && (
                          <div className="text-right">
                            <p className="text-xs text-gray-500">Transactions</p>
                            <p className="text-lg font-bold text-blue-600">
                              {spendingData.summary.transactionCount}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Categories */}
                    {spendingData.categories.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wide">By Category</h4>
                        {spendingData.categories.map((cat, index) => (
                          <div 
                            key={index}
                            className="bg-white rounded-lg p-3 border border-gray-200"
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <div 
                                  className="w-3 h-3 rounded-full flex-shrink-0"
                                  style={{ backgroundColor: cat.color }}
                                />
                                <p className="text-sm font-semibold text-gray-900">{cat.name}</p>
                              </div>
                              <div className="text-right">
                                <p className="text-sm font-bold text-gray-900">
                                  ₹{cat.amount.toLocaleString('en-IN')}
                                </p>
                                <p className="text-[10px] text-gray-500">{cat.percentage}%</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  /* Regular plain text for non-spending messages */
                  <p className="text-sm leading-relaxed whitespace-pre-line">{message.text}</p>
                )}
                
                {message.timestamp && (
                  <p className="text-xs mt-3 text-gray-500">
                    {message.timestamp}
                  </p>
                )}
              </div>
            )}

            {/* Timestamp for chart view */}
            {hasCharts && showCharts && message.timestamp && (
              <p className="text-xs mt-2 text-gray-500 px-4 pb-3">
                {message.timestamp}
              </p>
            )}
          </div>
        ) : (
          /* User messages - simple text */
          <>
            <p className="text-sm leading-relaxed">{message.text}</p>
            {message.timestamp && (
              <p className="text-xs mt-1 text-blue-100">
                {message.timestamp}
              </p>
            )}
          </>
        )}
      </div>

      {!isBot && (
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-400 to-blue-500 flex items-center justify-center flex-shrink-0">
          <User className="w-5 h-5 text-white" />
        </div>
      )}
    </div>
  );
};

export default ChatMessage;

