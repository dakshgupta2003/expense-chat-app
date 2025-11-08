import { format, isToday, isYesterday } from 'date-fns';

/**
 * Format currency in Indian Rupee format
 */
export const formatCurrency = (amount) => {
  const absAmount = Math.abs(amount);
  return `₹${absAmount.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
};

/**
 * Format date to human-readable format
 */
export const formatDate = (dateString) => {
  const date = new Date(dateString);
  
  if (isToday(date)) {
    return `Today, ${format(date, 'hh:mm a')}`;
  }
  
  if (isYesterday(date)) {
    return `Yesterday, ${format(date, 'hh:mm a')}`;
  }
  
  return format(date, 'dd MMM, hh:mm a');
};

/**
 * Calculate total spent from transactions
 */
export const calculateTotal = (transactions) => {
  return transactions.reduce((sum, transaction) => sum + Math.abs(transaction.amount), 0);
};

