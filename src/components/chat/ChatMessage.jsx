import { Bot, User } from 'lucide-react';
import MonthOverMonthChart from './MonthOverMonthChart';
import SpendingDonutChart from './SpendingDonutChart';
import TransactionList from './TransactionList';
import GoldPriceChart from './GoldPriceChart';
import { renderMarkdown } from '../../utils/markdown';

const ChatMessage = ({ message }) => {
  const isBot = message.sender === 'bot';

  return (
    <div className={`flex gap-3 ${isBot ? 'justify-start' : 'justify-end'} mb-4`}>
      {isBot && (
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center flex-shrink-0">
          <Bot className="w-5 h-5 text-white" />
        </div>
      )}
      
      <div className={`max-w-[85%] ${isBot ? '' : 'flex flex-col items-end'}`}>
        <div
          className={`px-4 py-3 rounded-2xl ${
            isBot
              ? 'bg-gray-100 text-gray-800 rounded-tl-none'
              : 'bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-tr-none'
          }`}
        >
          <div className="text-sm leading-relaxed whitespace-pre-wrap">
            {isBot ? renderMarkdown(message.text) : message.text}
          </div>
          {message.timestamp && (
            <p className={`text-xs mt-2 ${isBot ? 'text-gray-500' : 'text-blue-100'}`}>
              {message.timestamp}
            </p>
          )}
        </div>
        
        {/* Render visualization if present */}
        {isBot && message.visualization && (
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
              
              // Gold price chart
              if (message.visualization.chart_type === 'line' && message.visualization.type === 'gold_price' && message.visualization.data) {
                return (
                  <GoldPriceChart
                    data={message.visualization.data}
                    currentPrice={message.visualization.current_price}
                    returns={message.visualization.returns_2_years}
                  />
                );
              }
              
              return (
                <div className="text-sm text-gray-500 p-2">
                  Chart data not available. Chart type: {message.visualization.chart_type}, Has data: {message.visualization.data ? 'Yes' : 'No'}
                </div>
              );
            })()}
          </div>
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

