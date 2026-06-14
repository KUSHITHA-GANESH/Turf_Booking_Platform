// Hourly slots defined in the application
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

// Helper to calculate total price with surcharges
export function calculateBookingPrice(sport, dateString, slotsArray) {
  const baseRate = sport.toLowerCase() === 'football' ? 600 : 700;
  
  // Surcharges
  const peakSlots = ["06:00 PM - 07:00 PM", "07:00 PM - 08:00 PM", "08:00 PM - 09:00 PM"];
  
  // Determine if it's weekend (Saturday or Sunday)
  const dateObj = new Date(dateString);
  const day = dateObj.getDay();
  const isWeekend = day === 0 || day === 6; // 0 = Sunday, 6 = Saturday

  let total = 0;
  const breakdown = [];

  for (const slot of slotsArray) {
    let rate = baseRate;
    let surcharge = 0;
    
    if (peakSlots.includes(slot)) {
      surcharge += 100;
    }
    if (isWeekend) {
      surcharge += 50;
    }

    const finalRate = rate + surcharge;
    total += finalRate;

    breakdown.push({
      slot,
      base: rate,
      peakSurcharge: peakSlots.includes(slot) ? 100 : 0,
      weekendSurcharge: isWeekend ? 50 : 0,
      total: finalRate
    });
  }

  return { total, breakdown };
}

// Group slots into continuous segments
export function groupSlotsIntoSegments(slotsArray) {
  if (!slotsArray || slotsArray.length === 0) return [];
  
  // Sort slots by their index in TIME_SLOTS
  const sortedWithIndices = slotsArray
    .map(slot => ({ slot, idx: TIME_SLOTS.indexOf(slot) }))
    .filter(item => item.idx !== -1)
    .sort((a, b) => a.idx - b.idx);

  if (sortedWithIndices.length === 0) return [];

  const segments = [];
  let currentSegment = [sortedWithIndices[0]];

  for (let i = 1; i < sortedWithIndices.length; i++) {
    const prev = sortedWithIndices[i - 1];
    const curr = sortedWithIndices[i];
    
    if (curr.idx === prev.idx + 1) {
      currentSegment.push(curr);
    } else {
      segments.push(currentSegment);
      currentSegment = [curr];
    }
  }
  segments.push(currentSegment);

  return segments.map(seg => {
    const startPart = seg[0].slot.split(" - ")[0];
    const endPart = seg[seg.length - 1].slot.split(" - ")[1];
    return { from: startPart, to: endPart };
  });
}

