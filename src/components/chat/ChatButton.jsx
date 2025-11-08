import { MessageCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const ChatButton = ({ onClick }) => {
  return (
    <motion.button
      onClick={onClick}
      className="fixed bottom-6 right-6 bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-4 rounded-full shadow-lg hover:shadow-xl transition-all flex items-center gap-3 font-semibold group z-50"
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      initial={{ opacity: 0, y: 100 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
    >
      <MessageCircle className="w-6 h-6 group-hover:rotate-12 transition-transform" />
      <span>Talk to your spends</span>
    </motion.button>
  );
};

export default ChatButton;

