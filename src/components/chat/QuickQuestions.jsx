import { useState } from 'react';

const QuickQuestions = ({ onQuestionClick }) => {
  const [activeQuestion, setActiveQuestion] = useState(null);

  const quickQuestions = [
    {
      id: 'paytm-gold-sip',
      text: 'How can I start SIP in Paytm Gold?',
      query: 'How can I start SIP in Paytm Gold?'
    },
    {
      id: 'paytm-money-daily-sip',
      text: 'What is the process to start Daily SIP with Paytm Money?',
      query: 'What is the process to start Daily SIP with Paytm Money?'
    }
  ];

  const handleClick = (question) => {
    setActiveQuestion(question.id);
    onQuestionClick(question.query);
  };

  return (
    <div className="px-4 py-3 bg-white border-t border-gray-200">
      <p className="text-xs font-semibold text-gray-700 mb-3">Quick questions:</p>
      <div className="flex gap-2">
        {quickQuestions.map((question) => (
          <button
            key={question.id}
            onClick={() => handleClick(question)}
            className={`flex-1 px-3 py-2.5 rounded-lg text-xs font-medium transition-all text-left ${
              activeQuestion === question.id
                ? 'bg-blue-600 text-white shadow-md'
                : 'bg-white text-blue-700 border-2 border-blue-600 hover:bg-blue-50'
            }`}
          >
            <span className="font-semibold">{question.text}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default QuickQuestions;

