/**
 * Client-side service for POST /api/chat.
 * Handles SSE streaming from the backend and emits callbacks as data arrives.
 * In case the backend server is offline or fails, it falls back to a local simulation.
 */

const TIME_SLOTS = [
  "06:00 AM - 07:00 AM",
  "07:00 AM - 08:00 AM",
  "08:00 AM - 09:00 AM",
  "09:00 AM - 10:00 AM",
  "10:00 AM - 11:00 AM",
  "11:00 AM - 12:00 PM",
  "12:00 PM - 01:00 PM",
  "01:00 PM - 02:00 PM",
  "02:00 PM - 03:00 PM",
  "03:00 PM - 04:00 PM",
  "04:00 PM - 05:00 PM",
  "05:00 PM - 06:00 PM",
  "06:00 PM - 07:00 PM",
  "07:00 PM - 08:00 PM",
  "08:00 PM - 09:00 PM",
  "09:00 PM - 10:00 PM",
  "10:00 PM - 11:00 PM"
];

export async function streamChat(messages, localState, callbacks) {
  const { onChunk, onStatus, onMetadata, onError, onDone } = callbacks;

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages,
        localBookings: localState.bookings || [],
        localTournaments: localState.tournaments || [],
        localRegistrations: localState.registrations || [],
        phone: localState.phone || null,
        userId: localState.userId || null,
        currentPage: window.location.pathname,
        localStorage: {
          tz_bookings: localStorage.getItem('tz_bookings') || '[]',
          tz_admin_pricing: localStorage.getItem('tz_admin_pricing') || '{}',
          tz_registrations: localStorage.getItem('tz_registrations') || '[]',
          tz_admin_tournaments: localStorage.getItem('tz_admin_tournaments') || '[]',
          tz_admin_settings: localStorage.getItem('tz_admin_settings') || '{}'
        }
      })
    });

    if (!response.ok) {
      throw new Error(`Chat API error (${response.status})`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop(); // Keep the remaining partial line

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith('data:')) continue;

        const jsonStr = trimmed.slice(5).trim();
        if (!jsonStr) continue;

        try {
          const parsed = JSON.parse(jsonStr);
          
          if (parsed.text) {
            onChunk(parsed.text);
          } else if (parsed.status) {
            onStatus(parsed.status);
          } else if (parsed.type === 'localStorage' && parsed.store) {
            Object.entries(parsed.store).forEach(([key, val]) => {
              localStorage.setItem(key, val);
            });
            window.dispatchEvent(new Event('storage'));
          } else if (parsed.type === 'metadata') {
            onMetadata({
              messageType: parsed.messageType,
              data: parsed.data,
              quickReplies: parsed.quickReplies,
              functionCall: parsed.functionCall,
              functionResult: parsed.functionResult,
              thoughtSignature: parsed.thoughtSignature
            });
          }
        } catch (e) {
          // Ignore JSON parsing errors on split chunks
        }
      }
    }
    
    if (onDone) onDone();
  } catch (error) {
    console.warn("Backend not reachable. Falling back to deterministic response:", error.message);
    // Deterministic fallback response
    if (onChunk) onChunk("I'm currently unable to reach the server. Please try again later.");
    if (onMetadata) {
      onMetadata({
        messageType: "text",
        data: {},
        quickReplies: ["Retry", "Help"]
      });
    }
    if (onDone) onDone();
  }
}

