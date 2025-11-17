import { ChevronRight, MessageCircle } from 'lucide-react';

const ChatSection = ({ onClick }) => {
  return (
    <div className="px-4 py-3">
      <button
        onClick={onClick}
        className="w-full bg-blue-500 text-white rounded-2xl p-4 flex items-center justify-between"
      >
        {/* Left side - Icon and Text */}
        <div className="flex items-center gap-3">
          {/* Chat Icon */}
          <div className="bg-white bg-opacity-20 p-3 rounded-full">
            <MessageCircle size={28} className="text-white" strokeWidth={2} />
          </div>

          {/* Text */}
          <div className="text-left">
            <h3 className="text-lg font-semibold">Talk to your spends</h3>
            <p className="text-xs opacity-80">Talk to your spends</p>
          </div>
        </div>

        {/* Right side - Arrow */}
        <ChevronRight size={24} className="text-white opacity-80" strokeWidth={2} />
      </button>
    </div>
  );
};

export default ChatSection;

