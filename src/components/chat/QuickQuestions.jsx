import { useState } from 'react';
import { sipInstructions } from '../../data/sipInstructions';

const QuickQuestions = ({ onQuestionClick }) => {
  const [activeQuestion, setActiveQuestion] = useState(null);

  const quickQuestions = [
    {
      id: 'paytm-gold-sip',
      text: 'How can I start SIP in Paytm Gold?',
      type: 'instructions',
      instructionKey: 'paytmGoldSIP'
    },
    {
      id: 'paytm-money-daily-sip',
      text: 'What is the process to start Daily SIP with Paytm Money?',
      type: 'instructions',
      instructionKey: 'paytmMoneySIP'
    }
  ];

  const handleClick = (question) => {
    setActiveQuestion(question.id);
    
    // If it's an instruction-type question, dispatch event with instructions
    if (question.type === 'instructions' && question.instructionKey) {
      const instructions = sipInstructions[question.instructionKey];
      const event = new CustomEvent('showSIPInstructions', {
        detail: {
          title: instructions.title,
          instructions: instructions
        }
      });
      window.dispatchEvent(event);
    } else {
      // For other questions, use the normal query flow
      onQuestionClick(question.query);
    }
  };

  return (
    <div className="px-4 py-2 bg-white border-t border-gray-200">
      <p className="text-xs font-semibold text-gray-700 mb-2">Quick questions:</p>
      <div className="flex gap-1.5">
        {quickQuestions.map((question) => (
          <button
            key={question.id}
            onClick={() => handleClick(question)}
            className={`flex-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all text-left ${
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

