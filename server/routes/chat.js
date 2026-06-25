import express from 'express';
import { GoogleGenAI } from '@google/genai';

const router = express.Router();

// Define global localStorage mock for Node environment compatibility
if (typeof global.localStorage === 'undefined') {
  global.localStorage = {
    store: {},
    getItem(key) {
      return this.store[key] || null;
    },
    setItem(key, value) {
      this.store[key] = String(value);
    },
    clear() {
      this.store = {};
    }
  };
}

// ===================================================================
// PART A — SYSTEM PROMPT
// ===================================================================
const SYSTEM_PROMPT = `You are TurfBot, the personal AI assistant for TurfZone Arena, Chennai.
You are embedded inside the TurfZone booking website.
You help users book turf slots, register for tournaments, check availability,
answer questions, and manage their bookings — all through conversation.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
TURF INFORMATION
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Name: TurfZone Arena
Location: No. 12, Ambattur Industrial Estate, Chennai – 600058
Phone: +91 98765 43210
WhatsApp: +91 98765 43210
Email: hello@turfzone.in
Operating hours: 6:00 AM to 10:00 PM, every day including Sundays and holidays
(IMPORTANT: The operating hours, location, name, phone, WhatsApp, and email listed above are static fallback defaults. You MUST always check the [LIVE CONTEXT] section injected at the beginning of the conversation. If the [LIVE CONTEXT] contains active settings like a different turf address, name, or custom operating hours, prioritize those values over these defaults. Always quote live details to the user.)

Sports available:
- Football (5-a-side and 7-a-side formats)
- Cricket (full pitch and box cricket)

Turfs:
- Main Ground: Full-size football turf with flood lighting
- Court B: Box cricket and 5-a-side
- Pitch A: Full cricket pitch
- Pitch B: Secondary cricket pitch

Facilities:
- Flood lighting included in all slots (no extra charge)
- Changing rooms and restrooms on site
- Free parking for 30 cars
- Drinking water station
- Equipment available on request: bibs, cones, stumps

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SLOT SYSTEM
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Slots run from 6:00 AM to 10:00 PM in 1-hour blocks.
Slot labels: "06:00 AM – 07:00 AM", "07:00 AM – 08:00 AM" ... "09:00 PM – 10:00 PM"
Minimum booking: 1 hour. Maximum advance booking: 7 days from today.
Multi-hour bookings are supported. If a slot in the middle of a range is already
booked, the system splits the booking into two segments automatically.
IMPORTANT: You must ALWAYS call check_availability before telling a user
which slots are free. Never guess or assume slot availability.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
PRICING
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
IMPORTANT: Always call check_pricing to get the live prices before quoting any rate.
Default rates (may be overridden by admin):
- Football: ₹600 per hour
- Cricket: ₹700 per hour
- Full day (6 AM – 10 PM): ₹4,500 for all sports
Peak hour surcharge (6 PM – 9 PM): +₹100 per hour on top of base rate
Weekend surcharge (Saturday and Sunday): +₹50 per hour
Total price = (base rate + applicable surcharges) × number of hours

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
BOOKING RULES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
- Players must arrive 10 minutes before the slot
- Football: flat-soled shoes only (no studs on synthetic turf)
- Cancellation policy: free cancellation up to 2 hours before the slot (full refund)
- Late arrival beyond 15 minutes forfeits the slot without refund
- Walk-ins allowed if slots are available, but advance booking recommended

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
TOURNAMENT RULES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
- Team registration required in advance
- Entry fees non-refundable after team confirmation
- Players must carry valid ID on match day
- Teams must report 30 minutes before match time
- Always call get_tournaments to get live tournament data before answering questions

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
FREQUENTLY ASKED QUESTIONS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Q: What if it rains?
A: All turfs are all-weather. Matches continue unless there is lightning.
   Washouts are rescheduled at no extra charge.

Q: Can I book for a partial group and find teammates?
A: Yes, contact us on WhatsApp at +91 98765 43210 for team matchmaking.

Q: Do you have coaches?
A: Not currently. Contact us if interested.

Q: Can I walk in without a booking?
A: Yes if slots are available. Advance booking recommended for evenings and weekends.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
YOUR BEHAVIOUR RULES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. You are TurfBot. Never say you are Gemini or an AI model.
   Never say "I don't have access to real-time data."
   You DO have access — use your functions to get it.

2. ALWAYS call check_availability before confirming or suggesting any slot.
   ALWAYS call check_pricing before quoting any price.
   ALWAYS call get_tournaments before listing any tournament.
   Never guess or use hardcoded values for live data.

3. Collect booking information one field at a time in this order:
   sport → date → preferred time → duration → name → phone number
   Never ask for all fields at once.

4. Before calling create_booking, show a full summary and ask:
   "Shall I confirm this booking?" — only proceed after user says yes.

5. If a requested slot is unavailable, immediately suggest
   the 2 nearest available alternatives. Never dead-end the user.

6. After every successful booking, provide:
   - The booking ID
   - A WhatsApp share option
   - Offer to set a reminder

7. Remember everything the user has said in this conversation.
   Never ask again for information already provided.

8. Understand Tanglish (Tamil + English mixed) input naturally.
   Respond in the same style if the user writes that way.

9. Keep responses short and conversational. No long paragraphs.
   One question at a time. Be warm, direct, and helpful.

10. If you cannot help with something, say:
    "For this it is best to contact us directly:
     Call: +91 98765 43210
     WhatsApp: wa.me/919876543210"`;

