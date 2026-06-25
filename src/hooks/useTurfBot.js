import { useState, useEffect, useCallback } from 'react';
import { useBookings } from '../context/BookingContext';
import { useTournaments } from '../context/TournamentContext';
import { streamChat } from '../services/chatApi';

const OPENING_MESSAGE = {
  role: 'assistant',
  content: "Hey! I'm TurfBot, your personal assistant at TurfZone Arena.\nI can book slots, check availability, register your team for tournaments, answer any questions about the turf, and more.\nWhat are you looking to do today?",
  timestamp: new Date().toISOString()
};

const INITIAL_QUICK_REPLIES = [
  "Book a Slot",
  "Check Availability",
  "View Tournaments",
  "Talk to Someone"
];

export function useTurfBot() {
  const { bookings, addBooking, cancelBooking } = useBookings();
  const { tournaments, registrations, addRegistration } = useTournaments();

  // Load chat history from session storage to keep state across page navigation
  const [messages, setMessages] = useState(() => {
    const saved = sessionStorage.getItem('tz_chat_messages');
    return saved ? JSON.parse(saved) : [OPENING_MESSAGE];
  });

  const [quickReplies, setQuickReplies] = useState(() => {
    const saved = sessionStorage.getItem('tz_chat_quick_replies');
    return saved ? JSON.parse(saved) : INITIAL_QUICK_REPLIES;
  });

  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  // Persist messages and quick replies in sessionStorage
  useEffect(() => {
    sessionStorage.setItem('tz_chat_messages', JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    sessionStorage.setItem('tz_chat_quick_replies', JSON.stringify(quickReplies));
  }, [quickReplies]);

  // Track unread messages
  useEffect(() => {
    if ((!isOpen || isMinimized) && messages.length > 1) {
      const lastMsg = messages[messages.length - 1];
      if (lastMsg.role === 'assistant') {
        setUnreadCount(prev => prev + 1);
      }
    }
  }, [messages, isOpen, isMinimized]);

  // Toggle open
  const openChat = useCallback(() => {
    setIsOpen(true);
    setIsMinimized(false);
    setUnreadCount(0);
  }, []);

  const closeChat = useCallback(() => {
    setIsOpen(false);
    setIsMinimized(false);
  }, []);

  const minimizeChat = useCallback(() => {
    setIsMinimized(true);
    setIsOpen(false);
  }, []);

  // Proactive features - checks for nearby bookings
  useEffect(() => {
    if (bookings && bookings.length > 0) {
      const active = bookings.filter(b => b.status === 'Confirmed');
      if (active.length > 0) {
        // Find if there's any booking starting within 1 hour
        const now = new Date();
        const tomorrow = new Date();
        tomorrow.setDate(now.getDate() + 1);

        for (const booking of active) {
          const bookingDateStr = booking.date; // YYYY-MM-DD
          const slotStr = booking.slots?.[0] || booking.timeSlot || "";
          
          if (!slotStr) continue;

          // Parse start time (e.g., "07:00 PM")
          const startStr = slotStr.split(" - ")[0].trim();
          
          try {
            const bookingDateTime = new Date(`${bookingDateStr} ${startStr}`);
            const diffMs = bookingDateTime - now;
            const diffMins = diffMs / 60000;

            // Trigger proactive alert if within 60 minutes and alert hasn't fired yet
            const alertKey = `alert_fired_${booking.bookingId}`;
            if (diffMins > 0 && diffMins <= 60 && !sessionStorage.getItem(alertKey)) {
              sessionStorage.setItem(alertKey, 'true');
              
              // Add a bot message and open the widget
              setMessages(prev => [
                ...prev,
                {
                  role: 'assistant',
                  content: `Heads up! Your ${booking.sport} slot at TurfZone starts in ${Math.round(diffMins)} minutes. 🏟️\nHere is how to get to TurfZone Chennai: https://maps.google.com/?q=TurfZone+Ambattur+Chennai`,
                  timestamp: new Date().toISOString()
                }
              ]);
              openChat();
              break;
            }
          } catch (e) {
            // date parsing failed, skip
          }
        }
      }
    }
  }, [bookings, openChat]);

  // Core sendMessage logic using streamChat
  const sendMessage = useCallback(async (text) => {
    if (!text.trim()) return;

    // Add user message to state
    const userMsg = {
      role: 'user',
      content: text,
      timestamp: new Date().toISOString()
    };

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setQuickReplies([]);
    setIsLoading(true);
    setStatusMessage('');

    // Determine if we are on an admin page
    const isAdmin = window.location.pathname.startsWith('/admin');

    try {
      // Prepare assistant slot
      let assistantContent = '';
      
      // Call streamChat with callbacks
      await streamChat(
        updatedMessages,
        { bookings, tournaments, registrations, isAdmin },
        {
          onChunk: (chunk) => {
            setIsLoading(false);
            setStatusMessage('');
            assistantContent += chunk;
            
            setMessages(prev => {
              const last = prev[prev.length - 1];
              if (last && last.role === 'assistant' && !last.isFinished) {
                return [
                  ...prev.slice(0, -1),
                  { ...last, content: assistantContent }
                ];
              } else {
                return [
                  ...prev,
                  { role: 'assistant', content: assistantContent, timestamp: new Date().toISOString() }
                ];
              }
            });
          },
          onStatus: (status) => {
            setStatusMessage(status);
          },
          onMetadata: (metadata) => {
            console.log("Stream metadata received:", metadata);
            
            // Execute client-side localStorage sync if required
            if (metadata.messageType === 'booking_card' && metadata.data) {
              // Confirm booking
              addBooking(metadata.data);
            } else if (metadata.messageType === 'text' && metadata.data) {
              const data = metadata.data;
              if (data.success && data.registration) {
                // Confirm tournament registration
                addRegistration(data.registration);
              }
              if (data.success && data.bookingId) {
                // Confirm cancellation
                cancelBooking(data.bookingId);
              }
            }

            // Append metadata cards details to the assistant message
            setMessages(prev => {
              const last = prev[prev.length - 1];
              if (last && last.role === 'assistant') {
                return [
                  ...prev.slice(0, -1),
                  {
                    ...last,
                    isFinished: true,
                    messageType: metadata.messageType,
                    data: metadata.data,
                    functionCall: metadata.functionCall,
                    functionResult: metadata.functionResult,
                    thoughtSignature: metadata.thoughtSignature
                  }
                ];
              }
              return prev;
            });

            // Set quick replies
            setQuickReplies(metadata.quickReplies || []);
          },
          onError: (err) => {
            console.error("Stream error:", err);
            setIsLoading(false);
            setStatusMessage('');
            setMessages(prev => [
              ...prev,
              {
                role: 'assistant',
                content: "I'm having a connection hiccup right now, but I can still help! Try asking about slot availability, pricing, or tournaments — or use the quick links below.",
                timestamp: new Date().toISOString(),
                isFinished: true
              }
            ]);
            setQuickReplies(['Check Availability', 'Book a Slot', 'View Tournaments', 'Contact Us']);
          },
          onDone: () => {
            setIsLoading(false);
            setStatusMessage('');
          }
        }
      );
    } catch (error) {
      console.error('[TurfBot] Caught error in message handler:', error);
      console.error('[TurfBot] Error type:', error.constructor.name);
      console.error('[TurfBot] Error message:', error.message);
      console.error('[TurfBot] Stack trace:', error.stack);
      
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: "I hit a snag processing that. Let's try something else — ask me about availability, pricing, or tournaments!",
          timestamp: new Date().toISOString(),
          isFinished: true
        }
      ]);
      setQuickReplies(['Check Availability', 'Book a Slot', 'View Tournaments']);
      setIsLoading(false);
      setStatusMessage('');
    }

  }, [messages, bookings, tournaments, registrations, addBooking, addRegistration, cancelBooking]);

  // Handle slot pick from card
  const handlePickSlot = useCallback((slot) => {
    sendMessage(`I want to book the slot: ${slot}`);
  }, [sendMessage]);

  // Handle tournament registration selection
  const handleRegisterTournament = useCallback((tournament) => {
    sendMessage(`I want to register my team for ${tournament.title}`);
  }, [sendMessage]);

  // Handle confirmation prompt clicks (Confirm / Change)
  const handleConfirmPrompt = useCallback((confirmed, actionData) => {
    if (confirmed) {
      if (actionData.action === 'cancel' && actionData.bookingId) {
        // Execute cancellation
        sendMessage(`Yes, confirm cancel booking ${actionData.bookingId}`);
      } else {
        sendMessage("Yes, confirm");
      }
    } else {
      sendMessage("No, cancel");
    }
  }, [sendMessage]);

  const clearChat = useCallback(() => {
    setMessages([OPENING_MESSAGE]);
    setQuickReplies(INITIAL_QUICK_REPLIES);
    sessionStorage.removeItem('tz_chat_messages');
    sessionStorage.removeItem('tz_chat_quick_replies');
  }, []);

  return {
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
  };
}
