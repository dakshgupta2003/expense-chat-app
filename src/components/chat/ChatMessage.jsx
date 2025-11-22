import { useState } from 'react';
import { Bot, User, BarChart3, FileText } from 'lucide-react';
import { parseSpendingData, hasVisualizableData } from '../../utils/chatDataParser';
import SpendingPieChart from './SpendingPieChart';
import DailySpendingChart from './DailySpendingChart';
import SpendingStats from './SpendingStats';
import MonthOverMonthChart from './MonthOverMonthChart';
import SpendingDonutChart from './SpendingDonutChart';
import TransactionList from './TransactionList';
import GoldPriceChart from './GoldPriceChart';
import Nifty50Chart from './Nifty50Chart';
import TagSpendingChart from '../charts/TagSpendingChart';
import MultiTagTrendChart from '../charts/MultiTagTrendChart';
import DynamicFollowUpQuestions from './DynamicFollowUpQuestions';
import { renderMarkdown } from '../../utils/markdown';

const ChatMessage = ({ message, onFollowUpClick }) => {
  const isBot = message.sender === 'bot';
  const [showCharts, setShowCharts] = useState(true);
  const [showTagChart, setShowTagChart] = useState(false);
  const [showSpendingAnalysisChart, setShowSpendingAnalysisChart] = useState(true);
  
  // LOG MESSAGE TEXT BEFORE PARSING
  if (isBot) {
    console.log('╔═══════════════════════════════════════════════════════════╗');
    console.log('║ 📝 FULL AI RESPONSE (before chart parsing):              ║');
    console.log('╚═══════════════════════════════════════════════════════════╝');
    console.log(message.text);
    console.log('═══════════════════════════════════════════════════════════');
  }
  
  // Parse spending data if this is a bot message (for local parsing)
  const spendingData = isBot ? parseSpendingData(message.text) : null;
  const hasCharts = hasVisualizableData(message.text);

  // Debug logging for chart parsing
  if (isBot && hasCharts) {
    console.log('📊 Charts detected! Starting data extraction...');
    console.log('📊 Parsed data:', spendingData);
  }

  // Check if we have server-sent visualization
  const hasServerVisualization = isBot && message.visualization;
  
  // Check if we have tag spending chart data
  const hasTagChart = isBot && message.visualization?.type === 'tag_spending_chart';
  
  // Check if we have multi-tag spending analysis chart data
  const hasMultiTagChart = isBot && message.visualization?.type === 'multi_tag_trend_chart';
  
  // Check if we have merchant spending visualization from backend
  const hasMerchantVisualization = isBot && message.visualization?.type === 'merchant_spending';

  return (
    <div className={`flex gap-3 ${isBot ? 'justify-start' : 'justify-end'} mb-4`}>
      {isBot && (
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center flex-shrink-0">
          <Bot className="w-5 h-5 text-white" />
        </div>
      )}
      
      <div className={`${isBot ? 'max-w-[85%]' : 'max-w-[70%] flex flex-col items-end'}`}>
        <div
          className={`${
            isBot
              ? 'bg-gray-50 text-gray-800 max-w-full'
              : 'bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-3 rounded-2xl rounded-tr-none break-words'
          }`}
        >
          {/* Bot messages with potential charts */}
          {isBot ? (
            <div>
              {/* Toggle button for charts/text view (only if local charts detected and no server visualization) */}
              {hasCharts && !hasServerVisualization && (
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

              {/* Toggle button for tag spending chart (top-right) */}
              {hasTagChart && (
                <div className="flex items-center justify-between mb-3 px-4 pt-3">
                  <h4 className="text-sm font-semibold text-gray-900">Tag Spending Analysis</h4>
                  <button
                    onClick={() => setShowTagChart(!showTagChart)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors shadow-sm"
                  >
                    {showTagChart ? (
                      <>
                        <FileText size={14} />
                        <span>Show Text</span>
                      </>
                    ) : (
                      <>
                        <BarChart3 size={14} />
                        <span>Show Chart</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* Toggle button for multi-tag spending analysis (top-right) */}
              {hasMultiTagChart && (
                <div className="flex items-center justify-between mb-3 px-4 pt-3">
                  <h4 className="text-sm font-semibold text-gray-900">Spending Analysis</h4>
                  <button
                    onClick={() => setShowSpendingAnalysisChart(!showSpendingAnalysisChart)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors shadow-sm"
                  >
                    {showSpendingAnalysisChart ? (
                      <>
                        <FileText size={14} />
                        <span>Show Text</span>
                      </>
                    ) : (
                      <>
                        <BarChart3 size={14} />
                        <span>Show Chart</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* Charts view (local parsing) */}
              {hasCharts && showCharts && spendingData && !hasServerVisualization && (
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

              {/* Merchant visualization from backend */}
              {hasMerchantVisualization && (
                <div className="px-4 pb-4">
                  {/* Stats Cards */}
                  <div className="mb-4">
                    <SpendingStats 
                      summary={{
                        totalAmount: message.visualization.totalAmount,
                        transactionCount: message.visualization.transactionCount,
                        dateRange: { 
                          start: message.visualization.period, 
                          end: message.visualization.period 
                        }
                      }} 
                      categories={[]}
                    />
                  </div>

                  {/* Show markdown text below stats */}
                  <div className="text-sm leading-relaxed whitespace-pre-wrap">
                    {renderMarkdown(message.text)}
                  </div>
                  
                  {message.timestamp && (
                    <p className="text-xs mt-3 text-gray-500">
                      {message.timestamp}
                    </p>
                  )}
                </div>
              )}

              {/* Text view (markdown formatted) */}
              {(!hasCharts || !showCharts || hasServerVisualization) && !showTagChart && !hasMultiTagChart && !hasMerchantVisualization && (
                <div className="px-4 py-3 rounded-2xl bg-gray-100 rounded-tl-none">
                  <div className="text-sm leading-relaxed whitespace-pre-wrap">
                    {renderMarkdown(message.text)}
                  </div>
                  
                  {message.timestamp && (
                    <p className="text-xs mt-3 text-gray-500">
                      {message.timestamp}
                    </p>
                  )}
                </div>
              )}

              {/* Tag spending chart view */}
              {hasTagChart && showTagChart && (
                <div className="px-4 pb-4">
                  <TagSpendingChart data={message.visualization} />
                  {message.timestamp && (
                    <p className="text-xs mt-2 text-gray-500">
                      {message.timestamp}
                    </p>
                  )}
                </div>
              )}

              {/* Multi-tag spending analysis: Text view */}
              {hasMultiTagChart && !showSpendingAnalysisChart && (
                <div className="px-4 py-3 rounded-2xl bg-gray-100 rounded-tl-none">
                  <div className="text-sm leading-relaxed whitespace-pre-wrap">
                    {renderMarkdown(message.text)}
                  </div>
                  {message.timestamp && (
                    <p className="text-xs mt-3 text-gray-500">
                      {message.timestamp}
                    </p>
                  )}
                </div>
              )}

              {/* Multi-tag spending analysis: Chart view (default) */}
              {hasMultiTagChart && showSpendingAnalysisChart && (
                <div className="px-4 pb-4">
                  <MultiTagTrendChart data={message.visualization} />
                  {message.timestamp && (
                    <p className="text-xs mt-2 text-gray-500">
                      {message.timestamp}
                    </p>
                  )}
                </div>
              )}

              {/* Timestamp for chart view */}
              {hasCharts && showCharts && !hasServerVisualization && message.timestamp && (
                <p className="text-xs mt-2 text-gray-500 px-4 pb-3">
                  {message.timestamp}
                </p>
              )}
            </div>
          ) : (
            /* User messages - simple text */
            <>
              <p className="text-sm leading-relaxed break-words whitespace-pre-wrap">{message.text}</p>
              {message.timestamp && (
                <p className="text-xs mt-1 text-blue-100">
                  {message.timestamp}
                </p>
              )}
            </>
          )}
        </div>
        
        {/* Render gold chart for general gold queries (not "Paytm Gold" specific) */}
        {isBot && message.showGoldChart && (
          <div className="mt-3" style={{ overflow: 'visible' }}>
            <GoldPriceChart />
          </div>
        )}

        {/* Render Nifty 50 chart for general investment queries (not "Paytm Money" specific) */}
        {isBot && message.showNifty50Chart && (
          <div className="mt-3" style={{ overflow: 'visible' }}>
            <Nifty50Chart />
          </div>
        )}

        {/* Render server-sent visualization if present (excluding tag charts, multi-tag charts, and merchant visualizations which have their own rendering) */}
        {hasServerVisualization && !hasTagChart && !hasMultiTagChart && !hasMerchantVisualization && (
          <div className="mt-3 bg-white rounded-xl p-4 shadow-md border border-gray-200" style={{ overflow: 'visible' }}>
            {(() => {
              // Debug logging
              console.log('Rendering visualization:', message.visualization);
              
              // Transaction list
              if (message.visualization.type === 'transaction_list' && message.visualization.transactions) {
                return (
                  <TransactionList
                    transactions={message.visualization.transactions}
                    category={message.visualization.category}
                  />
                );
              }
              
              // Bar chart for MoM
              if (message.visualization.chart_type === 'bar' && message.visualization.data) {
                return (
                  <MonthOverMonthChart 
                    data={message.visualization.data} 
                    category={message.visualization.category || null}
                  />
                );
              }
              
              // Donut chart for category breakdown
              if (message.visualization.chart_type === 'donut' && message.visualization.type === 'category_breakdown' && message.visualization.data) {
                return (
                  <SpendingDonutChart
                    categorySpending={message.visualization.data.reduce((acc, item) => {
                      acc[item.name] = item.value;
                      return acc;
                    }, {})}
                    totalSpending={message.visualization.data.reduce((sum, item) => sum + item.value, 0)}
                  />
                );
              }
              
              // Note: Nifty 50 and Gold price charts are handled separately via flags using frontend JSON data
              
              return (
                <div className="text-sm text-gray-500 p-2">
                  Chart data not available. Chart type: {message.visualization.chart_type}, Has data: {message.visualization.data ? 'Yes' : 'No'}
                </div>
              );
            })()}
          </div>
        )}

        {/* Dynamic Follow-up Questions (only for bot messages) */}
        {isBot && message.followup_questions && message.followup_questions.length > 0 && onFollowUpClick && (
          <DynamicFollowUpQuestions 
            questions={message.followup_questions}
            onQuestionClick={onFollowUpClick}
          />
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
