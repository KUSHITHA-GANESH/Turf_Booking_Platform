import { MessageCircle } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import ChatWindow from './ChatWindow';
import { useTurfBot } from '../../hooks/useTurfBot';

export default function AdminBot() {
  // Admin bot does not need location guard because ChatbotRouter ensures it's only rendered on /admin paths.
  const {
    isOpen,
    isMinimized,
    unreadCount,
    messages,
    quickReplies,
    isLoading,
    statusMessage,
    openChat,
    closeChat,
    minimizeChat,
    sendMessage,
    handlePickSlot,
    handleRegisterTournament,
    handleConfirmPrompt,
    clearChat
  } = useTurfBot();

  // Determine visibility of the chat window
  const isWindowVisible = isOpen && !isMinimized;

  return (
    <>
      {/* Floating Widget Button */}
      {(!isOpen || isMinimized) && (
        <button
          onClick={openChat}
          className="fixed bottom-[85px] right-6 w-[52px] h-[52px] rounded-full bg-[#185FA5] hover:bg-[#1A6FB8] text-white shadow-lg shadow-[#185FA5]/25 flex items-center justify-center cursor-pointer transition-all duration-300 hover:scale-105 active:scale-95 z-[999]"
          aria-label="Open AdminBot"
          id="adminbot-float-btn"
        >
          <MessageCircle className="w-6 h-6 text-white" />
          {/* Online Indicator */}
          <span className="absolute top-0 right-0 w-3.5 h-3.5 bg-blue-500 border-2 border-[#0A0F0D] rounded-full" />
          <span className="absolute top-0 right-0 w-3.5 h-3.5 bg-blue-400 border-2 border-[#0A0F0D] rounded-full animate-ping" />
          {/* Unread Badge */}
          {unreadCount > 0 && (
            <span className="absolute -top-1.5 -left-1.5 px-2 py-0.5 bg-rose-500 text-white font-mono text-[9px] font-black rounded-full shadow-md animate-pulse">
              {unreadCount}
            </span>
          )}
        </button>
      )}

      {/* Chat window panel */}
      {isWindowVisible && (
        <ChatWindow
          isOpen={isWindowVisible}
          onClose={closeChat}
          onMinimize={minimizeChat}
          onClearChat={clearChat}
          messages={messages}
          quickReplies={quickReplies}
          isLoading={isLoading}
          statusMessage={statusMessage}
          onSendMessage={sendMessage}
          onPickSlot={handlePickSlot}
          onRegisterTournament={handleRegisterTournament}
          onConfirmPrompt={handleConfirmPrompt}
        />
      )}
    </>
  );
}
