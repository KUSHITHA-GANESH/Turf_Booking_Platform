import React from 'react';

export default function QuickReplies({ replies, onSelect }) {
  if (!replies || replies.length === 0) return null;

  return (
    <div className="flex gap-2 overflow-x-auto no-scrollbar py-2 px-3 border-t border-[#00C853]/10 bg-[#0A0F0D] flex-shrink-0">
      {replies.map((reply, index) => (
        <button
          key={index}
          onClick={() => onSelect(reply)}
          className="px-3.5 py-1.5 rounded-full border border-[#00C853]/30 hover:border-[#00C853] bg-[#00C853]/5 hover:bg-[#00C853]/15 text-[#00C853] hover:text-[#00E562] text-xs font-medium uppercase font-sans tracking-wide transition-all duration-200 cursor-pointer flex-shrink-0 shadow-sm active:scale-95"
        >
          {reply}
        </button>
      ))}
    </div>
  );
}