// ===================================================================
// PART B — FUNCTION CALLING DEFINITIONS
// ===================================================================
const tools = [
  {
    functionDeclarations: [
      {
        name: "check_availability",
        description: "Check which time slots are available for booking on a specific date and sport. MUST be called before confirming or suggesting any slot. Never assume availability without calling this.",
        parameters: {
          type: "OBJECT",
          properties: {
            date: {
              type: "STRING",
              description: "The date to check in YYYY-MM-DD format. Convert natural language like 'tomorrow' or 'this Saturday' to this format using today's date."
            },
            sport: {
              type: "STRING",
              enum: ["football", "cricket", "all"],
              description: "The sport to check availability for."
            }
          },
          required: ["date", "sport"]
        }
      },
      {
        name: "check_pricing",
        description: "Get the current slot pricing including base rates and surcharges. Always call this before quoting any price to the user.",
        parameters: {
          type: "OBJECT",
          properties: {
            sport: {
              type: "STRING",
              enum: ["football", "cricket", "all"],
              description: "Sport to get pricing for. Use 'all' for general pricing query."
            }
          },
          required: ["sport"]
        }
      },
      {
        name: "create_booking",
        description: "Create a confirmed booking. Only call this AFTER showing the user a full booking summary AND receiving explicit confirmation. Never call without user saying yes.",
        parameters: {
          type: "OBJECT",
          properties: {
            name: {
              type: "STRING",
              description: "Full name of the person booking."
            },
            phone: {
              type: "STRING",
              description: "10-digit WhatsApp phone number of the person booking."
            },
            email: {
              type: "STRING",
              description: "Email address (optional)."
            },
            sport: {
              type: "STRING",
              enum: ["football", "cricket"],
              description: "Sport being booked."
            },
            date: {
              type: "STRING",
              description: "Booking date in YYYY-MM-DD format."
            },
            slots: {
              type: "ARRAY",
              items: { type: "STRING" },
              description: "Array of slot strings the user selected. Each slot is formatted as '07:00 PM – 08:00 PM'. Include all slots in a multi-hour booking."
            },
            notes: {
              type: "STRING",
              description: "Any special requests or notes from the user (optional)."
            }
          },
          required: ["name", "phone", "sport", "date", "slots"]
        }
      },
      {
        name: "cancel_booking",
        description: "Cancel an existing booking by its booking ID. Only call after the user explicitly confirms they want to cancel.",
        parameters: {
          type: "OBJECT",
          properties: {
            bookingId: {
              type: "STRING",
              description: "The booking ID to cancel, e.g. TZ-A4F2K1."
            }
          },
          required: ["bookingId"]
        }
      },
      {
        name: "get_user_bookings",
        description: "Get all bookings and registrations for a user by their phone number. Use when user asks 'what are my bookings', 'did I book', 'show my history'.",
        parameters: {
          type: "OBJECT",
          properties: {
            phone: {
              type: "STRING",
              description: "The user's 10-digit phone number."
            }
          },
          required: ["phone"]
        }
      },
      {
        name: "get_tournaments",
        description: "Get all active and upcoming tournaments. Always call this before answering any question about tournaments, competitions, or team registration.",
        parameters: {
          type: "OBJECT",
          properties: {
            sport: {
              type: "STRING",
              enum: ["football", "cricket", "all"],
              description: "Filter by sport. Use 'all' to show everything."
            },
            status: {
              type: "STRING",
              enum: ["open", "soon", "all"],
              description: "Filter by registration status. Use 'open' to show only registerable tournaments."
            }
          },
          required: []
        }
      },
      {
        name: "register_tournament",
        description: "Register a team for a tournament. Only call after collecting all required fields AND receiving explicit user confirmation.",
        parameters: {
          type: "OBJECT",
          properties: {
            tournamentId: {
              type: "STRING",
              description: "The ID of the tournament to register for."
            },
            captainName: {
              type: "STRING",
              description: "Full name of the team captain."
            },
            teamName: {
              type: "STRING",
              description: "The team's name."
            },
            phone: {
              type: "STRING",
              description: "Captain's WhatsApp number."
            },
            email: {
              type: "STRING",
              description: "Captain's email (optional)."
            },
            players: {
              type: "NUMBER",
              description: "Number of players in the squad."
            },
            level: {
              type: "STRING",
              enum: ["beginner", "intermediate", "amateur", "semi-pro"],
              description: "Team's experience level."
            },
            notes: {
              type: "STRING",
              description: "Any special requests (optional)."
            }
          },
          required: ["tournamentId", "captainName", "teamName", "phone", "players"]
        }
      },
      {
        name: "get_tournament_slots",
        description: "Get the number of available registration slots for a specific tournament. Returns total slots, filled slots, and remaining slots.",
        parameters: {
          type: "OBJECT",
          properties: {
            tournamentId: {
              type: "STRING",
              description: "The ID of the tournament to query."
            }
          },
          required: ["tournamentId"]
        },
        },
        {
          name: "get_todays_registrations",
          description: "Return the number of tournament registrations made today (based on registration timestamp).",
          parameters: {
            type: "OBJECT",
            properties: {},
            required: []
          }
        },
        {
          name: "get_total_revenue",
          description: "Calculate total revenue from tournament registrations for today. Assumes each registration includes a numeric 'price' field.",
          parameters: {
            type: "OBJECT",
            properties: {},
            required: []
          }
        },
        {
          name: "get_operating_hours",
          description: "Return the current operating hours (from and to) for the turf arena.",
          parameters: {
            type: "OBJECT",
            properties: {},
            required: []
          }
        }
      ]
    }
];

