import { ArrowLeft, MoreVertical } from 'lucide-react';
import { motion } from 'framer-motion';
import { formatCurrency } from '../../utils/formatters';

const Header = ({ balance }) => {
  return (
    <motion.header 
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5, type: 'spring', stiffness: 100 }}
      className="bg-gradient-to-r from-blue-400 to-blue-500 text-white px-4 py-3 sticky top-0 z-10 shadow-md backdrop-blur-sm"
    >
      <div className="flex items-center justify-between">
        {/* Left - Back Button */}
        <motion.button 
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="p-2 hover:bg-blue-500/50 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-6 h-6" />
        </motion.button>

        {/* Center - Title and Balance */}
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-semibold">Balance & History</h1>
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3, type: 'spring', stiffness: 200 }}
            className="bg-white text-blue-900 px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-lg"
          >
            <motion.span 
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="w-2 h-2 bg-yellow-400 rounded-full"
            />
            <span className="font-semibold text-sm">{formatCurrency(balance)}</span>
          </motion.div>
        </div>

        {/* Right - More Options */}
        <motion.button 
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="p-2 hover:bg-blue-500/50 rounded-lg transition-colors"
        >
          <MoreVertical className="w-6 h-6" />
        </motion.button>
      </div>
    </motion.header>
  );
};

export default Header;

