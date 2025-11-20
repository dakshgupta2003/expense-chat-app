import niftyData from '../data/nifty50Data.json';

/**
 * Get formatted Nifty 50 trend data for charts
 * @param {string} year - Year to fetch data for (default: '2025')
 * @returns {Object} Chart-ready Nifty 50 data
 */
export const getNifty50TrendData = (year = '2025') => {
  const monthlyData = niftyData.yearlyData[year];
  
  if (!monthlyData) {
    console.error(`No data found for year: ${year}`);
    return null;
  }
  
  // Transform data for line chart
  const priceHistory = monthlyData.map(item => ({
    month: item.month,
    monthShort: item.month.substring(0, 3),
    value: item.price,
    indexValue: item.price,
    valueFormatted: `₹${item.price.toLocaleString('en-IN')}`,
    date: item.date,
    notes: item.notes
  }));

  // Get year-specific comparison data
  const yearComparison = niftyData.historicalComparison[year];
  
  // Calculate year-specific stats
  const values = monthlyData.map(m => m.price);
  const yearHigh = Math.max(...values);
  const yearLow = Math.min(...values);
  const startValue = values[0];
  const endValue = values[values.length - 1];
  const yearChange = endValue - startValue;
  const yearChangePercent = ((yearChange / startValue) * 100).toFixed(2);

  return {
    year,
    currentValue: year === '2025' ? niftyData.summary.currentValue : endValue,
    currentValueFormatted: `₹${(year === '2025' ? niftyData.summary.currentValue : endValue).toLocaleString('en-IN')}`,
    currentMonth: year === '2025' ? niftyData.summary.currentMonth : 'December',
    yearToDateChange: year === '2025' ? niftyData.summary.yearToDateChange : yearChange,
    yearToDateChangePercent: year === '2025' ? niftyData.summary.yearToDateChangePercent : parseFloat(yearChangePercent),
    yearHigh,
    yearLow,
    priceHistory,
    unit: niftyData.metadata.unit,
    lastUpdated: niftyData.metadata.lastUpdated,
    insights: niftyData.insights,
    yearComparison
  };
};

/**
 * Get value change between two months
 * @param {string} startMonth - Starting month name
 * @param {string} endMonth - Ending month name
 * @returns {Object} Value change data
 */
export const getValueChange = (startMonth, endMonth) => {
  const monthlyData = niftyData.yearlyData['2025'];
  
  const start = monthlyData.find(m => m.month === startMonth);
  const end = monthlyData.find(m => m.month === endMonth);
  
  if (!start || !end) return null;
  
  const change = end.price - start.price;
  const changePercent = ((change / start.price) * 100).toFixed(2);
  
  return {
    startValue: start.price,
    endValue: end.price,
    change,
    changePercent: parseFloat(changePercent),
    isPositive: change > 0
  };
};

/**
 * Get current Nifty 50 value
 * @returns {Object} Current value info
 */
export const getCurrentNifty50Value = () => {
  return {
    value: niftyData.summary.currentValue,
    valueFormatted: `₹${niftyData.summary.currentValue.toLocaleString('en-IN')}`,
    unit: niftyData.metadata.unit,
    lastUpdated: niftyData.metadata.lastUpdated
  };
};

/**
 * Get year-to-date statistics
 * @returns {Object} YTD stats
 */
export const getYearToDateStats = () => {
  const monthlyData = niftyData.yearlyData['2025'];
  const janValue = monthlyData[0].price;
  const currentValue = niftyData.summary.currentValue;
  
  return {
    startValue: janValue,
    currentValue: currentValue,
    change: currentValue - janValue,
    changePercent: niftyData.summary.yearToDateChangePercent,
    high: niftyData.summary.yearHigh,
    low: niftyData.summary.yearLow,
    volatility: ((niftyData.summary.yearHigh - niftyData.summary.yearLow) / niftyData.summary.yearLow * 100).toFixed(2)
  };
};

/**
 * Calculate 1-year returns (from 12 months ago to current)
 * @returns {Object} Returns data
 */
export const getOneYearReturns = () => {
  const monthlyData2025 = niftyData.yearlyData['2025'];
  const monthlyData2024 = niftyData.yearlyData['2024'];
  
  // Get current value (November 2025)
  const currentValue = niftyData.summary.currentValue;
  
  // Get value from 12 months ago (November 2024)
  const valueOneYearAgo = monthlyData2024.find(m => m.month === 'November')?.price || monthlyData2024[monthlyData2024.length - 1].price;
  
  const returnAmount = currentValue - valueOneYearAgo;
  const returnPercentage = ((returnAmount / valueOneYearAgo) * 100).toFixed(2);
  
  return {
    currentValue: currentValue,
    valueOneYearAgo: valueOneYearAgo,
    returnAmount: returnAmount,
    returnPercentage: parseFloat(returnPercentage)
  };
};

export default {
  getNifty50TrendData,
  getValueChange,
  getCurrentNifty50Value,
  getYearToDateStats,
  getOneYearReturns
};

