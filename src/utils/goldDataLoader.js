import goldData from '../data/goldPriceData.json';

/**
 * Get formatted gold trend data for charts
 * @returns {Object} Chart-ready gold price data
 */
export const getGoldTrendData = () => {
  const monthlyData = goldData.yearlyData['2025'];
  
  // Transform data for line chart
  const priceHistory = monthlyData.map(item => ({
    month: item.month,
    monthShort: item.month.substring(0, 3),
    price: item.price,
    priceFormatted: `₹${(item.price / 1000).toFixed(1)}k`,
    date: item.date,
    notes: item.notes
  }));

  return {
    currentPrice: goldData.summary.currentPrice,
    currentPriceFormatted: `₹${goldData.summary.currentPrice.toLocaleString('en-IN')}`,
    currentMonth: goldData.summary.currentMonth,
    yearToDateChange: goldData.summary.yearToDateChange,
    yearToDateChangePercent: goldData.summary.yearToDateChangePercent,
    yearHigh: goldData.summary.yearHigh,
    yearLow: goldData.summary.yearLow,
    priceHistory,
    unit: goldData.metadata.unit,
    lastUpdated: goldData.metadata.lastUpdated,
    insights: goldData.insights
  };
};

/**
 * Get price change between two months
 * @param {string} startMonth - Starting month name
 * @param {string} endMonth - Ending month name
 * @returns {Object} Price change data
 */
export const getPriceChange = (startMonth, endMonth) => {
  const monthlyData = goldData.yearlyData['2025'];
  
  const start = monthlyData.find(m => m.month === startMonth);
  const end = monthlyData.find(m => m.month === endMonth);
  
  if (!start || !end) return null;
  
  const change = end.price - start.price;
  const changePercent = ((change / start.price) * 100).toFixed(2);
  
  return {
    startPrice: start.price,
    endPrice: end.price,
    change,
    changePercent: parseFloat(changePercent),
    isPositive: change > 0
  };
};

/**
 * Get current gold price
 * @returns {Object} Current price info
 */
export const getCurrentGoldPrice = () => {
  return {
    price: goldData.summary.currentPrice,
    priceFormatted: `₹${goldData.summary.currentPrice.toLocaleString('en-IN')}`,
    perGram: Math.round(goldData.summary.currentPrice / 10),
    perGramFormatted: `₹${Math.round(goldData.summary.currentPrice / 10).toLocaleString('en-IN')}`,
    unit: goldData.metadata.unit,
    lastUpdated: goldData.metadata.lastUpdated
  };
};

/**
 * Get year-to-date statistics
 * @returns {Object} YTD stats
 */
export const getYearToDateStats = () => {
  const monthlyData = goldData.yearlyData['2025'];
  const janPrice = monthlyData[0].price;
  const currentPrice = goldData.summary.currentPrice;
  
  return {
    startPrice: janPrice,
    currentPrice: currentPrice,
    change: currentPrice - janPrice,
    changePercent: goldData.summary.yearToDateChangePercent,
    high: goldData.summary.yearHigh,
    low: goldData.summary.yearLow,
    volatility: ((goldData.summary.yearHigh - goldData.summary.yearLow) / goldData.summary.yearLow * 100).toFixed(2)
  };
};

export default {
  getGoldTrendData,
  getPriceChange,
  getCurrentGoldPrice,
  getYearToDateStats
};

