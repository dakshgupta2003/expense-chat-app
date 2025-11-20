import { Send, Mic, MicOff } from 'lucide-react';
import { useState, useEffect } from 'react';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';

const ChatInput = ({ onSendMessage, disabled = false }) => {
  const [message, setMessage] = useState('');
  const [language, setLanguage] = useState('hi-IN'); // Hindi by default

  // Speech recognition hook
  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition,
    isMicrophoneAvailable
  } = useSpeechRecognition();

  // Update message when transcript changes
  useEffect(() => {
    if (transcript) {
      setMessage(transcript);
    }
  }, [transcript]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (message.trim() && !disabled) {
      // Mark message as coming from speech if it was transcribed
      const finalMessage = transcript ? `[SPEECH:${language}] ${message.trim()}` : message.trim();
      onSendMessage(finalMessage);
      setMessage('');
      resetTranscript();
    }
  };

  // Start/Stop listening
  const toggleListening = () => {
    if (listening) {
      SpeechRecognition.stopListening();
    } else {
      resetTranscript();
      setMessage(''); // Clear existing text
      SpeechRecognition.startListening({ 
        language: language,
        continuous: false // Stop after user finishes speaking
      });
    }
  };

  // Toggle language between Hindi and English
  const toggleLanguage = () => {
    setLanguage(prev => prev === 'hi-IN' ? 'en-IN' : 'hi-IN');
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 bg-white border-t border-gray-200">
      {/* Language Selector & Status Bar */}
      <div className="flex items-center justify-between mb-2 max-w-2xl mx-auto">
        <button
          type="button"
          onClick={toggleLanguage}
          className="text-xs text-gray-600 hover:text-gray-800 font-medium px-2 py-1 rounded-md hover:bg-gray-100 transition-colors"
          disabled={disabled || listening}
        >
          🌐 {language === 'hi-IN' ? '🇮🇳 हिंदी' : '🇬🇧 English'}
        </button>
        
        {listening && (
          <span className="text-xs text-red-600 animate-pulse flex items-center gap-1.5 font-medium">
            <span className="w-2 h-2 bg-red-600 rounded-full"></span>
            Listening...
          </span>
        )}
        
        {!browserSupportsSpeechRecognition && (
          <span className="text-xs text-orange-600">
            ⚠️ Voice input not supported. Use Chrome.
          </span>
        )}
      </div>

      {/* Input Container */}
      <div className="flex items-center gap-2 max-w-2xl mx-auto">
        {/* Microphone Button */}
        <button
          type="button"
          onClick={toggleListening}
          disabled={disabled || !browserSupportsSpeechRecognition || !isMicrophoneAvailable}
          className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
            listening
              ? 'bg-red-500 text-white animate-pulse shadow-lg'
              : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
          } ${
            (!browserSupportsSpeechRecognition || !isMicrophoneAvailable || disabled) 
              ? 'opacity-50 cursor-not-allowed' 
              : 'hover:shadow-md'
          }`}
          title={
            !browserSupportsSpeechRecognition 
              ? 'Speech recognition not supported. Use Chrome browser.' 
              : !isMicrophoneAvailable
              ? 'Microphone not available. Check permissions.'
              : listening 
              ? 'Stop recording' 
              : 'Start voice input'
          }
        >
          {listening ? <MicOff size={20} /> : <Mic size={20} />}
        </button>

        {/* Text Input */}
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          disabled={disabled}
          placeholder={
            listening 
              ? "🎙️ Listening..." 
              : disabled 
              ? "Waiting for response..." 
              : "Type or speak your message..."
          }
          className="flex-1 px-4 py-3 bg-gray-100 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        />

        {/* Send Button */}
        <button
          type="submit"
          disabled={!message.trim() || disabled}
          className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-full flex items-center justify-center hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {disabled ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <Send className="w-5 h-5" />
          )}
        </button>
      </div>
    </form>
  );
};

export default ChatInput;