export async function executeTool(toolName, args, localState) {
  const { bookings = [], tournaments = [], registrations = [] } = localState || {};
  console.log(`Executing tool: ${toolName} with arguments:`, args);

  switch (toolName) {
    case 'check_availability': {
      const { date, sport } = args;
      const targetSport = sport.toLowerCase();
      
      // Filter bookings for this date, active status, and sport category
      const activeBookings = bookings.filter(b => 
        b.date === date && 
        (b.status === 'Confirmed' || b.status === 'Blocked') &&
        b.sport.toLowerCase() === targetSport
      );

      // Map out which slots are taken
      const bookedSlots = new Set();
      for (const b of activeBookings) {
        if (b.slots && Array.isArray(b.slots)) {
          b.slots.forEach(s => bookedSlots.add(s));
        } else if (b.timeSlot) {
          bookedSlots.add(b.timeSlot);
        }
      }

      const availability = TIME_SLOTS.map(slot => ({
        slot,
        available: !bookedSlots.has(slot)
      }));

      return {
        date,
        sport,
        slots: availability
      };
    }

    case 'create_booking': {
      const { name, phone, email = '', sport, date, slots, notes = '' } = args;
      
      // Compute pricing and segments
      const { total, breakdown } = calculateBookingPrice(sport, date, slots);
      const segments = groupSlotsIntoSegments(slots);
      
      const firstSlotStart = slots[0].split(" - ")[0];
      const lastSlotEnd = slots[slots.length - 1].split(" - ")[1];
      const displayRange = `${firstSlotStart} – ${lastSlotEnd}`;

      // Generate mock Booking ID
      const randomHex = Math.random().toString(36).substring(2, 8).toUpperCase();
      const bookingId = `TZ-${randomHex}`;

      const newBooking = {
        bookingId,
        name,
        phone,
        email,
        sport: sport.charAt(0).toUpperCase() + sport.slice(1).toLowerCase(), // Normalize e.g. Football
        date,
        timeSlot: slots[0], // backward compatibility
        slots,
        segments,
        displayRange,
        isSplit: segments.length > 1,
        totalHours: slots.length,
        totalPrice: total,
        turfName: "TurfZone Arena",
        status: "Confirmed",
        createdAt: new Date().toISOString(),
        notes
      };

      return {
        success: true,
        booking: newBooking,
        breakdown
      };
    }

    case 'cancel_booking': {
      const { bookingId } = args;
      const booking = bookings.find(b => b.bookingId === bookingId);
      
      if (!booking) {
        return {
          success: false,
          message: `Booking with ID ${bookingId} not found.`
        };
      }

      if (booking.status === 'Cancelled') {
        return {
          success: false,
          message: `Booking ${bookingId} is already cancelled.`
        };
      }

      return {
        success: true,
        bookingId,
        message: `Booking ${bookingId} cancelled successfully. Refund initiated.`
      };
    }

    case 'get_tournaments': {
      const { sport = 'all', status = 'open' } = args;
      
      let filtered = [...tournaments];
      
      if (sport !== 'all') {
        filtered = filtered.filter(t => t.sport === sport);
      }
      
      if (status !== 'all') {
        filtered = filtered.filter(t => t.status === status);
      }

      return {
        tournaments: filtered
      };
    }

    case 'register_tournament': {
      const { tournamentId, captainName, teamName, phone, email = '', players, level, notes = '' } = args;
      const tournament = tournaments.find(t => t.id === tournamentId);

      if (!tournament) {
        return {
          success: false,
          message: `Tournament ${tournamentId} not found.`
        };
      }

      const alphanumeric = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
      let regSuffix = "";
      for (let i = 0; i < 6; i++) {
        regSuffix += alphanumeric.charAt(Math.floor(Math.random() * alphanumeric.length));
      }
      const registrationId = `TZ-R${regSuffix}`;

      const newRegistration = {
        registrationId,
        tournamentId,
        tournamentTitle: tournament.title,
        captainName,
        teamName,
        phone,
        email,
        players: String(players),
        level: level.charAt(0).toUpperCase() + level.slice(1),
        notes,
        registeredAt: new Date().toISOString()
      };

      return {
        success: true,
        registration: newRegistration,
        message: `Team "${teamName}" registered successfully for ${tournament.title}!`
      };
    }

    case 'get_user_bookings': {
      const { phone } = args;
      const cleanedPhone = phone.replace(/\D/g, '');

      const userBookings = bookings.filter(b => b.phone.replace(/\D/g, '') === cleanedPhone);
      const userRegistrations = registrations.filter(r => r.phone.replace(/\D/g, '') === cleanedPhone);

      return {
        phone,
        bookings: userBookings,
        registrations: userRegistrations
      };
    }

    case 'check_pricing': {
      const { sport = 'all' } = args;
      const pricing = {
        football: {
          baseRate: 600,
          peakHourRate: 700,
          weekendRate: 650,
          weekendPeakRate: 750
        },
        cricket: {
          baseRate: 700,
          peakHourRate: 800,
          weekendRate: 750,
          weekendPeakRate: 850
        },
        fullDay: 4500
      };

      if (sport.toLowerCase() === 'football') {
        return { sport: 'football', pricing: pricing.football, fullDay: pricing.fullDay };
      } else if (sport.toLowerCase() === 'cricket') {
        return { sport: 'cricket', pricing: pricing.cricket, fullDay: pricing.fullDay };
      } else {
        return pricing;
      }
    }

    default:
      throw new Error(`Unknown tool: ${toolName}`);
  }
}
