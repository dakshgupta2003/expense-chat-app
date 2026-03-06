import { useEffect, useRef, useCallback } from 'react';
import TransactionItem from './TransactionItem';

const TransactionList = ({ transactions, onMonthChange }) => {
  const observerRefs = useRef({});
  const containerRef = useRef(null);
  const lastMonthRef = useRef(null);
  
  // Sort transactions by date - newest first
  const sortedTransactions = [...transactions].sort((a, b) => {
    return b.txnDate - a.txnDate;
  });

  // Group transactions by month
  const groupByMonth = (transactions) => {
    const groups = {};
    
    transactions.forEach(txn => {
      const date = new Date(txn.txnDate);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const monthName = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      
      if (!groups[monthKey]) {
        groups[monthKey] = {
          monthKey,
          monthName,
          transactions: [],
          totalSpent: 0
        };
      }
      
      groups[monthKey].transactions.push(txn);
      
      // Calculate spending (txnIndicator 2 = debit, type 'debit')
      if (txn.txnIndicator === 2 || txn.type === 'debit') {
        // Use rawAmount (in paisa) if available, otherwise use amount
        const amountToAdd = txn.rawAmount ? (txn.rawAmount / 100) : Math.abs(txn.amount);
        groups[monthKey].totalSpent += amountToAdd;
      }
    });
    
    // Convert to array and sort by date (newest first)
    return Object.values(groups).sort((a, b) => b.monthKey.localeCompare(a.monthKey));
  };

  const monthGroups = groupByMonth(sortedTransactions);

  // Function to find which month is currently at the top of viewport
  const checkVisibleMonth = useCallback(() => {
    if (!onMonthChange || monthGroups.length === 0) return;

    const headerOffset = 150; // Offset for sticky header
    let currentMonth = null;
    let minDistance = Infinity;

    // Check each month marker's position
    Object.entries(observerRefs.current).forEach(([monthKey, element]) => {
      if (!element) return;

      const rect = element.getBoundingClientRect();
      // Check if this marker is near or past the top (accounting for header)
      const distanceFromTop = Math.abs(rect.top - headerOffset);

      // If this element is above or near the threshold and closest
      if (rect.top <= headerOffset && distanceFromTop < minDistance) {
        minDistance = distanceFromTop;
        currentMonth = monthKey;
      }
    });

    // If we found a month and it's different from the last one
    if (currentMonth && currentMonth !== lastMonthRef.current) {
      const monthData = monthGroups.find(g => g.monthKey === currentMonth);
      if (monthData) {
        console.log('Month changed to:', monthData.monthName, 'Total spent:', monthData.totalSpent);
        lastMonthRef.current = currentMonth;
        onMonthChange({
          month: monthData.monthName,
          totalSpent: monthData.totalSpent
        });
      }
    }
  }, [monthGroups, onMonthChange]);

  // Set up scroll listener
  useEffect(() => {
    // Check on mount
    checkVisibleMonth();

    // Check on scroll
    const handleScroll = () => {
      requestAnimationFrame(checkVisibleMonth);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [checkVisibleMonth]);

  return (
    <div className="bg-white" ref={containerRef}>
      {monthGroups.map((group, index) => (
        <div key={group.monthKey} className="relative">
          {/* Month Marker for scroll detection - positioned at the very top of this month's section */}
          <div
            ref={(el) => (observerRefs.current[group.monthKey] = el)}
            data-month-key={group.monthKey}
            className="absolute top-0 left-0 w-full h-1"
            style={{ pointerEvents: 'none' }}
          />
          
          {/* Transaction Items */}
          <div className="divide-y divide-gray-100">
            {group.transactions.map((transaction) => (
              <TransactionItem key={transaction.id} transaction={transaction} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default TransactionList;

