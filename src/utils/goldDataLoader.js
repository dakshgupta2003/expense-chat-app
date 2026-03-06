import goldData from '../data/goldPriceData.json';

/**
 * Get formatted gold trend data for charts
 * @param {string} year - Year to fetch data for (default: '2025')
 * @returns {Object} Chart-ready gold price data
 */
export const getGoldTrendData = (year = '2025') => {
  const monthlyData = goldData.yearlyData[year];
  
  if (!monthlyData) {
    console.error(`No data found for year: ${year}`);
    return null;
  }
  
  // Transform data for line chart
  const priceHistory = monthlyData.map(item => ({
    month: item.month,
    monthShort: item.month.substring(0, 3),
    price: item.price,
    priceFormatted: `₹${(item.price / 1000).toFixed(1)}k`,
    date: item.date,
    notes: item.notes
  }));

  // Get year-specific comparison data
  const yearComparison = goldData.historicalComparison[year];
  
  // Calculate year-specific stats
  const prices = monthlyData.map(m => m.price);
  const yearHigh = Math.max(...prices);
  const yearLow = Math.min(...prices);
  const startPrice = prices[0];
  const endPrice = prices[prices.length - 1];
  const yearChange = endPrice - startPrice;
  const yearChangePercent = ((yearChange / startPrice) * 100).toFixed(2);

  return {
    year,
    currentPrice: year === '2025' ? goldData.summary.currentPrice : endPrice,
    currentPriceFormatted: `₹${(year === '2025' ? goldData.summary.currentPrice : endPrice).toLocaleString('en-IN')}`,
    currentMonth: year === '2025' ? goldData.summary.currentMonth : 'December',
    yearToDateChange: year === '2025' ? goldData.summary.yearToDateChange : yearChange,
    yearToDateChangePercent: year === '2025' ? goldData.summary.yearToDateChangePercent : parseFloat(yearChangePercent),
    yearHigh,
    yearLow,
    priceHistory,
    unit: goldData.metadata.unit,
    lastUpdated: goldData.metadata.lastUpdated,
    insights: goldData.insights,
    yearComparison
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

