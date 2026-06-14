import React from 'react';

export default function TypingIndicator() {
  return (
    <div className="flex items-center gap-1 bg-[#111916] border-l-2 border-[#00C853] p-3 rounded-2xl rounded-tl-sm max-w-[80px] self-start mb-4 shadow-sm animate-pulse">
      <span className="w-1.5 h-1.5 bg-[#00C853] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
      <span className="w-1.5 h-1.5 bg-[#00C853] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
      <span className="w-1.5 h-1.5 bg-[#00C853] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
    </div>
  );
}