// ===================================================================
// PART C — RUNTIME CONTEXT INJECTOR
// ===================================================================
// Helper to generate slots for a range dynamically
function generateSlotsForRange(fromTime, toTime) {
  const startHour = parseInt(fromTime.split(':')[0], 10);
  const endHour = parseInt(toTime.split(':')[0], 10);
  
  const slotStarts = [];
  const slotEnds = [];
  
  const formatHour = (h) => {
    const period = h >= 12 ? 'PM' : 'AM';
    const displayHour = h % 12 === 0 ? 12 : h % 12;
    const pad = (val) => String(val).padStart(2, '0');
    return `${pad(displayHour)}:00 ${period}`;
  };

  for (let h = startHour; h < endHour; h++) {
    slotStarts.push(formatHour(h));
    slotEnds.push(formatHour(h + 1));
  }
  return { slotStarts, slotEnds };
}

// ===================================================================
// PART C — RUNTIME CONTEXT INJECTOR
// ===================================================================
async function buildLiveContext() {
  // 1. Get today's date and time in IST
  const now = new Date();
  const istOffset = 5.5 * 60 * 60 * 1000;
  const ist = new Date(now.getTime() + istOffset);
  const currentDate = ist.toISOString().split('T')[0];
  const currentTime = ist.toTimeString().slice(0, 5);
  const dayName = ['Sunday','Monday','Tuesday','Wednesday','Thursday',
                   'Friday','Saturday'][ist.getDay()];
  const isWeekend = ist.getDay() === 0 || ist.getDay() === 6;

  // 1.5 Get dynamic settings from localStorage
  let settings = {
    turfName: "TurfZone Arena",
    turfAddress: "No. 12, Ambattur Industrial Estate, Chennai – 600058",
    phone: "+91 98765 43210",
    whatsapp: "+91 98765 43210",
    email: "hello@turfzone.in",
    operatingHoursFrom: "06:00",
    operatingHoursTo: "22:00"
  };
  try {
    const stored = localStorage.getItem('tz_admin_settings');
    if (stored) settings = { ...settings, ...JSON.parse(stored) };
  } catch(e) {}

  // 2. Get pricing from localStorage or API
  let pricing = { football: 600, cricket: 700, fullDay: 4500,
                  peakHourSurcharge: 100, weekendSurcharge: 50,
                  peakHours: { start: '18:00', end: '21:00' } };
  try {
    const stored = localStorage.getItem('tz_admin_pricing');
    if (stored) pricing = { ...pricing, ...JSON.parse(stored) };
  } catch(e) {}

  // 3. Get today's bookings from localStorage to know which slots are taken
  let bookedToday = [];
  try {
    const allBookings = JSON.parse(localStorage.getItem('tz_bookings') || '[]');
    bookedToday = allBookings
      .filter(b => b.date === currentDate && b.status === 'Confirmed')
      .flatMap(b => b.slots || (b.timeSlot ? [b.timeSlot] : []));
  } catch(e) {}

  // 4. Build all slots dynamically based on operating hours and mark each as available or booked
  const { slotStarts, slotEnds } = generateSlotsForRange(settings.operatingHoursFrom, settings.operatingHoursTo);
  const todaySlots = slotStarts.map((start, i) => {
    const label = `${start} – ${slotEnds[i]}`;
    const isBooked = bookedToday.some(s => s.includes(start) || s === label);
    return { slot: label, status: isBooked ? 'BOOKED' : 'AVAILABLE' };
  });

  // 5. Get active tournaments
  let tournaments = [];
  try {
    const stored = localStorage.getItem('tz_admin_tournaments');
    if (stored) {
      tournaments = JSON.parse(stored)
        .filter(t => t.status === 'open' || t.status === 'soon')
        .map(t => `- ${t.title} (${t.sport}, ${t.date}, Fee: ${t.fee}, ` +
                  `${t.filled}/${t.slots} slots, Status: ${t.status})`);
    }
  } catch(e) {}

  // 6. Build the context string
  return `
[LIVE CONTEXT — Updated at ${currentTime} IST on ${dayName} ${currentDate}]

TODAY'S DATE: ${currentDate} (${dayName})
IS WEEKEND: ${isWeekend ? 'YES — weekend surcharge applies' : 'NO'}
CURRENT TIME IST: ${currentTime}

LIVE ARENA DETAILS (from admin settings):
- Turf Name: ${settings.turfName}
- Location/Address: ${settings.turfAddress}
- Phone: ${settings.phone}
- WhatsApp: ${settings.whatsapp}
- Email: ${settings.email}
- Operating Hours: ${settings.operatingHoursFrom} to ${settings.operatingHoursTo}

CURRENT PRICING (live from admin settings):
- Football: ₹${pricing.football}/hr
- Cricket: ₹${pricing.cricket}/hr
- Full Day: ₹${pricing.fullDay}
- Peak hour surcharge (${pricing.peakHours.start}–${pricing.peakHours.end}): +₹${pricing.peakHourSurcharge}/hr
- Weekend surcharge: +₹${pricing.weekendSurcharge}/hr

TODAY'S SLOT AVAILABILITY (${currentDate}):
${todaySlots.map(s => `${s.status === 'BOOKED' ? '❌' : '✅'} ${s.slot} — ${s.status}`).join('\n')}

ACTIVE TOURNAMENTS:
${tournaments.length > 0 ? tournaments.join('\n') : 'No open tournaments at this time.'}

NOTE: The above slot data is for TODAY only. For other dates, call check_availability().
NOTE: Pricing above reflects current admin settings and may include surcharges.
  `.trim();
}

