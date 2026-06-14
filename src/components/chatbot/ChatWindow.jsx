import React, { useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { X, Minus, Send, MessageCircle, Trash2 } from 'lucide-react';
import MessageBubble from './MessageBubble';
import QuickReplies from './QuickReplies';
import TypingIndicator from './TypingIndicator';

export default function ChatWindow({
  isOpen,
  onClose,
  onMinimize,
  onClearChat,
  messages,
  quickReplies,
  isLoading,
  statusMessage,
  onSendMessage,
  onPickSlot,
  onRegisterTournament,
  onConfirmPrompt
}) {
  const [inputVal, setInputVal] = React.useState('');
  const messagesEndRef = useRef(null);

  // Scroll to bottom on new messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isLoading, statusMessage, isOpen]);

  // Adjust document body on mobile to push content up when chat is open
  useEffect(() => {
    if (window.innerWidth < 640) { // Mobile threshold
      if (isOpen) {
        document.body.style.paddingBottom = '85vh';
        document.body.style.transition = 'padding-bottom 0.3s ease';
      } else {
        document.body.style.paddingBottom = '0px';
      }
    }
    return () => {
      document.body.style.paddingBottom = '0px';
    };
  }, [isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputVal.trim()) return;
    onSendMessage(inputVal.trim());
    setInputVal('');
  };

  const handleQuickReplySelect = (text) => {
    onSendMessage(text);
  };

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ y: '100%', opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: '100%', opacity: 0 }}
      transition={{ type: 'spring', damping: 25, stiffness: 220 }}
      className="fixed bottom-0 sm:bottom-[90px] right-0 sm:right-6 w-full sm:w-[380px] h-[85vh] sm:h-[520px] bg-[#0A0F0D] border border-[#00C853]/20 sm:rounded-3xl rounded-t-3xl shadow-2xl flex flex-col overflow-hidden z-[1000] font-sans text-left"
    >
      {/* Header */}
      <div className="bg-[#111916] border-b border-[#00C853]/15 px-4 py-3 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[#00C853]/10 border border-[#00C853]/30 flex items-center justify-center select-none shadow-inner">
            <span className="text-sm animate-pulse">⚽</span>
          </div>
          <div className="flex flex-col text-left">
            <div className="flex items-center gap-1.5 leading-none">
              <h3 className="font-display text-xl uppercase tracking-wider text-white font-bold leading-none">
                TurfBot
              </h3>
              <span className="w-2 h-2 rounded-full bg-[#00C853] animate-ping" />
            </div>
            <span className="text-[10px] text-slate-400 font-medium mt-0.5">
              Typically replies instantly
            </span>
          </div>
        </div>
        
        {/* Header Controls */}
        <div className="flex items-center gap-2">
          {messages.length > 1 && (
            <button
              onClick={onClearChat}
              className="p-1 rounded-lg hover:bg-white/5 text-slate-400 hover:text-rose-500 transition-all cursor-pointer bg-transparent"
              title="Clear Chat"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onMinimize}
            className="p-1 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-all cursor-pointer bg-transparent"
            title="Minimize"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-all cursor-pointer bg-transparent"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto no-scrollbar p-4 bg-[#0A0F0D] flex flex-col">
        {messages.map((msg, index) => (
          <MessageBubble
            key={index}
            message={msg}
            onPickSlot={onPickSlot}
            onRegisterTournament={onRegisterTournament}
            onConfirmPrompt={onConfirmPrompt}
          />
        ))}

        {/* Status Indicator */}
        {statusMessage && (
          <div className="text-[10px] text-slate-500 font-mono tracking-wider mb-2 self-start pl-10 italic">
            ⚡ {statusMessage}
          </div>
        )}

        {/* Typing Bubble */}
        {isLoading && <TypingIndicator />}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Quick replies */}
      <QuickReplies replies={quickReplies} onSelect={handleQuickReplySelect} />

      {/* Input row */}
      <form
        onSubmit={handleSubmit}
        className="bg-[#111916] border-t border-[#00C853]/15 px-4 py-3.5 flex items-center gap-2 flex-shrink-0"
      >
        <input
          type="text"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 bg-[#0A0F0D] border border-[#00C853]/10 hover:border-[#00C853]/25 focus:border-[#00C853] outline-none text-slate-200 text-sm px-4 py-2.5 rounded-xl transition-all font-sans placeholder:text-slate-600"
        />
        <button
          type="submit"
          disabled={!inputVal.trim()}
          className={`w-10 h-10 rounded-full flex items-center justify-center transition-all cursor-pointer ${
            inputVal.trim()
              ? 'bg-[#00C853] hover:bg-[#00E562] text-black shadow-md shadow-[#00C853]/20 active:scale-90'
              : 'bg-slate-800 text-slate-600 border border-slate-700/50 cursor-not-allowed'
          }`}
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </motion.div>
  );
}