// CLIENT-SIDE LOCAL MOCK ENGINE SIMULATOR
async function runClientMockFlow(messages, localState, callbacks) {
  const { onChunk, onStatus, onMetadata, onDone } = callbacks;
  const lastMessage = messages[messages.length - 1]?.content || "";
  const query = lastMessage.toLowerCase();

  const delay = (ms) => new Promise(res => setTimeout(res, ms));
  
  const streamText = async (text) => {
    const words = text.split(" ");
    for (const word of words) {
      onChunk(word + " ");
      await delay(Math.random() * 30 + 10);
    }
  };

  if (onStatus) onStatus("Thinking (Local fallback)...");
  await delay(500);

  // 1. Check bookings flow
  if (query.includes("my bookings") || query.includes("bookings") || query.includes("did i book") || query.includes("cancel")) {
    const bookings = localState.bookings || [];
    const defaultPhone = bookings[0]?.phone || "9876543210";
    
    if (query.includes("cancel")) {
      const active = bookings.find(b => b.status === 'Confirmed');
      if (active) {
        await streamText(`Sure! I found your booking for ${active.sport} on ${active.date} (${active.displayRange || active.timeSlot}) under ID ${active.bookingId}. Are you sure you want to cancel? Since it is more than 2 hours away, you'll get a full refund.`);
        onMetadata({
          messageType: "confirm_prompt",
          data: { action: "cancel", bookingId: active.bookingId },
          quickReplies: ["Yes, cancel", "Keep it"]
        });
        if (onDone) onDone();
        return;
      } else {
        await streamText("I don't see any active bookings to cancel right now.");
        onMetadata({
          messageType: "text",
          data: {},
          quickReplies: ["Book a Slot", "Check Availability"]
        });
        if (onDone) onDone();
        return;
      }
    }

    if (bookings.length === 0) {
      await streamText("You don't have any bookings yet. Want me to help you schedule one?");
      onMetadata({
        messageType: "text",
        data: {},
        quickReplies: ["Book a Slot", "Check Availability"]
      });
    } else {
      await streamText("Here are your upcoming slots! Which one do you want to manage?");
      onMetadata({
        messageType: "text",
        data: { bookings },
        quickReplies: ["Cancel Slot", "Back"]
      });
    }
    if (onDone) onDone();
    return;
  }

  // 2. View Tournaments
  if (query.includes("tournament") || query.includes("cup") || query.includes("competition") || query.includes("register")) {
    const tournaments = localState.tournaments || [];
    await streamText("Super! We have some major tournaments open at TurfZone Arena Chennai right now. Check these out:");
    onMetadata({
      messageType: "tournament_card",
      data: tournaments.filter(t => t.status === 'open'),
      quickReplies: ["Register Team", "Back"]
    });
    if (onDone) onDone();
    return;
  }

  // 3. Pricing
  if (query.includes("price") || query.includes("cost") || query.includes("rate") || query.includes("fee") || query.includes("how much")) {
    await streamText(`Our rates are:
- Football: ₹600 per hour
- Cricket: ₹700 per hour
- Full day (6 AM – 10 PM): ₹4,500 for private events.
Note: Surcharges of +₹100/hr apply during peak hours (6 PM - 9 PM) and +₹50/hr on weekends (Saturday-Sunday).`);
    onMetadata({
      messageType: "text",
      data: {},
      quickReplies: ["Book Football", "Book Cricket"]
    });
    if (onDone) onDone();
    return;
  }

  // 4. Slot Booking & Availability
  if (query.includes("book") || query.includes("availability") || query.includes("slot") || query.includes("play") || query.includes("tomorrow") || query.includes("today")) {
    const isCricket = query.includes("cricket");
    const sport = isCricket ? "cricket" : "football";
    
    const d = new Date();
    d.setDate(d.getDate() + 1);
    const dateStr = d.toISOString().split('T')[0];

    // Simulate check_availability
    const activeBookings = (localState.bookings || []).filter(b => 
      b.date === dateStr && 
      (b.status === 'Confirmed' || b.status === 'Blocked') &&
      b.sport.toLowerCase() === sport
    );

    const bookedSlots = new Set();
    for (const b of activeBookings) {
      if (b.slots && Array.isArray(b.slots)) {
        b.slots.forEach(s => bookedSlots.add(s));
      } else if (b.timeSlot) {
        bookedSlots.add(b.timeSlot);
      }
    }

    const slotsData = TIME_SLOTS.map(slot => ({
      slot,
      available: !bookedSlots.has(slot)
    }));

    await streamText(`Checking slot availability for ${sport} on ${dateStr}... Here is what's open!`);
    onMetadata({
      messageType: "slot_card",
      data: { date: dateStr, sport, slots: slotsData },
      quickReplies: slotsData.filter(s => s.available).slice(0, 3).map(s => `Book ${s.slot.split(" - ")[0]}`)
    });
    if (onDone) onDone();
    return;
  }

  // 5. Booking Confirmation Flow Simulation
  if (query.includes("yes, confirm") || query.includes("confirm booking")) {
    const isCricket = query.includes("cricket");
    const sport = isCricket ? "Cricket" : "Football";
    const d = new Date();
    d.setDate(d.getDate() + 1);
    const dateStr = d.toISOString().split('T')[0];
    const slot = "06:00 PM - 07:00 PM";
    const bookingId = "TZ-" + Math.random().toString(36).substring(2, 8).toUpperCase();
    const rate = sport === 'Cricket' ? 700 : 600;

    const mockBooking = {
      bookingId,
      name: "Guest Player",
      phone: "9876543210",
      email: "guest@turfzone.in",
      sport,
      date: dateStr,
      timeSlot: slot,
      slots: [slot],
      segments: [{ from: "06:00 PM", to: "07:00 PM" }],
      displayRange: "06:00 PM – 07:00 PM",
      isSplit: false,
      totalHours: 1,
      totalPrice: rate,
      status: "Confirmed",
      createdAt: new Date().toISOString()
    };

    await streamText("Awesome! Booking created successfully. You're all set! 🎉 See you at TurfZone Arena.");
    onMetadata({
      messageType: "booking_card",
      data: mockBooking,
      quickReplies: ["Remind me", "No thanks"]
    });
    if (onDone) onDone();
    return;
  }

  // 6. Tanglish detector
  if (query.includes("irukka") || query.includes("evening") || query.includes("morning") || query.includes("enna") || query.includes("pannanum")) {
    await streamText("Iruku da! TurfZone check panni slot booking help pannren. Football or Cricket - edhuvavadhu match book pannalama?");
    onMetadata({
      messageType: "text",
      data: {},
      quickReplies: ["Book Football", "Book Cricket"]
    });
    if (onDone) onDone();
    return;
  }

  // 7. Time and Date detector
if (query.includes('time') || query.includes('date') || query.includes('day') || query.includes('today')) {
  const now = new Date();
  const dateStr = now.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const timeStr = now.toLocaleTimeString(undefined, { hour: 'numeric', minute: 'numeric', hour12: true });
  await streamText(`Current date and time: ${dateStr}, ${timeStr}.`);
  onMetadata({
    messageType: "text",
    data: {},
    quickReplies: ["Book a Slot", "Check Availability"]
  });
  if (onDone) onDone();
  return;
}
// Default fallback text response
  await streamText("Hey! I'm TurfBot, your assistant. I can check availability, register you for tournaments, check rates, and book slots. What are you looking to do?");
  onMetadata({
    messageType: "text",
    data: {},
    quickReplies: ["Book a Slot", "View Tournaments", "Check Pricing"]
  });
  if (onDone) onDone();
}
