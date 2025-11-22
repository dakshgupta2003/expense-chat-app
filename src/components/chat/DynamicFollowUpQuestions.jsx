import { MessageCircle } from 'lucide-react';

/**
 * Dynamic Follow-Up Questions Component
 * Displays context-aware follow-up questions after each AI response
 */
const DynamicFollowUpQuestions = ({ questions, onQuestionClick }) => {
  if (!questions || questions.length === 0) {
    return null;
  }

  return (
    <div className="mt-3 space-y-1.5">
      <div className="flex items-center gap-1.5 mb-2">
        <MessageCircle className="w-3.5 h-3.5 text-blue-600" />
        <span className="text-xs font-semibold text-gray-700">Quick questions:</span>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
        {questions.map((question, index) => (
          <button
            key={index}
            onClick={() => onQuestionClick(question)}
            className="text-left px-3 py-1.5 bg-gradient-to-r from-blue-50 to-indigo-50 hover:from-blue-100 hover:to-indigo-100 border border-blue-200 hover:border-blue-300 rounded-lg text-xs text-blue-700 hover:text-blue-900 transition-all duration-200 shadow-sm hover:shadow-md"
          >
            {question}
          </button>
        ))}
      </div>
    </div>
  );
};

export default DynamicFollowUpQuestions;