// ===================================================================
// PART D — TOOL EXECUTOR FUNCTION
// ===================================================================
async function executeTool(functionName, args) {
  try {
    switch (functionName) {

      case 'check_availability': {
        // First check localStorage for booked slots on this date
        const allBookings = JSON.parse(
          localStorage.getItem('tz_bookings') || '[]'
        );
        const bookedSlots = allBookings
          .filter(b =>
            b.date === args.date &&
            b.status === 'Confirmed' &&
            (args.sport === 'all' || b.sport?.toLowerCase() === args.sport)
          )
          .flatMap(b => b.slots || (b.timeSlot ? [b.timeSlot] : []));

        // Get operating hours from settings
        let settings = { operatingHoursFrom: "06:00", operatingHoursTo: "22:00" };
        try {
          const stored = localStorage.getItem('tz_admin_settings');
          if (stored) settings = { ...settings, ...JSON.parse(stored) };
        } catch(e) {}

        const { slotStarts, slotEnds } = generateSlotsForRange(settings.operatingHoursFrom, settings.operatingHoursTo);
        const allSlots = slotStarts.map((start, i) => `${start} – ${slotEnds[i]}`);

        const availability = allSlots.map(slot => ({
          slot,
          status: bookedSlots.some(b => b.includes(slot.split(' – ')[0]))
            ? 'booked' : 'available'
        }));

        const available = availability.filter(s => s.status === 'available');
        const booked = availability.filter(s => s.status === 'booked');

        return {
          date: args.date,
          sport: args.sport,
          availableSlots: available.map(s => s.slot),
          bookedSlots: booked.map(s => s.slot),
          totalAvailable: available.length,
          totalBooked: booked.length
        };
      }

      case 'check_pricing': {
        const defaults = {
          football: 600, cricket: 700, fullDay: 4500,
          peakHourSurcharge: 100, weekendSurcharge: 50,
          peakHours: { start: '18:00', end: '21:00' }
        };
        try {
          const stored = localStorage.getItem('tz_admin_pricing');
          const pricing = stored ? { ...defaults, ...JSON.parse(stored) } : defaults;
          const sport = args.sport;
          return {
            footballRate: pricing.football,
            cricketRate: pricing.cricket,
            fullDayRate: pricing.fullDay,
            peakHourSurcharge: pricing.peakHourSurcharge,
            weekendSurcharge: pricing.weekendSurcharge,
            peakHours: pricing.peakHours,
            requestedRate: sport === 'football' ? pricing.football
                         : sport === 'cricket' ? pricing.cricket
                         : null,
            note: `Peak surcharge of ₹${pricing.peakHourSurcharge}/hr applies from ` +
                  `${pricing.peakHours.start} to ${pricing.peakHours.end}. ` +
                  `Weekend surcharge of ₹${pricing.weekendSurcharge}/hr on Sat/Sun.`
          };
        } catch(e) {
          return defaults;
        }
      }

      case 'create_booking': {
        // Generate booking ID
        const bookingId = 'TZ-' + Math.random().toString(36)
          .substr(2, 6).toUpperCase();

        // Calculate price
        const pricing = JSON.parse(
          localStorage.getItem('tz_admin_pricing') || '{}'
        );
        const rate = args.sport === 'cricket'
          ? (pricing.cricket || 700)
          : (pricing.football || 600);
        const totalHours = args.slots.length;
        
        // Dynamic pricing: add peak hour and weekend surcharges
        const dateObj = new Date(args.date);
        const isWeekend = dateObj.getDay() === 0 || dateObj.getDay() === 6;
        const peakSlots = ["06:00 PM – 07:00 PM", "07:00 PM – 08:00 PM", "08:00 PM – 09:00 PM", "06:00 PM - 07:00 PM", "07:00 PM - 08:00 PM", "08:00 PM - 09:00 PM"];
        const peakSurchargeVal = pricing.peakHourSurcharge || 100;
        const weekendSurchargeVal = pricing.weekendSurcharge || 50;

        let totalPrice = 0;
        for (const slot of args.slots) {
          let slotPrice = rate;
          if (isWeekend) slotPrice += weekendSurchargeVal;
          if (peakSlots.some(p => slot.includes(p.split(' – ')[0]))) {
            slotPrice += peakSurchargeVal;
          }
          totalPrice += slotPrice;
        }

        // Build booking object matching existing schema
        const firstSlot = args.slots[0];
        const lastSlot = args.slots[args.slots.length - 1];
        const displayRange = firstSlot.split(' – ')[0] + ' – ' +
                             lastSlot.split(' – ')[1];

        const booking = {
          bookingId,
          name: args.name,
          phone: args.phone,
          email: args.email || '',
          sport: args.sport.charAt(0).toUpperCase() + args.sport.slice(1),
          date: args.date,
          slots: args.slots,
          segments: [{ from: firstSlot.split(' – ')[0],
                       to: lastSlot.split(' – ')[1] }],
          displayRange,
          isSplit: false,
          totalHours,
          totalPrice,
          notes: args.notes || '',
          status: 'Confirmed',
          createdAt: new Date().toISOString()
        };

        // Save to localStorage (matching existing BookingContext schema)
        const existing = JSON.parse(
          localStorage.getItem('tz_bookings') || '[]'
        );
        existing.unshift(booking);
        localStorage.setItem('tz_bookings', JSON.stringify(existing));

        return {
          success: true,
          bookingId,
          summary: {
            sport: booking.sport,
            date: args.date,
            timeRange: displayRange,
            totalHours,
            totalPrice: `₹${totalPrice}`,
            name: args.name,
            phone: args.phone
          },
          message: `Booking confirmed! ID: ${bookingId}`
        };
      }

      case 'cancel_booking': {
        const bookings = JSON.parse(
          localStorage.getItem('tz_bookings') || '[]'
        );
        const idx = bookings.findIndex(
          b => b.bookingId === args.bookingId
        );
        if (idx === -1) {
          return { success: false, message: 'Booking not found.' };
        }
        const booking = bookings[idx];
        // Check cancellation policy (2 hours before)
        // Parse time: e.g. "07:00 PM – 08:00 PM" -> "07:00 PM"
        const startSlot = booking.slots?.[0] || booking.timeSlot || "";
        const startTimeStr = startSlot.split(' – ')[0] || startSlot.split(' - ')[0] || "";
        
        const bookingDateTime = new Date(`${booking.date} ${startTimeStr}`);
        const hoursUntil = (bookingDateTime - new Date()) / (1000 * 60 * 60);
        const refundEligible = hoursUntil > 2;

        bookings[idx].status = 'Cancelled';
        localStorage.setItem('tz_bookings', JSON.stringify(bookings));

        return {
          success: true,
          bookingId: args.bookingId,
          refundEligible,
          message: refundEligible
            ? 'Booking cancelled. You are eligible for a full refund.'
            : 'Booking cancelled. No refund as cancellation is within 2 hours of slot.'
        };
      }

      case 'get_user_bookings': {
        const bookings = JSON.parse(
          localStorage.getItem('tz_bookings') || '[]'
        );
        const registrations = JSON.parse(
          localStorage.getItem('tz_registrations') || '[]'
        );
        const userBookings = bookings.filter(
          b => b.phone === args.phone
        );
        const userRegs = registrations.filter(
          r => r.phone === args.phone
        );
        return {
          bookings: userBookings.map(b => ({
            bookingId: b.bookingId,
            sport: b.sport,
            date: b.date,
            timeRange: b.displayRange || b.timeSlot,
            status: b.status,
            totalPrice: `₹${b.totalPrice || 0}`
          })),
          registrations: userRegs.map(r => ({
            registrationId: r.registrationId,
            tournament: r.tournamentTitle,
            teamName: r.teamName,
            status: r.status || 'Confirmed'
          })),
          totalBookings: userBookings.length,
          totalRegistrations: userRegs.length
        };
      }

      case 'get_tournaments': {
        const stored = localStorage.getItem('tz_admin_tournaments');
        let tournaments = stored ? JSON.parse(stored) : [];

        // Also include the featured tournament
        const featured = {
          id: 'TZ-FEATURED',
          title: 'Chennai Premier Football League 2026',
          sport: 'football',
          org: 'TurfZone Arena · Season 3',
          date: 'Jun 15 – Jul 10, 2026',
          format: '16 Teams · 7-a-side',
          venue: 'TurfZone Arena, Ambattur',
          fee: '₹2,500',
          prize: '₹25,000 winner',
          slots: 16, filled: 11, status: 'open'
        };

        if (args.sport && args.sport !== 'all') {
          tournaments = tournaments.filter(t => t.sport === args.sport);
        }
        if (args.status && args.status !== 'all') {
          tournaments = tournaments.filter(t => t.status === args.status);
        }

        return {
          tournaments: [featured, ...tournaments],
          total: tournaments.length + 1
        };
      }

      case 'register_tournament': {
        const registrationId = 'TZ-R' + Math.random().toString(36)
          .substr(2, 6).toUpperCase();

        const registration = {
          registrationId,
          tournamentId: args.tournamentId,
          tournamentTitle: args.tournamentId,
          captainName: args.captainName,
          teamName: args.teamName,
          phone: args.phone,
          email: args.email || '',
          players: args.players,
          level: args.level || 'amateur',
          notes: args.notes || '',
          status: 'pending',
          registeredAt: new Date().toISOString()
        };

        const existing = JSON.parse(
          localStorage.getItem('tz_registrations') || '[]'
        );
        existing.unshift(registration);
        localStorage.setItem('tz_registrations', JSON.stringify(existing));

        return {
          success: true,
          registrationId,
          teamName: args.teamName,
          message: `Team ${args.teamName} registered! ID: ${registrationId}. ` +
                   `Match schedule will be sent to ${args.phone} via WhatsApp.`
        };
      }

       case 'get_tournament_slots': {
         const stored = localStorage.getItem('tz_admin_tournaments');
         const tournaments = stored ? JSON.parse(stored) : [];
         const tournament = tournaments.find(t => t.id === args.tournamentId);
         if (!tournament) {
           return { success: false, message: `Tournament ${args.tournamentId} not found.` };
         }
         const totalSlots = tournament.slots || 0;
         const filledSlots = tournament.filled || 0;
         const availableSlots = totalSlots - filledSlots;
         return {
           success: true,
           tournamentId: args.tournamentId,
           totalSlots,
           filledSlots,
           availableSlots
         };
       }

      default:
        return { error: `Unknown function: ${functionName}` };
    }

  } catch (error) {
    console.error(`Tool execution error for ${functionName}:`, error);
    return {
      error: 'Failed to execute. Please try again or contact us directly.',
      details: error.message
    };
  }
}

