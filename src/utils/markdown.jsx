/**
 * Simple markdown renderer for chatbot messages
 * Supports: **bold**, line breaks, bullet points, headings (###, ##, #)
 */
export const renderMarkdown = (text) => {
  if (!text) return '';
  
  // Split by double newlines to create paragraphs
  const paragraphs = text.split(/\n\n+/);
  
  return paragraphs.map((paragraph, pIndex) => {
    // Split by single newlines for line breaks
    const lines = paragraph.split('\n').filter(line => line.trim() !== '');
    
    if (lines.length === 0) return null;
    
    return (
      <div key={pIndex} className={pIndex > 0 ? 'mt-3' : ''}>
        {lines.map((line, lIndex) => {
          const trimmedLine = line.trim();
          
          // Check for headings (###, ##, #)
          if (trimmedLine.startsWith('### ')) {
            const content = trimmedLine.substring(4);
            return (
              <h3 key={lIndex} className="text-base font-bold text-gray-900 mt-2 mb-1">
                {renderBold(content)}
              </h3>
            );
          }
          if (trimmedLine.startsWith('## ')) {
            const content = trimmedLine.substring(3);
            return (
              <h2 key={lIndex} className="text-lg font-bold text-gray-900 mt-2 mb-1">
                {renderBold(content)}
              </h2>
            );
          }
          if (trimmedLine.startsWith('# ')) {
            const content = trimmedLine.substring(2);
            return (
              <h1 key={lIndex} className="text-xl font-bold text-gray-900 mt-2 mb-1">
                {renderBold(content)}
              </h1>
            );
          }
          
          // Check if it's a bullet point
          if (trimmedLine.startsWith('- ')) {
            const content = trimmedLine.substring(2);
            return (
              <div key={lIndex} className="flex items-start gap-2 ml-2">
                <span className="text-gray-600 mt-1">•</span>
                <span>{renderBold(content)}</span>
              </div>
            );
          }
          
          // Regular line with bold support
          return (
            <div key={lIndex} className={lIndex > 0 ? 'mt-1' : ''}>
              {renderBold(line)}
            </div>
          );
        })}
      </div>
    );
  }).filter(Boolean);
};

/**
 * Render bold text (**text**)
 */
const renderBold = (text) => {
  const parts = [];
  let currentIndex = 0;
  const boldRegex = /\*\*(.+?)\*\*/g;
  let match;
  
  while ((match = boldRegex.exec(text)) !== null) {
    // Add text before the bold
    if (match.index > currentIndex) {
      parts.push(text.substring(currentIndex, match.index));
    }
    
    // Add bold text
    parts.push(
      <strong key={match.index} className="font-semibold text-gray-900">
        {match[1]}
      </strong>
    );
    
    currentIndex = match.index + match[0].length;
  }
  
  // Add remaining text
  if (currentIndex < text.length) {
    parts.push(text.substring(currentIndex));
  }
  
  return parts.length > 0 ? <span>{parts}</span> : text;
};

