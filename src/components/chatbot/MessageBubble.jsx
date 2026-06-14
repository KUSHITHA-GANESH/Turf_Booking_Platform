import React from 'react';
import SlotCard from './SlotCard';
import BookingCard from './BookingCard';
import TournamentCard from './TournamentCard';

export default function MessageBubble({ message, onPickSlot, onRegisterTournament, onConfirmPrompt }) {
  const isBot = message.role === 'assistant';
  const timestamp = message.timestamp
    ? new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  // Custom Confirm Prompt Card type
  const renderConfirmPrompt = () => {
    const promptData = message.data || {};
    return (
      <div className="w-full max-w-[260px] bg-[#0A0F0D] border border-amber-500/30 rounded-2xl p-4 flex flex-col gap-3 text-slate-200">
        <span className="font-bold text-amber-400 font-sans tracking-wide uppercase text-[10px]">
          ⚠️ Confirm Action
        </span>
        <p className="text-[11px] font-sans text-slate-300">
          {message.content || "Are you sure you want to proceed?"}
        </p>
        <div className="flex gap-2 font-sans text-[10px]">
          <button
            onClick={() => onConfirmPrompt(true, promptData)}
            className="flex-1 py-2 bg-[#00C853] hover:bg-[#00E562] text-black font-extrabold uppercase rounded-xl transition-all active:scale-95 cursor-pointer text-center"
          >
            Confirm
          </button>
          <button
            onClick={() => onConfirmPrompt(false, promptData)}
            className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold uppercase rounded-xl transition-all active:scale-95 cursor-pointer text-center border border-slate-700"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className={`flex w-full gap-2 mb-4 ${isBot ? 'justify-start' : 'justify-end'}`}>
      {/* Bot Avatar Icon */}
      {isBot && (
        <div className="w-8 h-8 rounded-full bg-[#111916] border border-[#00C853]/30 flex items-center justify-center flex-shrink-0 select-none shadow-sm animate-bounce-subtle">
          <span className="text-sm">⚽</span>
        </div>
      )}

      {/* Bubble Content Area */}
      <div className="flex flex-col max-w-[75%] gap-1">
        {/* Render standard text bubble if message content exists and not standard prompt card */}
        {message.content && message.messageType !== 'confirm_prompt' && (
          <div
            className={`px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm font-sans whitespace-pre-wrap ${
              isBot
                ? 'bg-[#111916] border-l-2 border-[#00C853] text-[#E8F5E9] rounded-tl-sm'
                : 'bg-[#00C853] text-black rounded-tr-sm font-medium'
            }`}
          >
            {message.content}
          </div>
        )}

        {/* Render Custom Cards if relevant */}
        {isBot && message.messageType === 'slot_card' && (
          <SlotCard data={message.data} onPickSlot={onPickSlot} />
        )}

        {isBot && message.messageType === 'booking_card' && (
          <BookingCard data={message.data} />
        )}

        {isBot && message.messageType === 'tournament_card' && (
          <TournamentCard data={message.data} onRegister={onRegisterTournament} />
        )}

        {isBot && message.messageType === 'confirm_prompt' && (
          renderConfirmPrompt()
        )}

        {/* Timestamp */}
        <span className={`text-[10px] text-slate-500 font-mono tracking-wider mt-0.5 ${!isBot ? 'text-right' : 'text-left'}`}>
          {timestamp}
        </span>
      </div>
    </div>
  );
}