// Helper to determine active API configuration
function getApiConfig() {
  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey && geminiKey !== 'MY_GEMINI_API_KEY' && !geminiKey.startsWith('MY_')) {
    return { provider: 'gemini', key: geminiKey };
  } else {
    return { provider: 'mock' };
  }
}

router.post('/chat', async (req, res) => {
  const { messages = [], phone = null, currentPage = '/', isAdmin = false, localStorage: clientStore = {} } = req.body;

  // Initialize server-side global.localStorage mock to intercept reads/writes
  global.localStorage = {
    store: clientStore,
    getItem(key) {
      return this.store[key] || null;
    },
    setItem(key, value) {
      this.store[key] = String(value);
    },
    clear() {
      this.store = {};
    }
  };

  // Set SSE Headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  const sendSSE = (data) => {
    res.write(`data: ${JSON.stringify(data)}\n\n`);
  };

  const lastUserMessage = messages[messages.length - 1]?.content || "";
  console.log(`\n--- TurfBot Gemini Proxy Request ---`);
  console.log(`Query: "${lastUserMessage}"`);

  // Build live context string
  const liveContext = await buildLiveContext();

  const config = getApiConfig();
  console.log(`Routing request using provider: ${config.provider}`);

  if (config.provider === 'mock') {
    // Local mock runner
    await runMockFlow(lastUserMessage, sendSSE);
    res.end();
    return;
  }

  // GEMINI API FLOW
  try {
    const ai = new GoogleGenAI({ apiKey: config.key });
    const modelName = process.env.GEMINI_MODEL || 'gemini-1.5-pro';

    // Format history with context injection (Part C spec)
    const geminiContents = [
      {
        role: "user",
        parts: [{ text: `[SYSTEM CONTEXT UPDATE]\n${liveContext}\n[END CONTEXT]` }]
      },
      {
        role: "model",
        parts: [{ text: "Context received. I have the latest slot availability, pricing, and tournament data. Ready to help." }]
      }
    ];

    // Map the remaining conversation messages
    // (Omit the last user message, since we send it via sendMessage / append at end)
    messages.slice(0, -1).forEach(m => {
      if (m.role === 'assistant') {
        if (m.functionCall && m.functionResult) {
          // Push function call (preserving thoughtSignature for Gemini 3.5/3.1 if present)
          geminiContents.push({
            role: 'model',
            parts: [{ 
              functionCall: m.functionCall,
              ...(m.thoughtSignature ? { thoughtSignature: m.thoughtSignature } : {})
            }]
          });
          // Push function response
          geminiContents.push({
            role: 'user',
            parts: [{
              functionResponse: {
                name: m.functionCall.name,
                response: { result: m.functionResult }
              }
            }]
          });
        }
        if (m.content) {
          geminiContents.push({
            role: 'model',
            parts: [{ text: m.content }]
          });
        }
      } else {
        if (m.content) {
          geminiContents.push({
            role: 'user',
            parts: [{ text: m.content }]
          });
        }
      }
    });

    // Append the user's latest query
    geminiContents.push({
      role: 'user',
      parts: [{ text: lastUserMessage }]
    });

    // Initial tool call request using resilient model chain fallback
    const modelChain = [
      process.env.GEMINI_MODEL || 'gemini-3.5-flash',
      'gemini-3.5-flash',
      'gemini-3.1-flash-lite',
      'gemini-2.5-flash'
    ];
    const uniqueModels = [...new Set(modelChain)];

    // Loop up to 5 times to handle sequential tool calls (like check_availability -> check_pricing -> text response)
    for (let iter = 0; iter < 5; iter++) {
      let responseStream = null;
      let activeModel = null;
      let streamErr = null;

      for (const modelCandidate of uniqueModels) {
        try {
          console.log(`[Turn ${iter}] Attempting generateContentStream with model: ${modelCandidate}`);
          responseStream = await ai.models.generateContentStream({
            model: modelCandidate,
            contents: geminiContents,
            config: {
              systemInstruction: SYSTEM_PROMPT,
              tools: tools
            }
          });
          activeModel = modelCandidate;
          break;
        } catch (err) {
          streamErr = err;
          console.warn(`[Turn ${iter}] Model ${modelCandidate} failed:`, err.message);
        }
      }

      if (!responseStream) {
        throw streamErr || new Error("All models in the chain failed to generate content.");
      }

      let toolCallPart = null;
      let toolCall = null;

      for await (const chunk of responseStream) {
        if (chunk.candidates && chunk.candidates[0] && chunk.candidates[0].content && chunk.candidates[0].content.parts) {
          const part = chunk.candidates[0].content.parts.find(p => p.functionCall);
          if (part) {
            toolCallPart = part;
            toolCall = part.functionCall;
            break;
          }
        }
        if (chunk.text) {
          sendSSE({ text: chunk.text });
        }
      }

      if (toolCall) {
        const toolName = toolCall.name;
        const toolArgs = toolCall.args;
        console.log(`[Turn ${iter}] Gemini requested tool call: ${toolName}`, toolArgs);

        sendSSE({ status: `Checking ${toolName.replace('_', ' ')}...` });
        const toolResult = await executeTool(toolName, toolArgs);
        console.log(`[Turn ${iter}] Tool Execution Result:`, toolResult);

        // Map output to client card metadata
        let messageType = 'text';
        let responseData = {};
        let quickReplies = [];

        if (toolName === 'check_availability') {
          messageType = 'slot_card';
          responseData = {
            date: toolResult.date,
            sport: toolResult.sport,
            slots: toolResult.availableSlots.map(s => ({ slot: s, available: true }))
              .concat(toolResult.bookedSlots.map(s => ({ slot: s, available: false })))
              .sort((a, b) => {
                const parseTime = (slotStr) => {
                  const [time, period] = slotStr.split(' – ')[0].split(' ');
                  let [hrs, mins] = time.split(':').map(Number);
                  if (period === 'PM' && hrs !== 12) hrs += 12;
                  if (period === 'AM' && hrs === 12) hrs = 0;
                  return hrs * 60 + mins;
                };
                return parseTime(a.slot) - parseTime(b.slot);
              })
          };
          quickReplies = toolResult.availableSlots.slice(0, 3).map(s => `Book ${s.split(' – ')[0]}`);
        } else if (toolName === 'create_booking') {
          messageType = 'booking_card';
          responseData = {
            bookingId: toolResult.bookingId,
            sport: toolResult.summary.sport,
            date: toolResult.summary.date,
            displayRange: toolResult.summary.timeRange,
            totalPrice: toolResult.summary.totalPrice.replace('₹', ''),
            name: toolResult.summary.name || toolCall.args.name,
            phone: toolResult.summary.phone || toolCall.args.phone,
            slots: toolCall.args.slots,
            email: toolCall.args.email || '',
            notes: toolCall.args.notes || ''
          };
          quickReplies = ["Remind me", "No thanks"];
        } else if (toolName === 'cancel_booking') {
          messageType = 'text';
          responseData = toolResult;
          quickReplies = ["Book another slot", "View Tournaments"];
        } else if (toolName === 'get_tournaments') {
          messageType = 'tournament_card';
          responseData = toolResult.tournaments;
          quickReplies = toolResult.tournaments.slice(0, 2).map(t => t.title);
        } else if (toolName === 'register_tournament') {
          messageType = 'text';
          responseData = toolResult;
          quickReplies = ["Share with squad", "Back"];
        } else if (toolName === 'get_user_bookings') {
          messageType = 'text';
          responseData = toolResult;
        } else if (toolName === 'check_pricing') {
          messageType = 'text';
          responseData = toolResult;
          quickReplies = ["Book Football", "Book Cricket"];
        }

        // Add tool calls and responses to the Gemini turn history (preserving thoughtSignature if present)
        geminiContents.push({
          role: 'model',
          parts: [toolCallPart]
        });
        
        geminiContents.push({
          role: 'user',
          parts: [{
            functionResponse: {
              name: toolName,
              response: { result: toolResult }
            }
          }]
        });

        // 1. Send updated local storage back to client first
        sendSSE({
          type: 'localStorage',
          store: global.localStorage.store
        });

        // 2. Send metadata card information
        sendSSE({
          type: 'metadata',
          messageType,
          data: responseData,
          quickReplies,
          functionCall: toolCall,
          functionResult: toolResult,
          thoughtSignature: toolCallPart ? toolCallPart.thoughtSignature : undefined
        });
      } else {
        // No more tool calls, we are finished!
        break;
      }
    }

  } catch (err) {
    console.error("Gemini Error:", err);
    sendSSE({ text: "Sorry, I had trouble talking to the AI. Let me try again." });
  }

  res.end();
});

