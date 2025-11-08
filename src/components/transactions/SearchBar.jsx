import { Search, SlidersHorizontal } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState } from 'react';

const SearchBar = () => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <motion.div 
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
      className="px-4 py-4 bg-white"
    >
      <div className="flex items-center gap-3">
        {/* Search Input */}
        <motion.div 
          className="flex-1 relative"
          animate={{ scale: isFocused ? 1.02 : 1 }}
          transition={{ duration: 0.2 }}
        >
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search your payments"
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            className="w-full pl-10 pr-4 py-3 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-blue-400 focus:shadow-lg transition-all"
          />
        </motion.div>

        {/* Filter Button */}
        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="flex items-center gap-2 px-4 py-3 text-blue-500 hover:bg-blue-50 rounded-xl transition-colors font-medium"
        >
          <SlidersHorizontal className="w-5 h-5" />
          <span>Filter</span>
        </motion.button>
      </div>
    </motion.div>
  );
};

export default SearchBar;

