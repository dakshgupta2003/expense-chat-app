/**
 * Simple markdown renderer for chatbot messages
 * Supports: **bold**, line breaks, bullet points, headings (###, ##, #)
 */
export const renderMarkdown = (text) => {
  if (!text) return '';
  
  console.log('Rendering markdown:', text);
  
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
          
          // Check for headings using regex to be more flexible
          const headingMatch = trimmedLine.match(/^(#{1,6})\s+(.+)$/);
          if (headingMatch) {
            const level = headingMatch[1].length;
            const content = headingMatch[2];
            
            const headingStyles = {
              1: 'text-xl font-bold text-gray-900',
              2: 'text-lg font-bold text-gray-900',
              3: 'text-base font-bold text-gray-900',
              4: 'text-sm font-semibold text-gray-800',
              5: 'text-sm font-semibold text-gray-700',
              6: 'text-xs font-semibold text-gray-700'
            };
            
            return (
              <div key={lIndex} className={`${headingStyles[level] || headingStyles[3]} mt-2 mb-1`}>
                {renderBold(content)}
              </div>
            );
          }
          
          // Check if it's a bullet point
          if (trimmedLine.startsWith('- ') || trimmedLine.startsWith('• ')) {
            const content = trimmedLine.startsWith('- ') ? trimmedLine.substring(2) : trimmedLine.substring(2);
            return (
              <div key={lIndex} className="flex items-start gap-2 ml-2">
                <span className="text-gray-600 mt-1">•</span>
                <span>{renderBold(content)}</span>
              </div>
            );
          }
          
          // Handle edge case: headings without space (e.g., "####:")
          if (/^#{1,6}[:\s]/.test(trimmedLine)) {
            const hashCount = trimmedLine.match(/^#+/)[0].length;
            const content = trimmedLine.substring(hashCount).replace(/^[:\s]+/, '');
            const sizeClass = {
              1: 'text-xl',
              2: 'text-lg', 
              3: 'text-base',
              4: 'text-sm',
              5: 'text-sm',
              6: 'text-xs'
            }[hashCount] || 'text-base';
            
            return (
              <div key={lIndex} className={`${sizeClass} font-semibold text-gray-800 mt-2 mb-1`}>
                {renderBold(content)}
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
 * Render bold (**text**) and italic (*text*) text
 */
const renderBold = (text) => {
  const parts = [];
  let currentIndex = 0;
  
  // Match both bold (**text**) and italic (*text*)
  // Use a combined regex that handles both, prioritizing bold over italic
  const markdownRegex = /(\*\*(.+?)\*\*|\*(.+?)\*)/g;
  let match;
  
  while ((match = markdownRegex.exec(text)) !== null) {
    // Add text before the formatted text
    if (match.index > currentIndex) {
      parts.push(text.substring(currentIndex, match.index));
    }
    
    // Check if it's bold or italic
    if (match[0].startsWith('**')) {
      // Bold text
      parts.push(
        <strong key={match.index} className="font-semibold text-gray-900">
          {match[2]}
        </strong>
      );
    } else {
      // Italic text (single asterisk)
      parts.push(
        <em key={match.index} className="italic text-gray-800">
          {match[3]}
        </em>
      );
    }
    
    currentIndex = match.index + match[0].length;
  }
  
  // Add remaining text
  if (currentIndex < text.length) {
    parts.push(text.substring(currentIndex));
  }
  
  return parts.length > 0 ? <span>{parts}</span> : text;
};

