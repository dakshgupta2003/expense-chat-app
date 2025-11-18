import monthlyData from '../../monthly_expense_analysis.json';

/**
 * Get the current month key (e.g., "november_2025")
 */
const getCurrentMonthKey = () => {
  const date = new Date();
  const month = date.toLocaleString('en-US', { month: 'long' }).toLowerCase();
  const year = date.getFullYear();
  return `${month}_${year}`;
};

/**
 * Load current month's spending data from the JSON file
 * Returns data in the format expected by SpendingDonutChart
 */
export const loadCurrentMonthSpending = () => {
  try {
    const currentMonthKey = getCurrentMonthKey();
    const monthData = monthlyData.monthly_data[currentMonthKey];
    
    if (!monthData) {
      console.warn(`No data found for ${currentMonthKey}, falling back to available months`);
      // Fallback to the first available month
      const availableMonths = Object.keys(monthlyData.monthly_data);
      if (availableMonths.length === 0) {
        return { categorySpending: {}, totalSpending: 0, categoryReceived: {}, totalReceived: 0 };
      }
      const fallbackMonthData = monthlyData.monthly_data[availableMonths[0]];
      return transformMonthData(fallbackMonthData);
    }
    
    return transformMonthData(monthData);
  } catch (error) {
    console.error('Error loading monthly data:', error);
    return { categorySpending: {}, totalSpending: 0, categoryReceived: {}, totalReceived: 0 };
  }
};

/**
 * Load a specific month's spending data
 * @param {string} monthKey - e.g., "november_2025"
 */
export const loadMonthSpending = (monthKey) => {
  try {
    const monthData = monthlyData.monthly_data[monthKey];
    
    if (!monthData) {
      console.warn(`No data found for ${monthKey}`);
      return { categorySpending: {}, totalSpending: 0, categoryReceived: {}, totalReceived: 0 };
    }
    
    return transformMonthData(monthData);
  } catch (error) {
    console.error('Error loading monthly data:', error);
    return { categorySpending: {}, totalSpending: 0, categoryReceived: {}, totalReceived: 0 };
  }
};

/**
 * Transform month data from JSON format to chart format
 * Input: { spending_by_tag: { "💵 Money Transfer": { amount: 16143, percentage: 80.73 } } }
 * Output: { categorySpending: { "Money Transfer": 16143 }, totalSpending: 19995, categoryReceived: {...}, totalReceived: 40270 }
 */
const transformMonthData = (monthData) => {
  const categorySpending = {};
  const categoryReceived = {};
  
  // Transform spending_by_tag to categorySpending format
  Object.entries(monthData.spending_by_tag || {}).forEach(([key, value]) => {
    // Remove emoji from the start and clean up category name
    const cleanName = key.replace(/^[\u{1F000}-\u{1F9FF}][\u{FE00}-\u{FEFF}]?\s*/gu, '').trim();
    
    // Map to more readable names or keep original if not in map
    const nameMap = {
      'Money Transfer': 'Money Transfer',
      'Transfers': 'Money Transfer',
      'Self-Transfer': 'Self Transfer',
      'Money Received': 'Money Received',
      'Groceries': 'Groceries',
      'Food': 'Food',
      'Shopping': 'Shopping',
      'Travel': 'Travel',
      'Medical': 'Healthcare',
      'Miscellaneous': 'Miscellaneous',
      'Services': 'Services',
      'Bill Payments': 'Bills',
      'Education': 'Education',
      'Taxi': 'Transport',
      'Automatic Payment': 'Auto Payment'
    };
    
    // Use mapped name if exists, otherwise use the cleaned name
    const displayName = nameMap[cleanName] || cleanName;
    
    categorySpending[displayName] = value.amount;
  });
  
  // Transform received_by_tag to categoryReceived format
  Object.entries(monthData.received_by_tag || {}).forEach(([key, value]) => {
    // Remove emoji from the start and clean up category name
    const cleanName = key.replace(/^[\u{1F000}-\u{1F9FF}][\u{FE00}-\u{FEFF}]?\s*/gu, '').trim();
    
    // Map to more readable names
    const nameMap = {
      'Money Received': 'Money Received',
      'Self-Transfer': 'Self Transfer',
      'Groceries': 'Groceries',
      'Food': 'Food',
      'Shopping': 'Shopping Refund',
      'Travel': 'Travel',
      'Medical': 'Healthcare'
    };
    
    const displayName = nameMap[cleanName] || cleanName;
    categoryReceived[displayName] = value.amount;
  });
  
  // Use the totals from the JSON file
  const totalSpending = monthData.summary.total_spent.amount;
  const totalReceived = monthData.summary.total_received.amount;
  
  console.log('Transformed category spending:', categorySpending);
  console.log('Transformed category received:', categoryReceived);
  console.log('Total spending from JSON:', totalSpending);
  console.log('Total received from JSON:', totalReceived);
  
  return {
    categorySpending,
    totalSpending,
    categoryReceived,
    totalReceived
  };
};

/**
 * Get list of available months
 */
export const getAvailableMonths = () => {
  try {
    return Object.keys(monthlyData.monthly_data || {});
  } catch (error) {
    console.error('Error getting available months:', error);
    return [];
  }
};

/**
 * Get formatted month name from key
 * @param {string} monthKey - e.g., "november_2025"
 * @returns {string} - e.g., "November 2025"
 */
export const formatMonthName = (monthKey) => {
  const [month, year] = monthKey.split('_');
  return `${month.charAt(0).toUpperCase() + month.slice(1)} ${year}`;
};