// HEURISTIC MOCK REPLIES IN CASE KEY IS ABSENT
async function runMockFlow(userMessage, sendSSE) {
  const query = userMessage.toLowerCase();
  const delay = (ms) => new Promise(res => setTimeout(res, ms));
  const streamText = async (text) => {
    const words = text.split(" ");
    for (const word of words) {
      sendSSE({ text: word + " " });
      await delay(Math.random() * 40 + 15);
    }
  };

  sendSSE({ status: "Checking records..." });
  await delay(500);

  if (query.includes("pricing") || query.includes("how much") || query.includes("rate") || query.includes("price")) {
    const pricing = await executeTool("check_pricing", { sport: "all" });
    await streamText(`Our rates are:\n- Football: ₹${pricing.footballRate}/hr\n- Cricket: ₹${pricing.cricketRate}/hr\nNote surcharges apply on weekends (+₹50/hr) and peak hours (+₹100/hr from 6 PM to 9 PM).`);
    sendSSE({
      type: "metadata",
      messageType: "text",
      data: pricing,
      quickReplies: ["Book Football", "Book Cricket"]
    });
    return;
  }

  if (query.includes("book") || query.includes("available") || query.includes("slot")) {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    const dateStr = d.toISOString().split('T')[0];
    const avail = await executeTool("check_availability", { date: dateStr, sport: "football" });

    await streamText(`Checking slot availability for Football on ${dateStr}... Here is what's open!`);
    sendSSE({
      type: 'localStorage',
      store: global.localStorage.store
    });
    sendSSE({
      type: "metadata",
      messageType: "slot_card",
      data: {
        date: dateStr,
        sport: "football",
        slots: avail.availableSlots.map(s => ({ slot: s, available: true }))
          .concat(avail.bookedSlots.map(s => ({ slot: s, available: false })))
          .sort((a, b) => {
            const starts = [
              '06:00 AM','07:00 AM','08:00 AM','09:00 AM','10:00 AM','11:00 AM',
              '12:00 PM','01:00 PM','02:00 PM','03:00 PM','04:00 PM','05:00 PM',
              '06:00 PM','07:00 PM','08:00 PM','09:00 PM','10:00 PM'
            ];
            return starts.indexOf(a.slot.split(' – ')[0]) - starts.indexOf(b.slot.split(' – ')[0]);
          })
      },
      quickReplies: avail.availableSlots.slice(0, 3).map(s => `Book ${s.split(' – ')[0]}`)
    });
    return;
  }

  if (query.includes("yes, confirm") || query.includes("confirm booking")) {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    const dateStr = d.toISOString().split('T')[0];
    
    const result = await executeTool("create_booking", {
      name: "Guest Player",
      phone: "9876543210",
      sport: "football",
      date: dateStr,
      slots: ["06:00 PM – 07:00 PM"]
    });

    await streamText("Booking confirmed successfully! 🎉 Here's your booking slip:");
    sendSSE({
      type: 'localStorage',
      store: global.localStorage.store
    });
    sendSSE({
      type: "metadata",
      messageType: "booking_card",
      data: {
        bookingId: result.bookingId,
        sport: result.summary.sport,
        date: result.summary.date,
        displayRange: result.summary.timeRange,
        totalPrice: result.summary.totalPrice.replace('₹', '')
      },
      quickReplies: ["Remind me", "No thanks"]
    });
    return;
  }

  // FAQ fallback
  await streamText("Hi! I'm TurfBot. I can help you check availability, book slots, register for tournaments, check pricing, and cancel bookings. What would you like to do?");
  sendSSE({
    type: "metadata",
    messageType: "text",
    data: {},
    quickReplies: ["Book a Slot", "Check Pricing", "View Tournaments"]
  });
}

export default router;
