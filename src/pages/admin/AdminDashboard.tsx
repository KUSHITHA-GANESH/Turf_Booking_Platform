import { useState, useEffect, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdmin } from '../../context/AdminContext';
import { useBookings, Booking } from '../../context/BookingContext';
import { useTournaments, Tournament, TournamentRegistration } from '../../context/TournamentContext';
import AdminSidebar from '../../components/admin/AdminSidebar';
import BookingDetailDrawer from '../../components/admin/BookingDetailDrawer';
import RegistrationDetailDrawer from '../../components/admin/RegistrationDetailDrawer';
import TournamentForm from '../../components/admin/TournamentForm';
import SlotHeatmap from '../../components/admin/SlotHeatmap';
import BracketGenerator from '../../components/admin/BracketGenerator';
import { AnimatePresence, motion } from 'motion/react';
import { 
  Menu, Eye, Trash2, Calendar, FileText, Check, X,
  Plus, Edit2, ShieldAlert, Award, Copy, Download,
  Send, ExternalLink, CalendarDays, Lock, Unlock
} from 'lucide-react';

// Main Sidebar navigation maps directly to section IDs
type SectionId = 'overview' | 'bookings' | 'tournaments' | 'registrations' | 'pricing' | 'analytics' | 'settings';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { isAuthenticated, pricing, settings, adminTournaments, updatePricing, updateSettings, updateTournaments, verifyPin, updatePin } = useAdmin();
  const { bookings, addBooking, cancelBooking, showToast } = useBookings();
  const { registrations, addRegistration } = useTournaments();

  // Redirect if not logged in
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/admin', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  // Sidebar section state
  const [activeSection, setActiveSection] = useState<SectionId>('overview');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Live clock state
  const [currentTime, setCurrentTime] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // --- MOCK MIGRATIONS & SEED DATA ---
  // Seed local registrations status if missing
  const getExtendedRegistrations = (): (TournamentRegistration & { status: 'pending' | 'approved' | 'rejected' })[] => {
    const regs = registrations || [];
    return regs.map(r => ({
      ...r,
      status: (r as any).status || 'pending'
    }));
  };

  // --- STATE FOR DRAWERS & FORMS ---
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [selectedRegistration, setSelectedRegistration] = useState<TournamentRegistration | null>(null);
  const [editingTournament, setEditingTournament] = useState<Tournament | null>(null);
  const [activeTournamentTab, setActiveTournamentTab] = useState<'list' | 'add'>('list');

  // Block Slots State
  const [blockFormOpen, setBlockFormOpen] = useState(false);
  const [blockStartDate, setBlockStartDate] = useState('');
  const [blockEndDate, setBlockEndDate] = useState('');
  const [blockStartSlot, setBlockStartSlot] = useState("06:00 AM - 07:00 AM");
  const [blockEndSlot, setBlockEndSlot] = useState("06:00 AM - 07:00 AM");
  const [blockReason, setBlockReason] = useState('');

  // Daily Report State
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportText, setReportText] = useState('');

  // WhatsApp Broadcast State
  const [broadcastTarget, setBroadcastTarget] = useState('bookings');
  const [broadcastTemplate, setBroadcastTemplate] = useState("Hi {name}! Friendly reminder about your turf reservation for {sport} on {date} at {slot}. See you there!");
  const [broadcastLinks, setBroadcastLinks] = useState<{ name: string; phone: string; url: string }[]>([]);

  // Danger Zone confirmation states
  const [dangerAction, setDangerAction] = useState<'clear_bookings' | 'clear_regs' | 'reset_all' | 'reset_pin' | null>(null);
  const [dangerConfirmText, setDangerConfirmText] = useState('');

  // Pagination states
  const [bookingsPage, setBookingsPage] = useState(1);
  const [regsPage, setRegsPage] = useState(1);
  const itemsPerPage = 10;

  // Filter States for Slot Bookings
  const [bookingFilterDate, setBookingFilterDate] = useState(new Date().toISOString().split('T')[0]);
  const [bookingFilterSport, setBookingFilterSport] = useState<'all' | 'Football' | 'Cricket'>('all');
  const [bookingSearchQuery, setBookingSearchQuery] = useState('');

  // Filter States for Registrations
  const [regFilterTournament, setRegFilterTournament] = useState('all');
  const [regSearchQuery, setRegSearchQuery] = useState('');

  // Pricing Form State (Live editing support)
  const [priceFootball, setPriceFootball] = useState(pricing.football);
  const [priceCricket, setPriceCricket] = useState(pricing.cricket);
  const [priceFullDay, setPriceFullDay] = useState(pricing.fullDay);
  const [pricePeakSurcharge, setPricePeakSurcharge] = useState(pricing.peakHourSurcharge);
  const [pricePeakStart, setPricePeakStart] = useState(pricing.peakHours.start);
  const [pricePeakEnd, setPricePeakEnd] = useState(pricing.peakHours.end);
  const [priceWeekendSurcharge, setPriceWeekendSurcharge] = useState(pricing.weekendSurcharge);
  const [pricingSuccessMessage, setPricingSuccessMessage] = useState('');

  // General Settings Form State
  const [setTurfName, setSetTurfName] = useState(settings.turfName);
  const [setTurfAddress, setSetTurfAddress] = useState(settings.turfAddress);
  const [setPhone, setSetPhone] = useState(settings.phone);
  const [setEmail, setSetEmail] = useState(settings.email);
  const [setWhatsapp, setSetWhatsapp] = useState(settings.whatsapp);
  const [setOpHoursFrom, setSetOpHoursFrom] = useState(settings.operatingHoursFrom);
  const [setOpHoursTo, setSetOpHoursTo] = useState(settings.operatingHoursTo);
  const [setWelcomeToast, setSetWelcomeToast] = useState(settings.welcomeToast);
  const [setLowSlotsWarning, setSetLowSlotsWarning] = useState(settings.lowSlotsWarning);
  
  // Pin Change Form State
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmNewPin, setConfirmNewPin] = useState('');
  const [pinChangeErrors, setPinChangeErrors] = useState<{ [key: string]: string }>({});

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

  // Sync pricing values when contexts are populated
  useEffect(() => {
    setPriceFootball(pricing.football);
    setPriceCricket(pricing.cricket);
    setPriceFullDay(pricing.fullDay);
    setPricePeakSurcharge(pricing.peakHourSurcharge);
    setPricePeakStart(pricing.peakHours.start);
    setPricePeakEnd(pricing.peakHours.end);
    setPriceWeekendSurcharge(pricing.weekendSurcharge);
  }, [pricing]);

  // Sync settings when loaded
  useEffect(() => {
    setSetTurfName(settings.turfName);
    setSetTurfAddress(settings.turfAddress);
    setSetPhone(settings.phone);
    setSetEmail(settings.email);
    setSetWhatsapp(settings.whatsapp);
    setSetOpHoursFrom(settings.operatingHoursFrom);
    setSetOpHoursTo(settings.operatingHoursTo);
    setSetWelcomeToast(settings.welcomeToast);
    setSetLowSlotsWarning(settings.lowSlotsWarning);
  }, [settings]);

  // --- MOCK DATA DATE FORMATTING ---
  const todayStr = new Date().toISOString().split('T')[0];

  // --- STATS CALCULATIONS ---
  const todayBookings = bookings.filter(b => b.date === todayStr && b.status === 'Confirmed');
  const totalBookingsTodayCount = todayBookings.length;
  
  const totalRevenueToday = todayBookings.reduce((sum, b) => {
    if (b.name === '[BLOCKED]') return sum;
    return sum + (b.totalPrice || 0);
  }, 0);

  const activeRegistrationsCount = registrations.length;

  // Available slots today: 17 total slots. Subtract unique slots booked today
  const bookedSlotsTodaySet = new Set<string>();
  todayBookings.forEach(b => {
    const slots = b.slots || (b.timeSlot ? [b.timeSlot] : []);
    slots.forEach(s => bookedSlotsTodaySet.add(s));
  });
  const slotsAvailableToday = Math.max(0, 17 - bookedSlotsTodaySet.size);

  // --- ACTIVITY FEED GENERATION ---
  const getRecentActivities = () => {
    const activities: { id: string; type: 'booking' | 'registration'; text: string; date: string; timeAgo: string }[] = [];
    
    // 1. Process Bookings
    bookings.forEach(b => {
      const isBlocked = b.name === '[BLOCKED]';
      const actionText = isBlocked 
        ? `Blocked ${b.slots?.length || 1} slots on ${b.date} (Admin)`
        : `${b.name} booked ${b.slots?.length || 1} slot(s) for ${b.sport} on ${b.date}`;
      activities.push({
        id: b.bookingId,
        type: 'booking',
        text: actionText,
        date: b.createdAt || new Date().toISOString(),
        timeAgo: formatTimeAgo(b.createdAt)
      });
    });

    // 2. Process Registrations
    registrations.forEach(r => {
      activities.push({
        id: r.registrationId,
        type: 'registration',
        text: `Team "${r.teamName}" (Cap: ${r.captainName}) registered for ${r.tournamentTitle}`,
        date: r.registeredAt || new Date().toISOString(),
        timeAgo: formatTimeAgo(r.registeredAt)
      });
    });

    // Sort descending by date
    return activities.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 10);
  };

  const formatTimeAgo = (dateStr: string) => {
    if (!dateStr) return 'some time ago';
    const seconds = Math.floor((new Date().getTime() - new Date(dateStr).getTime()) / 1000);
    if (seconds < 60) return 'just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes} min${minutes > 1 ? 's' : ''} ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hr${hours > 1 ? 's' : ''} ago`;
    return new Date(dateStr).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };

  // --- EXPORTS IN CSV FORMAT ---
  const exportCSV = (headers: string[], rows: string[][], filename: string) => {
    const csvContent = headers.join(",") + "\n" + rows.map(r => r.map(cell => `"${(cell || '').replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("CSV Exported successfully!", "success");
  };

  const handleExportBookings = () => {
    const headers = ['Booking ID', 'Player Name', 'Phone', 'Email', 'Sport', 'Date', 'Slots', 'Hours', 'Amount', 'Status', 'Notes', 'Created At'];
    const rows = bookings.map(b => [
      b.bookingId,
      b.name,
      b.phone,
      b.email,
      b.sport,
      b.date,
      (b.slots || [b.timeSlot]).join("; "),
      String(b.totalHours || (b.slots || [b.timeSlot]).length),
      String(b.totalPrice || 0),
      b.status,
      b.notes || '',
      b.createdAt || ''
    ]);
    exportCSV(headers, rows, `turfzone_all_bookings_${todayStr}.csv`);
  };

  const handleExportRegistrations = () => {
    const headers = ['Reg ID', 'Tournament ID', 'Tournament Title', 'Captain Name', 'Team Name', 'Phone', 'Email', 'Players', 'Experience Level', 'Registered At', 'Status', 'Notes'];
    const rows = getExtendedRegistrations().map(r => [
      r.registrationId,
      r.tournamentId,
      r.tournamentTitle,
      r.captainName,
      r.teamName,
      r.phone,
      r.email,
      r.players,
      r.level,
      r.registeredAt,
      r.status,
      r.notes || ''
    ]);
    exportCSV(headers, rows, `turfzone_registrations_${todayStr}.csv`);
  };

  // --- SUBMIT BLOCK SLOTS ---
  const handleBlockSlotsSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!blockStartDate || !blockEndDate || !blockReason) {
      alert("Please fill all blocking details.");
      return;
    }

    const startIdx = TIME_SLOTS.indexOf(blockStartSlot);
    const endIdx = TIME_SLOTS.indexOf(blockEndSlot);

    if (startIdx === -1 || endIdx === -1 || startIdx > endIdx) {
      alert("Invalid time slots range selected.");
      return;
    }

    // Get list of dates in the range
    const datesList: string[] = [];
    let curr = new Date(blockStartDate);
    const end = new Date(blockEndDate);
    while (curr <= end) {
      datesList.push(curr.toISOString().split('T')[0]);
      curr.setDate(curr.getDate() + 1);
    }

    // Create block slots
    const selectedRangeSlots = TIME_SLOTS.slice(startIdx, endIdx + 1);
    const blockList: Booking[] = [];

    datesList.forEach(d => {
      const blockId = "TZ-BLOCK-" + Math.random().toString(36).substring(2, 6).toUpperCase();
      
      const newBlock: Booking = {
        bookingId: blockId,
        name: "[BLOCKED]",
        phone: "N/A",
        email: "admin@turfzone.com",
        sport: "Football", // Arbitrary sport classification
        date: d,
        timeSlot: selectedRangeSlots[0],
        turfName: "TurfZone Arena",
        slots: selectedRangeSlots,
        segments: [{ from: selectedRangeSlots[0].split(" - ")[0], to: selectedRangeSlots[selectedRangeSlots.length - 1].split(" - ")[1] }],
        displayRange: `${selectedRangeSlots[0].split(" - ")[0]} – ${selectedRangeSlots[selectedRangeSlots.length - 1].split(" - ")[1]}`,
        isSplit: false,
        totalHours: selectedRangeSlots.length,
        totalPrice: 0,
        status: "Blocked" as any,
        createdAt: new Date().toISOString(),
        notes: blockReason
      };
      
      // Inject to bookings
      addBooking(newBlock);
    });

    setBlockFormOpen(false);
    setBlockStartDate('');
    setBlockEndDate('');
    setBlockReason('');
  };

  // --- REGISTRATION APPROVAL/REJECTION WORKFLOW ---
  const handleUpdateRegStatus = (regId: string, newStatus: 'approved' | 'rejected') => {
    const updated = registrations.map(r => {
      if (r.registrationId === regId) {
        return {
          ...r,
          status: newStatus
        };
      }
      return r;
    });
    // Save to context/localStorage
    localStorage.setItem('tz_registrations', JSON.stringify(updated));
    // Trigger context load by recreating registration
    window.location.reload(); // Quick refresh to update both contexts reactive states
    showToast(`Registration ${regId} marked as ${newStatus}`, 'success');
  };

  const handleDeleteRegistration = (regId: string) => {
    if (confirm("Are you sure you want to delete this tournament registration? This cannot be undone.")) {
      const updated = registrations.filter(r => r.registrationId !== regId);
      localStorage.setItem('tz_registrations', JSON.stringify(updated));
      window.location.reload();
    }
  };

  // --- PRICING FORM SUBMISSION ---
  const handleSavePricing = (e: FormEvent) => {
    e.preventDefault();
    updatePricing({
      football: Number(priceFootball),
      cricket: Number(priceCricket),
      fullDay: Number(priceFullDay),
      peakHourSurcharge: Number(pricePeakSurcharge),
      peakHours: { start: pricePeakStart, end: pricePeakEnd },
      weekendSurcharge: Number(priceWeekendSurcharge)
    });
    setPricingSuccessMessage("✓ Pricing updated. Changes are live.");
    showToast("Pricing updated successfully!", "success");
    setTimeout(() => setPricingSuccessMessage(''), 4000);
  };

  const handleUpdateTournamentFee = (tId: string, newFee: string) => {
    const updated = adminTournaments.map(t => {
      if (t.id === tId) {
        return { ...t, fee: newFee };
      }
      return t;
    });
    updateTournaments(updated);
    showToast("Tournament entry fee updated!", "success");
  };

  // --- GENERAL SETTINGS SUBMISSION ---
  const handleSaveGeneralSettings = (e: FormEvent) => {
    e.preventDefault();
    updateSettings({
      turfName: setTurfName,
      turfAddress: setTurfAddress,
      phone: setPhone,
      email: setEmail,
      whatsapp: setWhatsapp,
      operatingHoursFrom: setOpHoursFrom,
      operatingHoursTo: setOpHoursTo,
      welcomeToast: setWelcomeToast,
      lowSlotsWarning: setLowSlotsWarning
    });
    showToast("General settings saved successfully!", "success");
  };

  // --- PIN CHANGE SUBMISSION ---
  const handleUpdatePin = (e: FormEvent) => {
    e.preventDefault();
    const errs: { [key: string]: string } = {};

    if (!verifyPin(currentPin)) {
      errs.currentPin = "Current PIN does not match.";
    }

    if (newPin.length < 4 || newPin.length > 6) {
      errs.newPin = "PIN must be between 4 to 6 characters.";
    }

    if (newPin !== confirmNewPin) {
      errs.confirmNewPin = "Confirm PIN does not match new PIN.";
    }

    setPinChangeErrors(errs);

    if (Object.keys(errs).length > 0) return;

    updatePin(newPin);
    setCurrentPin('');
    setNewPin('');
    setConfirmNewPin('');
    showToast("Admin PIN updated successfully!", "success");
  };

  // --- DANGER ZONE ACTIONS ---
  const triggerDangerAction = (type: typeof dangerAction) => {
    setDangerAction(type);
    setDangerConfirmText('');
  };

  const handleDangerConfirm = () => {
    if (dangerConfirmText !== 'CONFIRM') {
      alert("Please type 'CONFIRM' to proceed.");
      return;
    }

    if (dangerAction === 'clear_bookings') {
      localStorage.removeItem('turfzone_bookings');
      localStorage.removeItem('turfzone_initialized');
      showToast("All bookings cleared.", "info");
    } else if (dangerAction === 'clear_regs') {
      localStorage.removeItem('tz_registrations');
      showToast("All tournament registrations cleared.", "info");
    } else if (dangerAction === 'reset_all') {
      localStorage.removeItem('tz_admin_pricing');
      localStorage.removeItem('tz_admin_settings');
      showToast("All settings reset to defaults.", "info");
    } else if (dangerAction === 'reset_pin') {
      localStorage.removeItem('tz_admin_pin');
      showToast("Admin PIN reset to default 'TZ2026'.", "info");
    }

    setDangerAction(null);
    setTimeout(() => window.location.reload(), 1000);
  };

  // --- DAILY REPORT GENERATOR ---
  const handleGenerateDailyReport = () => {
    const todayConfirmed = bookings.filter(b => b.date === todayStr && b.status === 'Confirmed' && b.name !== '[BLOCKED]');
    const todayCancelledCount = bookings.filter(b => b.date === todayStr && b.status === 'Cancelled').length;
    const fbCount = todayConfirmed.filter(b => b.sport === 'Football').length;
    const crCount = todayConfirmed.filter(b => b.sport === 'Cricket').length;
    const regCount = registrations.filter(r => r.registeredAt.startsWith(todayStr)).length;

    // Calculate peak slot today
    const slotCounts: { [key: string]: number } = {};
    todayConfirmed.forEach(b => {
      const slots = b.slots || [b.timeSlot];
      slots.forEach(s => {
        slotCounts[s] = (slotCounts[s] || 0) + 1;
      });
    });

    let peakSlot = 'None';
    let peakCount = 0;
    Object.entries(slotCounts).forEach(([slot, count]) => {
      if (count > peakCount) {
        peakSlot = slot;
        peakCount = count;
      }
    });

    let contactsStr = '';
    todayConfirmed.forEach((b, idx) => {
      contactsStr += `${idx + 1}. ${b.name} — ${b.phone} — ${b.sport} — ${(b.slots || [b.timeSlot]).length} hrs\n`;
    });

    const report = `TurfZone Daily Report — ${todayStr}
─────────────────────────────────
Total Bookings: ${todayConfirmed.length} (Football: ${fbCount}, Cricket: ${crCount})
Total Revenue: ₹${totalRevenueToday}
Peak Slot: ${peakSlot} (${peakCount} booking(s))
Cancelled: ${todayCancelledCount} booking(s)
New Tournament Registrations: ${regCount}
─────────────────────────────────
Player Contacts Today:
${contactsStr || 'No player bookings registered today.'}`;

    setReportText(report);
    setReportModalOpen(true);
  };

  const handleCopyToClipboard = () => {
    navigator.clipboard.writeText(reportText);
    showToast("Report copied to clipboard!", "success");
  };

  const handleDownloadReportText = () => {
    const blob = new Blob([reportText], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `turfzone_daily_report_${todayStr}.txt`;
    link.click();
    showToast("Report downloaded successfully!", "success");
  };

  // --- WHATSAPP BROADCAST MAKER ---
  const handleGenerateWhatsAppBroadcast = () => {
    const links: typeof broadcastLinks = [];
    
    if (broadcastTarget === 'bookings') {
      // Find confirmed bookings for today
      const todayConfirmed = bookings.filter(b => b.date === todayStr && b.status === 'Confirmed' && b.name !== '[BLOCKED]');
      todayConfirmed.forEach(b => {
        const slot = (b.slots || [b.timeSlot]).join(", ");
        const text = broadcastTemplate
          .replace("{name}", b.name)
          .replace("{sport}", b.sport)
          .replace("{date}", b.date)
          .replace("{slot}", slot)
          .replace("{bookingId}", b.bookingId);
        
        links.push({
          name: b.name,
          phone: b.phone,
          url: `https://wa.me/91${b.phone}?text=${encodeURIComponent(text)}`
        });
      });
    } else if (broadcastTarget === 'registrations') {
      registrations.forEach(r => {
        const text = broadcastTemplate
          .replace("{name}", r.captainName)
          .replace("{sport}", "Tournament")
          .replace("{date}", r.registeredAt.split('T')[0])
          .replace("{slot}", r.tournamentTitle)
          .replace("{bookingId}", r.registrationId);

        links.push({
          name: `${r.captainName} (${r.teamName})`,
          phone: r.phone,
          url: `https://wa.me/91${r.phone}?text=${encodeURIComponent(text)}`
        });
      });
    }

    setBroadcastLinks(links);
    if (links.length === 0) {
      showToast("No matching contacts found to broadcast.", "info");
    } else {
      showToast(`Generated ${links.length} WhatsApp broadcast links.`, "success");
    }
  };

  // --- TOURNAMENTS SECTION EDITING & TOGGLING ---
  const handleSaveTournamentForm = (data: any) => {
    if (editingTournament) {
      // Editing Mode
      const updated = adminTournaments.map(t => {
        if (t.id === editingTournament.id) {
          return {
            ...t,
            ...data
          };
        }
        return t;
      });
      updateTournaments(updated);
      setEditingTournament(null);
      showToast("Tournament updated successfully!", "success");
    } else {
      // Adding Mode
      const randomHex = Math.random().toString(36).substring(2, 4).toUpperCase();
      const generatedId = `TZ-T${String(Date.now()).slice(-4)}${randomHex}`;
      
      const newTournament = {
        ...data,
        id: generatedId,
        filled: 0
      };

      const updated = [newTournament, ...adminTournaments];
      updateTournaments(updated);
      setActiveTournamentTab('list');
      showToast("Tournament added successfully!", "success");
    }
  };

  const handleCycleTournamentStatus = (tId: string) => {
    const states: ('open' | 'soon' | 'full' | 'done')[] = ['open', 'soon', 'full', 'done'];
    const updated = adminTournaments.map(t => {
      if (t.id === tId) {
        const currIdx = states.indexOf(t.status);
        const nextIdx = (currIdx + 1) % states.length;
        return {
          ...t,
          status: states[nextIdx]
        };
      }
      return t;
    });
    updateTournaments(updated);
    showToast("Tournament status updated!", "info");
  };

  const handleDeleteTournament = (tId: string) => {
    const hasRegs = registrations.some(r => r.tournamentId === tId);
    if (hasRegs) {
      if (!confirm("WARNING: Teams are already registered for this tournament. Deleting it will keep registrations but remove the tournament card. Proceed?")) {
        return;
      }
    } else {
      if (!confirm("Are you sure you want to delete this tournament?")) {
        return;
      }
    }

    const updated = adminTournaments.filter(t => t.id !== tId);
    updateTournaments(updated);
    showToast("Tournament deleted successfully.", "info");
  };

  // --- FILTERS LOGIC ---
  const filteredBookings = bookings.filter(b => {
    // 1. Date filter
    if (bookingFilterDate && b.date !== bookingFilterDate) return false;
    // 2. Sport filter
    if (bookingFilterSport !== 'all' && b.sport !== bookingFilterSport) return false;
    // 3. Search query
    if (bookingSearchQuery.trim()) {
      const q = bookingSearchQuery.toLowerCase();
      const matchName = b.name.toLowerCase().includes(q);
      const matchId = b.bookingId.toLowerCase().includes(q);
      return matchName || matchId;
    }
    return true;
  });

  const filteredRegistrations = getExtendedRegistrations().filter(r => {
    // 1. Tournament filter
    if (regFilterTournament !== 'all' && r.tournamentTitle !== regFilterTournament) return false;
    // 2. Search query
    if (regSearchQuery.trim()) {
      const q = regSearchQuery.toLowerCase();
      const matchCaptain = r.captainName.toLowerCase().includes(q);
      const matchTeam = r.teamName.toLowerCase().includes(q);
      const matchId = r.registrationId.toLowerCase().includes(q);
      return matchCaptain || matchTeam || matchId;
    }
    return true;
  });

  // Pagination bounds
  const bookingsStartIdx = (bookingsPage - 1) * itemsPerPage;
  const paginatedBookings = filteredBookings.slice(bookingsStartIdx, bookingsStartIdx + itemsPerPage);
  const totalBookingsPages = Math.ceil(filteredBookings.length / itemsPerPage);

  const regsStartIdx = (regsPage - 1) * itemsPerPage;
  const paginatedRegs = filteredRegistrations.slice(regsStartIdx, regsStartIdx + itemsPerPage);
  const totalRegsPages = Math.ceil(filteredRegistrations.length / itemsPerPage);

  // Get unique list of tournaments for filter dropdown
  const uniqueTournamentTitles = Array.from(new Set(adminTournaments.map(t => t.title)));

  // --- ANALYTICS WEEKLY AGGREGATES (Last 7 days) ---
  const getLast7Days = () => {
    const dates: string[] = [];
    const labels: string[] = [];
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      dates.push(d.toISOString().split('T')[0]);
      labels.push(dayNames[d.getDay()]);
    }
    return { dates, labels };
  };

  const last7 = getLast7Days();

  // Bookings count per day
  const bookingsChartData = last7.dates.map(date => {
    return bookings.filter(b => b.date === date && b.status === 'Confirmed').length;
  });

  // Revenue sum per day
  const revenueChartData = last7.dates.map(date => {
    return bookings
      .filter(b => b.date === date && b.status === 'Confirmed' && b.name !== '[BLOCKED]')
      .reduce((sum, b) => sum + (b.totalPrice || 0), 0);
  });

  // Sport distribution count
  const fbTotalCount = bookings.filter(b => b.sport === 'Football' && b.status === 'Confirmed' && b.name !== '[BLOCKED]').length;
  const crTotalCount = bookings.filter(b => b.sport === 'Cricket' && b.status === 'Confirmed' && b.name !== '[BLOCKED]').length;
  const totalSportsCount = fbTotalCount + crTotalCount || 1;
  const fbPercent = Math.round((fbTotalCount / totalSportsCount) * 100);
  const crPercent = Math.round((crTotalCount / totalSportsCount) * 100);

  // All time aggregates
  const totalRevenueAllTime = bookings.reduce((sum, b) => {
    if (b.status === 'Cancelled' || b.name === '[BLOCKED]') return sum;
    return sum + (b.totalPrice || 0);
  }, 0);
  const totalBookingsAllTimeCount = bookings.filter(b => b.status === 'Confirmed' && b.name !== '[BLOCKED]').length;

  // Find most booked slot
  const globalSlotCounts: { [key: string]: number } = {};
  bookings.filter(b => b.status === 'Confirmed' && b.name !== '[BLOCKED]').forEach(b => {
    const slots = b.slots || [b.timeSlot];
    slots.forEach(s => {
      globalSlotCounts[s] = (globalSlotCounts[s] || 0) + 1;
    });
  });

  let globalPeakSlot = 'N/A';
  let globalPeakCount = 0;
  Object.entries(globalSlotCounts).forEach(([slot, count]) => {
    if (count > globalPeakCount) {
      globalPeakSlot = slot;
      globalPeakCount = count;
    }
  });

  return (
    <div className="min-h-screen bg-[#0A0F0D] flex font-sans text-[#E8F5E9] select-none text-left overflow-hidden">
      
      {/* Scrollbar overrides */}
      <style>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none !important;
        }
        .no-scrollbar {
          -ms-overflow-style: none !important;
          scrollbar-width: none !important;
        }
      `}</style>

      {/* FIXED SIDEBAR */}
      <AdminSidebar 
        activeSection={activeSection} 
        setActiveSection={(s) => setActiveSection(s as SectionId)}
        mobileOpen={mobileSidebarOpen}
        setMobileOpen={setMobileSidebarOpen}
      />

      {/* DASHBOARD BODY CONTAINER */}
      <div className="flex-1 md:pl-[220px] flex flex-col h-screen overflow-hidden relative">
        
        {/* TOP LIVE HEADER BAR */}
        <header className="h-16 border-b border-primary/10 px-6 flex items-center justify-between bg-[#111916]/50 backdrop-blur-md sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="md:hidden p-1.5 rounded-lg border border-primary/20 text-primary cursor-pointer hover:bg-primary/5"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h2 className="font-display text-2xl uppercase tracking-widest text-white leading-none">
              {activeSection}
            </h2>
          </div>

          {/* Clock Widget */}
          <div className="hidden sm:flex flex-col text-right font-mono text-[11px] text-[#6B7C72]">
            <span className="font-semibold text-white">
              {currentTime.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </span>
            <span>{currentTime.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
          </div>
        </header>

        {/* MAIN PANEL CONTENT PORT */}
        <main className="flex-grow overflow-y-auto no-scrollbar p-6 space-y-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >

              {/* ===================================================================
                  SECTION 1: OVERVIEW
                  =================================================================== */}
              {activeSection === 'overview' && (
                <div className="space-y-6">
                  {/* Metric Row */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="bg-[#111916] border border-primary/10 rounded-2xl p-5 shadow-sm text-left">
                      <p className="text-[10px] font-mono text-[#6B7C72] uppercase tracking-wider font-bold">Bookings Today</p>
                      <h3 className="text-3xl font-display font-black text-primary mt-1 tracking-wide">{totalBookingsTodayCount}</h3>
                    </div>
                    <div className="bg-[#111916] border border-primary/10 rounded-2xl p-5 shadow-sm text-left">
                      <p className="text-[10px] font-mono text-[#6B7C72] uppercase tracking-wider font-bold">Revenue Today</p>
                      <h3 className="text-3xl font-display font-black text-accent mt-1 tracking-wide">₹{totalRevenueToday}</h3>
                    </div>
                    <div className="bg-[#111916] border border-primary/10 rounded-2xl p-5 shadow-sm text-left">
                      <p className="text-[10px] font-mono text-[#6B7C72] uppercase tracking-wider font-bold">Active Tournaments</p>
                      <h3 className="text-3xl font-display font-black text-[#5bc8ff] mt-1 tracking-wide">{activeRegistrationsCount} Regs</h3>
                    </div>
                    <div className="bg-[#111916] border border-primary/10 rounded-2xl p-5 shadow-sm text-left">
                      <p className="text-[10px] font-mono text-[#6B7C72] uppercase tracking-wider font-bold">Available Slots Today</p>
                      <h3 className="text-3xl font-display font-black text-primary mt-1 tracking-wide">{slotsAvailableToday} / 17</h3>
                    </div>
                  </div>

                  {/* Quick Actions Band */}
                  <div className="bg-[#111916] border border-primary/10 rounded-3xl p-5 flex flex-wrap gap-4 items-center">
                    <span className="text-xs font-mono text-[#6B7C72] uppercase font-bold tracking-wider mr-2">Quick Commands:</span>
                    <button 
                      onClick={() => { setActiveSection('tournaments'); setActiveTournamentTab('add'); }}
                      className="px-4 py-2 border border-primary/30 hover:border-primary text-primary hover:bg-primary/5 text-xs font-bold font-mono uppercase rounded-xl transition-all cursor-pointer"
                    >
                      + Add Tournament
                    </button>
                    <button 
                      onClick={() => setActiveSection('pricing')}
                      className="px-4 py-2 border border-primary/30 hover:border-primary text-primary hover:bg-primary/5 text-xs font-bold font-mono uppercase rounded-xl transition-all cursor-pointer"
                    >
                      Update Pricing Rates
                    </button>
                    <button 
                      onClick={handleExportBookings}
                      className="px-4 py-2 border border-accent/30 hover:border-accent text-accent hover:bg-accent/5 text-xs font-bold font-mono uppercase rounded-xl transition-all cursor-pointer"
                    >
                      Export Bookings CSV
                    </button>
                  </div>

                  {/* Two Column details row */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Activity Feed Left (8 cols) */}
                    <div className="lg:col-span-8 bg-[#111916] border border-primary/10 rounded-3xl p-6 space-y-4">
                      <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-350 border-b border-primary/5 pb-2">
                        RECENT ACTIVITY FEED
                      </h3>
                      <div className="space-y-3.5 max-h-[380px] overflow-y-auto no-scrollbar">
                        {getRecentActivities().length === 0 ? (
                          <p className="text-xs text-slate-500 font-mono py-8 text-center">No recent actions recorded.</p>
                        ) : (
                          getRecentActivities().map((act) => (
                            <div key={act.id + act.date} className="flex items-start gap-3 text-xs font-sans">
                              <span className={`w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0 ${
                                act.type === 'booking' ? 'bg-[#00C853]' : 'bg-[#FFD600]'
                              }`} />
                              <div className="flex-1 space-y-0.5">
                                <p className="text-slate-200 leading-snug font-medium">{act.text}</p>
                                <p className="text-[10px] font-mono text-[#6B7C72]">{act.timeAgo} ({new Date(act.date).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })})</p>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Upcoming Tournaments Widget Right (4 cols) */}
                    <div className="lg:col-span-4 bg-[#111916] border border-primary/10 rounded-3xl p-6 space-y-4">
                      <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-350 border-b border-primary/5 pb-2">
                        UPCOMING TOURNAMENTS
                      </h3>
                      <div className="space-y-4">
                        {adminTournaments.filter(t => t.status !== 'done').slice(0, 3).map((t) => {
                          const fillPercent = (t.filled / t.slots) * 100;
                          return (
                            <div key={t.id} className="space-y-2 text-xs font-mono">
                              <div className="flex justify-between items-start gap-2">
                                <span className="font-sans font-bold text-slate-100 uppercase truncate max-w-[150px]" title={t.title}>
                                  {t.title}
                                </span>
                                <span className={`text-[8px] font-mono font-black px-2 py-0.5 rounded border uppercase ${
                                  t.status === 'open' ? 'bg-emerald-500/10 text-emerald-450 border-emerald-500/20' : 'bg-amber-500/10 text-amber-450 border-amber-500/20'
                                }`}>
                                  {t.status}
                                </span>
                              </div>
                              <p className="text-[10px] text-[#6B7C72]">{t.date}</p>
                              <div className="space-y-1">
                                <div className="flex justify-between text-[9px] text-[#6B7C72]">
                                  <span>Slots Filled</span>
                                  <span>{t.filled} / {t.slots}</span>
                                </div>
                                <div className="w-full h-1.5 bg-[#0A0F0D] rounded-full overflow-hidden">
                                  <div className="h-full bg-primary rounded-full" style={{ width: `${fillPercent}%` }} />
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ===================================================================
                  SECTION 2: SLOT BOOKINGS
                  =================================================================== */}
              {activeSection === 'bookings' && (
                <div className="space-y-6">
                  {/* Controls Header */}
                  <div className="bg-[#111916] border border-primary/10 rounded-3xl p-5 flex flex-wrap gap-4 items-center justify-between">
                    <div className="flex flex-wrap gap-3 items-center">
                      <input 
                        type="date"
                        value={bookingFilterDate}
                        onChange={(e) => { setBookingFilterDate(e.target.value); setBookingsPage(1); }}
                        className="bg-[#0A0F0D] border border-primary/15 outline-none text-[#E8F5E9] text-xs px-3.5 py-2.5 rounded-xl font-mono"
                      />

                      <div className="flex bg-[#0A0F0D] border border-primary/15 rounded-xl p-1">
                        {(['all', 'Football', 'Cricket'] as const).map((s) => (
                          <button
                            key={s}
                            onClick={() => { setBookingFilterSport(s); setBookingsPage(1); }}
                            className={`px-3 py-1.5 rounded-lg text-[10px] font-mono uppercase tracking-wider transition-all cursor-pointer ${
                              bookingFilterSport === s
                                ? 'bg-primary text-black font-bold'
                                : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            {s}
                          </button>
                        ))}
                      </div>

                      <input 
                        type="text"
                        placeholder="Search by player or ID..."
                        value={bookingSearchQuery}
                        onChange={(e) => { setBookingSearchQuery(e.target.value); setBookingsPage(1); }}
                        className="bg-[#0A0F0D] border border-primary/15 outline-none text-[#E8F5E9] text-xs px-3.5 py-2.5 rounded-xl w-48 font-sans"
                      />
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => setBlockFormOpen(true)}
                        className="px-4 py-2.5 bg-[#FFD600]/10 border border-[#FFD600]/30 hover:border-accent text-accent hover:bg-accent/15 text-xs font-bold font-mono uppercase rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
                      >
                        <Lock className="w-3.5 h-3.5" />
                        <span>Block Slots</span>
                      </button>
                      <button 
                        onClick={handleExportBookings}
                        className="px-4 py-2.5 bg-primary text-black font-bold text-xs rounded-xl uppercase tracking-wider hover:bg-emerald-400 transition-all cursor-pointer font-bold flex items-center gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Export CSV</span>
                      </button>
                    </div>
                  </div>

                  {/* Block Slots Panel (Modal) */}
                  {blockFormOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
                      <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setBlockFormOpen(false)} />
                      <div className="bg-[#111916] border border-primary/20 rounded-3xl p-6 w-full max-w-[440px] shadow-2xl relative z-10 space-y-6 text-left">
                        <div className="flex justify-between items-start border-b border-primary/10 pb-3">
                          <div>
                            <span className="text-[10px] font-mono text-primary tracking-[2px] uppercase block">Security Hold</span>
                            <h3 className="text-lg font-bold text-white uppercase tracking-wider font-display">Block Arena Slots</h3>
                          </div>
                          <button onClick={() => setBlockFormOpen(false)} className="p-1.5 rounded-lg border border-primary/10 text-slate-400 hover:text-primary cursor-pointer"><X className="w-4 h-4" /></button>
                        </div>
                        <form onSubmit={handleBlockSlotsSubmit} className="space-y-4 text-xs">
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                              <label className="block font-mono uppercase text-slate-400">Start Date *</label>
                              <input type="date" value={blockStartDate} onChange={(e) => setBlockStartDate(e.target.value)} className="w-full bg-[#0A0F0D] border border-primary/10 text-[#E8F5E9] p-3 rounded-xl font-mono outline-none focus:border-primary"/>
                            </div>
                            <div className="space-y-1.5">
                              <label className="block font-mono uppercase text-slate-400">End Date *</label>
                              <input type="date" value={blockEndDate} onChange={(e) => setBlockEndDate(e.target.value)} className="w-full bg-[#0A0F0D] border border-primary/10 text-[#E8F5E9] p-3 rounded-xl font-mono outline-none focus:border-primary"/>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                              <label className="block font-mono uppercase text-slate-400">From Slot *</label>
                              <select value={blockStartSlot} onChange={(e) => setBlockStartSlot(e.target.value)} className="w-full bg-[#0A0F0D] border border-primary/10 text-slate-200 p-3 rounded-xl outline-none focus:border-primary cursor-pointer">
                                {TIME_SLOTS.map(t => <option key={t} value={t}>{t}</option>)}
                              </select>
                            </div>
                            <div className="space-y-1.5">
                              <label className="block font-mono uppercase text-slate-400">To Slot *</label>
                              <select value={blockEndSlot} onChange={(e) => setBlockEndSlot(e.target.value)} className="w-full bg-[#0A0F0D] border border-primary/10 text-slate-200 p-3 rounded-xl outline-none focus:border-primary cursor-pointer">
                                {TIME_SLOTS.map(t => <option key={t} value={t}>{t}</option>)}
                              </select>
                            </div>
                          </div>
                          <div className="space-y-1.5">
                            <label className="block font-mono uppercase text-slate-400">Reason / Description *</label>
                            <input type="text" placeholder="e.g. Field Maintenance / Private Event" value={blockReason} onChange={(e) => setBlockReason(e.target.value)} className="w-full bg-[#0A0F0D] border border-primary/10 text-[#E8F5E9] p-3 rounded-xl outline-none focus:border-primary font-sans"/>
                          </div>
                          <button type="submit" className="w-full py-3 bg-primary text-black font-semibold rounded-xl text-center uppercase tracking-wider font-bold hover:bg-emerald-400 cursor-pointer">Save Blocked Hold</button>
                        </form>
                      </div>
                    </div>
                  )}

                  {/* Bookings Table */}
                  <div className="bg-[#111916] border border-primary/10 rounded-3xl overflow-hidden">
                    <div className="overflow-x-auto no-scrollbar">
                      <table className="w-full text-xs text-[#E8F5E9] text-left border-collapse">
                        <thead className="bg-[#0A0F0D]/75 text-[10px] font-mono text-[#6B7C72] uppercase tracking-wider border-b border-primary/10">
                          <tr>
                            <th className="px-5 py-4">Booking ID</th>
                            <th className="px-5 py-4">Player Name</th>
                            <th className="px-5 py-4">Sport</th>
                            <th className="px-5 py-4">Date</th>
                            <th className="px-5 py-4">Time Slot(s)</th>
                            <th className="px-5 py-4">Duration</th>
                            <th className="px-5 py-4">Amount</th>
                            <th className="px-5 py-4">Status</th>
                            <th className="px-5 py-4 text-center">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-primary/5">
                          {paginatedBookings.length === 0 ? (
                            <tr>
                              <td colSpan={9} className="text-center py-12 text-slate-500 font-mono">No bookings matched filters.</td>
                            </tr>
                          ) : (
                            paginatedBookings.map((b) => {
                              const isBlocked = b.name === '[BLOCKED]';
                              const bSlots = b.slots || [b.timeSlot];
                              return (
                                <tr key={b.bookingId} className="hover:bg-[#1C2622]/20 transition-colors">
                                  <td className="px-5 py-4 font-mono font-bold text-slate-350">{b.bookingId}</td>
                                  <td className="px-5 py-4 font-sans font-semibold">
                                    {isBlocked ? (
                                      <span className="text-[#FFD600] flex items-center gap-1">
                                        <Lock className="w-3.5 h-3.5" /> Blocked Hold
                                      </span>
                                    ) : b.name}
                                  </td>
                                  <td className="px-5 py-4">
                                    <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-mono ${
                                      b.sport === 'Cricket' ? 'bg-[#FFD600]/10 text-[#FFD600]' : 'bg-[#00C853]/10 text-primary'
                                    }`}>
                                      {b.sport}
                                    </span>
                                  </td>
                                  <td className="px-5 py-4 font-mono text-[11px] text-[#6B7C72]">{b.date}</td>
                                  <td className="px-5 py-4 truncate max-w-[160px]" title={bSlots.join(", ")}>{bSlots.join(", ")}</td>
                                  <td className="px-5 py-4 font-mono">{b.totalHours || bSlots.length} hr(s)</td>
                                  <td className="px-5 py-4 font-mono font-semibold">
                                    {isBlocked ? '—' : `₹${b.totalPrice}`}
                                  </td>
                                  <td className="px-5 py-4">
                                    <span className={`text-[9px] uppercase tracking-wider font-mono font-bold px-2 py-0.5 rounded ${
                                      b.status === 'Confirmed' ? 'bg-emerald-500/10 text-emerald-450 border border-emerald-500/15' :
                                      b.status === 'Cancelled' ? 'bg-rose-500/10 text-rose-450 border border-rose-500/15' :
                                      'bg-amber-500/10 text-amber-450 border border-amber-500/15'
                                    }`}>
                                      {b.status}
                                    </span>
                                  </td>
                                  <td className="px-5 py-4 text-center">
                                    <div className="flex items-center justify-center gap-2">
                                      <button 
                                        onClick={() => setSelectedBooking(b)}
                                        className="p-1.5 rounded-lg bg-[#0A0F0D] hover:bg-primary/10 border border-primary/10 hover:border-primary text-slate-300 hover:text-primary transition-all cursor-pointer"
                                        title="View Details"
                                      >
                                        <Eye className="w-4 h-4" />
                                      </button>
                                      {b.status === 'Confirmed' && (
                                        <button 
                                          onClick={() => cancelBooking(b.bookingId)}
                                          className="p-1.5 rounded-lg bg-[#0A0F0D] hover:bg-red-500/10 border border-red-500/10 hover:border-red-500 text-slate-400 hover:text-red-400 transition-all cursor-pointer"
                                          title="Cancel Slot"
                                        >
                                          <Trash2 className="w-4 h-4" />
                                        </button>
                                      )}
                                    </div>
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>

                    {/* Pagination control */}
                    {totalBookingsPages > 1 && (
                      <div className="p-4 bg-[#0A0F0D]/75 border-t border-primary/5 flex items-center justify-between text-xs font-mono text-[#6B7C72]">
                        <span>Showing {bookingsStartIdx + 1}–{Math.min(bookingsStartIdx + itemsPerPage, filteredBookings.length)} of {filteredBookings.length} bookings</span>
                        <div className="flex gap-2">
                          <button
                            disabled={bookingsPage === 1}
                            onClick={() => setBookingsPage(p => Math.max(1, p - 1))}
                            className="px-3 py-1 bg-[#111916] border border-primary/10 text-slate-350 hover:text-primary rounded disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                          >
                            Prev
                          </button>
                          <button
                            disabled={bookingsPage === totalBookingsPages}
                            onClick={() => setBookingsPage(p => Math.min(totalBookingsPages, p + 1))}
                            className="px-3 py-1 bg-[#111916] border border-primary/10 text-slate-350 hover:text-primary rounded disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                          >
                            Next
                          </button>
                        </div>
                      </div>
                    )}

                  </div>
                </div>
              )}

              {/* ===================================================================
                  SECTION 3: TOURNAMENTS
                  =================================================================== */}
              {activeSection === 'tournaments' && (
                <div className="space-y-6">
                  {/* Tab Selector */}
                  <div className="flex border-b border-primary/15 pb-1">
                    <button
                      onClick={() => { setActiveTournamentTab('list'); setEditingTournament(null); }}
                      className={`px-5 py-2.5 text-xs font-mono uppercase tracking-wider border-b-2 font-bold cursor-pointer transition-all ${
                        activeTournamentTab === 'list'
                          ? 'border-primary text-primary'
                          : 'border-transparent text-[#6B7C72] hover:text-primary'
                      }`}
                    >
                      Active Tournaments
                    </button>
                    <button
                      onClick={() => { setActiveTournamentTab('add'); setEditingTournament(null); }}
                      className={`px-5 py-2.5 text-xs font-mono uppercase tracking-wider border-b-2 font-bold cursor-pointer transition-all ${
                        activeTournamentTab === 'add'
                          ? 'border-primary text-primary'
                          : 'border-transparent text-[#6B7C72] hover:text-primary'
                      }`}
                    >
                      {editingTournament ? 'Edit Tournament' : 'Add New Tournament'}
                    </button>
                  </div>

                  {activeTournamentTab === 'list' ? (
                    <div className="grid grid-cols-1 gap-6">
                      {adminTournaments.length === 0 ? (
                        <div className="text-center py-20 bg-[#111916] rounded-3xl border border-primary/10">No tournaments registered.</div>
                      ) : (
                        adminTournaments.map((t) => {
                          const fillPercent = (t.filled / t.slots) * 15; // standard scaling helper
                          const filledTeams = t.filled;
                          const totalSlots = t.slots;
                          const fillPercentage = (filledTeams / totalSlots) * 100;
                          
                          return (
                            <div key={t.id} className="bg-[#111916] border border-primary/10 rounded-3xl p-6 flex flex-col gap-6 text-left">
                              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                                <div className="space-y-1">
                                  <div className="flex items-center gap-2">
                                    <span className="text-[9px] uppercase font-mono px-2 py-0.5 rounded bg-primary/15 border border-primary/30 text-primary font-bold">
                                      {t.sport}
                                    </span>
                                    <span className={`text-[9px] uppercase font-mono px-2 py-0.5 rounded border font-bold ${
                                      t.status === 'open' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25' :
                                      t.status === 'soon' ? 'bg-amber-500/10 text-amber-400 border-amber-500/25' :
                                      t.status === 'full' ? 'bg-rose-500/10 text-rose-400 border-rose-500/25' :
                                      'bg-slate-500/10 text-slate-400 border-slate-500/25'
                                    }`}>
                                      {t.status}
                                    </span>
                                  </div>
                                  <h3 className="text-xl font-display font-black text-white uppercase tracking-wider">{t.title}</h3>
                                  <p className="text-xs text-[#6B7C72] font-mono">{t.org} · {t.date}</p>
                                </div>
                                <div className="text-right space-y-2 w-full md:w-auto">
                                  <div className="flex justify-between md:justify-end gap-6 text-xs font-mono">
                                    <div>
                                      <span className="text-[#6B7C72] block">Filled Ratio:</span>
                                      <span className="text-white font-bold">{filledTeams} / {totalSlots} Teams</span>
                                    </div>
                                    <div>
                                      <span className="text-[#6B7C72] block">Prize Pool:</span>
                                      <span className="text-accent font-bold">{t.prize}</span>
                                    </div>
                                  </div>
                                  
                                  {/* Progress bar */}
                                  <div className="w-full md:w-48 h-2 bg-[#0A0F0D] rounded-full overflow-hidden border border-primary/5">
                                    <div className="h-full bg-primary rounded-full" style={{ width: `${fillPercentage}%` }} />
                                  </div>
                                </div>
                              </div>

                              {/* BRACKET WIDGET DISPLAY */}
                              {(t.status === 'open' || t.status === 'soon' || localStorage.getItem(`tz_bracket_${t.id}`)) && (
                                <div className="pt-4 border-t border-primary/5">
                                  <BracketGenerator tournament={t} />
                                </div>
                              )}

                              {/* Actions Bar */}
                              <div className="flex justify-between items-center pt-4 border-t border-primary/5">
                                <span className="text-[10px] font-mono text-[#6B7C72]">Venue: {t.venue} · Fee: {t.fee}</span>
                                <div className="flex gap-2">
                                  <button
                                    onClick={() => { setEditingTournament(t); setActiveTournamentTab('add'); }}
                                    className="p-2 bg-[#0A0F0D] hover:bg-primary/10 border border-primary/10 hover:border-primary text-slate-450 hover:text-primary rounded-xl transition-all cursor-pointer text-xs flex items-center gap-1.5"
                                  >
                                    <Edit2 className="w-3.5 h-3.5" />
                                    <span>Edit</span>
                                  </button>
                                  <button
                                    onClick={() => handleCycleTournamentStatus(t.id)}
                                    className="p-2 bg-[#0A0F0D] hover:bg-[#FFD600]/10 border border-[#FFD600]/10 hover:border-accent text-slate-450 hover:text-accent rounded-xl transition-all cursor-pointer text-xs flex items-center gap-1.5"
                                    title="Cycle status: open -> soon -> full -> done"
                                  >
                                    <Award className="w-3.5 h-3.5" />
                                    <span>Cycle Status</span>
                                  </button>
                                  <button
                                    onClick={() => handleDeleteTournament(t.id)}
                                    className="p-2 bg-[#0A0F0D] hover:bg-red-500/10 border border-red-500/10 hover:border-red-500 text-slate-450 hover:text-red-400 rounded-xl transition-all cursor-pointer text-xs flex items-center gap-1.5"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    <span>Delete</span>
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  ) : (
                    <div className="bg-[#111916] border border-primary/10 rounded-3xl p-6">
                      <TournamentForm 
                        initialData={editingTournament} 
                        onSave={handleSaveTournamentForm}
                        onCancel={() => { setActiveTournamentTab('list'); setEditingTournament(null); }}
                      />
                    </div>
                  )}
                </div>
              )}

              {/* ===================================================================
                  SECTION 4: REGISTRATIONS
                  =================================================================== */}
              {activeSection === 'registrations' && (
                <div className="space-y-6">
                  {/* Controls header */}
                  <div className="bg-[#111916] border border-primary/10 rounded-3xl p-5 flex flex-wrap gap-4 items-center justify-between">
                    <div className="flex flex-wrap gap-3 items-center">
                      <select
                        value={regFilterTournament}
                        onChange={(e) => { setRegFilterTournament(e.target.value); setRegsPage(1); }}
                        className="bg-[#0A0F0D] border border-primary/15 outline-none text-[#E8F5E9] text-xs px-3.5 py-2.5 rounded-xl font-sans cursor-pointer max-w-xs"
                      >
                        <option value="all">All Tournaments</option>
                        {uniqueTournamentTitles.map(t => <option key={t} value={t}>{t}</option>)}
                      </select>

                      <input 
                        type="text"
                        placeholder="Search by team, captain, ID..."
                        value={regSearchQuery}
                        onChange={(e) => { setRegSearchQuery(e.target.value); setRegsPage(1); }}
                        className="bg-[#0A0F0D] border border-primary/15 outline-none text-[#E8F5E9] text-xs px-3.5 py-2.5 rounded-xl w-48 font-sans"
                      />
                    </div>

                    <button 
                      onClick={handleExportRegistrations}
                      className="px-4 py-2.5 bg-primary text-black font-bold text-xs rounded-xl uppercase tracking-wider hover:bg-emerald-400 transition-all cursor-pointer font-bold flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export CSV</span>
                    </button>
                  </div>

                  {/* Table */}
                  <div className="bg-[#111916] border border-primary/10 rounded-3xl overflow-hidden">
                    <div className="overflow-x-auto no-scrollbar">
                      <table className="w-full text-xs text-[#E8F5E9] text-left border-collapse">
                        <thead className="bg-[#0A0F0D]/75 text-[10px] font-mono text-[#6B7C72] uppercase tracking-wider border-b border-primary/10">
                          <tr>
                            <th className="px-5 py-4">Reg ID</th>
                            <th className="px-5 py-4">Tournament</th>
                            <th className="px-5 py-4">Captain</th>
                            <th className="px-5 py-4">Team Name</th>
                            <th className="px-5 py-4">Phone</th>
                            <th className="px-5 py-4">Email</th>
                            <th className="px-5 py-4">Roster</th>
                            <th className="px-5 py-4">Level</th>
                            <th className="px-5 py-4">Status</th>
                            <th className="px-5 py-4 text-center">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-primary/5">
                          {paginatedRegs.length === 0 ? (
                            <tr>
                              <td colSpan={10} className="text-center py-12 text-slate-500 font-mono">No registrations matched filters.</td>
                            </tr>
                          ) : (
                            paginatedRegs.map((r) => (
                              <tr key={r.registrationId} className="hover:bg-[#1C2622]/20 transition-colors">
                                <td className="px-5 py-4 font-mono font-bold text-slate-350">{r.registrationId}</td>
                                <td className="px-5 py-4 font-sans font-semibold truncate max-w-[150px]" title={r.tournamentTitle}>{r.tournamentTitle}</td>
                                <td className="px-5 py-4 font-sans font-medium text-slate-200">{r.captainName}</td>
                                <td className="px-5 py-4 font-sans font-bold text-white uppercase italic tracking-wide">{r.teamName}</td>
                                <td className="px-5 py-4 font-mono">{r.phone}</td>
                                <td className="px-5 py-4 font-sans text-slate-400 truncate max-w-[120px]">{r.email}</td>
                                <td className="px-5 py-4 font-mono">{r.players} Players</td>
                                <td className="px-5 py-4">
                                  <span className="px-2 py-0.5 rounded text-[10px] uppercase font-mono bg-primary/10 text-primary border border-primary/20">
                                    {r.level}
                                  </span>
                                </td>
                                <td className="px-5 py-4">
                                  <span className={`text-[9px] uppercase tracking-wider font-mono font-bold px-2 py-0.5 rounded ${
                                    r.status === 'approved' ? 'bg-emerald-500/10 text-emerald-450 border border-emerald-500/25' :
                                    r.status === 'rejected' ? 'bg-rose-500/10 text-rose-450 border border-rose-500/25' :
                                    'bg-amber-500/10 text-amber-450 border border-amber-500/25'
                                  }`}>
                                    {r.status}
                                  </span>
                                </td>
                                <td className="px-5 py-4 text-center">
                                  <div className="flex items-center justify-center gap-1.5">
                                    <button 
                                      onClick={() => setSelectedRegistration(r)}
                                      className="p-1.5 rounded-lg bg-[#0A0F0D] hover:bg-primary/10 border border-primary/10 hover:border-primary text-slate-300 hover:text-primary transition-all cursor-pointer"
                                      title="View Details"
                                    >
                                      <Eye className="w-3.5 h-3.5" />
                                    </button>
                                    <button 
                                      onClick={() => handleUpdateRegStatus(r.registrationId, 'approved')}
                                      className="p-1.5 rounded-lg bg-[#0A0F0D] hover:bg-emerald-555/15 border border-emerald-555/10 hover:border-emerald-500 text-emerald-400 hover:text-emerald-300 transition-all cursor-pointer"
                                      title="Approve Team"
                                    >
                                      <Check className="w-3.5 h-3.5" />
                                    </button>
                                    <button 
                                      onClick={() => handleUpdateRegStatus(r.registrationId, 'rejected')}
                                      className="p-1.5 rounded-lg bg-[#0A0F0D] hover:bg-rose-500/15 border border-rose-500/10 hover:border-rose-500 text-rose-400 hover:text-rose-300 transition-all cursor-pointer"
                                      title="Reject Team"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                    </button>
                                    <button 
                                      onClick={() => handleDeleteRegistration(r.registrationId)}
                                      className="p-1.5 rounded-lg bg-[#0A0F0D] hover:bg-red-500/10 border border-red-500/10 hover:border-red-500 text-slate-400 hover:text-red-400 transition-all cursor-pointer"
                                      title="Delete Registration"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>

                    {/* Pagination */}
                    {totalRegsPages > 1 && (
                      <div className="p-4 bg-[#0A0F0D]/75 border-t border-primary/5 flex items-center justify-between text-xs font-mono text-[#6B7C72]">
                        <span>Showing {regsStartIdx + 1}–{Math.min(regsStartIdx + itemsPerPage, filteredRegistrations.length)} of {filteredRegistrations.length} registrations</span>
                        <div className="flex gap-2">
                          <button
                            disabled={regsPage === 1}
                            onClick={() => setRegsPage(p => Math.max(1, p - 1))}
                            className="px-3 py-1 bg-[#111916] border border-primary/10 text-slate-350 hover:text-primary rounded disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                          >
                            Prev
                          </button>
                          <button
                            disabled={regsPage === totalRegsPages}
                            onClick={() => setRegsPage(p => Math.min(totalRegsPages, p + 1))}
                            className="px-3 py-1 bg-[#111916] border border-primary/10 text-slate-350 hover:text-primary rounded disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                          >
                            Next
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ===================================================================
                  SECTION 5: PRICING
                  =================================================================== */}
              {activeSection === 'pricing' && (
                <div className="space-y-6">
                  {/* Pricing Form */}
                  <form onSubmit={handleSavePricing} className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-left">
                    {/* BASE RATES CARD */}
                    <div className="bg-[#111916] border border-primary/10 rounded-3xl p-6 space-y-4">
                      <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-350 border-b border-primary/5 pb-2">
                        BASE RATES & FLAT RATES
                      </h3>
                      
                      <div className="space-y-4 text-xs font-mono">
                        <div className="space-y-1.5">
                          <label className="block text-slate-400">Football Hourly Rate (₹)</label>
                          <input 
                            type="number" 
                            min={100} 
                            step={50}
                            value={priceFootball}
                            onChange={(e) => setPriceFootball(Number(e.target.value))}
                            className="w-full bg-[#0A0F0D] border border-primary/10 text-[#E8F5E9] p-3.5 rounded-xl outline-none focus:border-primary"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="block text-slate-400">Cricket Hourly Rate (₹)</label>
                          <input 
                            type="number" 
                            min={100} 
                            step={50}
                            value={priceCricket}
                            onChange={(e) => setPriceCricket(Number(e.target.value))}
                            className="w-full bg-[#0A0F0D] border border-primary/10 text-[#E8F5E9] p-3.5 rounded-xl outline-none focus:border-primary"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="block text-slate-400">Full Day Rate (₹)</label>
                          <input 
                            type="number" 
                            min={1000} 
                            step={100}
                            value={priceFullDay}
                            onChange={(e) => setPriceFullDay(Number(e.target.value))}
                            className="w-full bg-[#0A0F0D] border border-primary/10 text-[#E8F5E9] p-3.5 rounded-xl outline-none focus:border-primary"
                          />
                        </div>
                      </div>
                    </div>

                    {/* SURCHARGES CARD */}
                    <div className="bg-[#111916] border border-primary/10 rounded-3xl p-6 space-y-4">
                      <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-350 border-b border-primary/5 pb-2">
                        PEAK HOUR & WEEKEND SURCHARGES
                      </h3>
                      
                      <div className="space-y-4 text-xs font-mono">
                        <div className="space-y-1.5">
                          <label className="block text-slate-400">Peak Hour Surcharge (₹ extra per hour)</label>
                          <input 
                            type="number" 
                            min={0}
                            value={pricePeakSurcharge}
                            onChange={(e) => setPricePeakSurcharge(Number(e.target.value))}
                            className="w-full bg-[#0A0F0D] border border-primary/10 text-[#E8F5E9] p-3.5 rounded-xl outline-none focus:border-primary"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label className="block text-slate-400">Peak Hours From</label>
                            <input 
                              type="time" 
                              value={pricePeakStart}
                              onChange={(e) => setPricePeakStart(e.target.value)}
                              className="w-full bg-[#0A0F0D] border border-primary/10 text-[#E8F5E9] p-3.5 rounded-xl outline-none focus:border-primary font-mono"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="block text-slate-400">Peak Hours To</label>
                            <input 
                              type="time" 
                              value={pricePeakEnd}
                              onChange={(e) => setPricePeakEnd(e.target.value)}
                              className="w-full bg-[#0A0F0D] border border-primary/10 text-[#E8F5E9] p-3.5 rounded-xl outline-none focus:border-primary font-mono"
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="block text-slate-400">Weekend Surcharge (₹ extra per hour)</label>
                          <input 
                            type="number" 
                            min={0}
                            value={priceWeekendSurcharge}
                            onChange={(e) => setPriceWeekendSurcharge(Number(e.target.value))}
                            className="w-full bg-[#0A0F0D] border border-primary/10 text-[#E8F5E9] p-3.5 rounded-xl outline-none focus:border-primary"
                          />
                        </div>
                      </div>
                    </div>

                    {/* LIVE PREVIEW & SAVE CARD */}
                    <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6 bg-[#111916] border border-primary/10 rounded-3xl p-6 items-center">
                      {/* Preview info */}
                      <div className="space-y-3">
                        <span className="text-[10px] font-mono text-accent uppercase font-black tracking-widest block">Live Rates Preview</span>
                        <div className="space-y-1.5 text-sm font-mono text-[#E8F5E9]">
                          <p>⚽ Football: <strong className="text-white">₹{priceFootball}</strong> / hr</p>
                          <p>🏏 Net Cricket: <strong className="text-white">₹{priceCricket}</strong> / hr</p>
                          <p>📅 Full Day Field Rental: <strong className="text-white">₹{priceFullDay}</strong></p>
                          {pricePeakSurcharge > 0 && (
                            <p className="text-amber-400 text-xs">⚡ Peak Hours ({pricePeakStart}–{pricePeakEnd}): +₹{pricePeakSurcharge} / hr</p>
                          )}
                          {priceWeekendSurcharge > 0 && (
                            <p className="text-amber-400 text-xs">🎉 Weekend Booking Surcharge: +₹{priceWeekendSurcharge} / hr</p>
                          )}
                        </div>
                      </div>
                      
                      {/* Save Panel */}
                      <div className="space-y-4 text-center">
                        {pricingSuccessMessage && (
                          <div className="text-xs font-mono text-emerald-400 leading-none">{pricingSuccessMessage}</div>
                        )}
                        <button
                          type="submit"
                          className="w-full py-4 bg-primary text-black font-semibold rounded-xl text-center uppercase tracking-wider text-xs font-bold hover:bg-emerald-400 active:scale-95 transition-all shadow-lg cursor-pointer"
                        >
                          Save Pricing Changes
                        </button>
                      </div>
                    </div>
                  </form>

                  {/* TOURNAMENT ENTRY FEES LIST CARD */}
                  <div className="bg-[#111916] border border-primary/10 rounded-3xl p-6 space-y-4 text-left">
                    <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-350 border-b border-primary/5 pb-2">
                      TOURNAMENT ENTRY FEES MANAGER
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {adminTournaments.map((t) => (
                        <div key={t.id} className="bg-[#0A0F0D] border border-primary/5 rounded-2xl p-4 flex items-center justify-between gap-4">
                          <span className="text-xs font-sans text-slate-200 truncate uppercase" title={t.title}>{t.title}</span>
                          <input 
                            type="text" 
                            defaultValue={t.fee}
                            onBlur={(e) => handleUpdateTournamentFee(t.id, e.target.value)}
                            className="bg-[#111916] border border-primary/10 hover:border-primary/20 focus:border-primary text-[#E8F5E9] font-mono text-xs text-center px-3 py-1.5 rounded-lg outline-none w-24"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ===================================================================
                  SECTION 6: ANALYTICS
                  =================================================================== */}
              {activeSection === 'analytics' && (
                <div className="space-y-6">
                  {/* Visual CSS Charts Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
                    
                    {/* CHART 1: Bookings this week */}
                    <div className="bg-[#111916] border border-primary/10 rounded-3xl p-5 space-y-4">
                      <span className="text-[10px] font-mono text-primary uppercase font-bold tracking-wider">Chart 1</span>
                      <h4 className="text-sm font-display uppercase font-semibold text-white tracking-wider">Bookings This Week</h4>
                      {/* Bar charts using simple flexbox elements */}
                      <div className="h-48 flex items-end gap-3.5 pt-4 font-mono text-[10px] text-slate-450 border-b border-primary/10 pb-1">
                        {bookingsChartData.map((count, idx) => {
                          const maxCount = Math.max(...bookingsChartData, 1);
                          const heightPercent = (count / maxCount) * 100;
                          return (
                            <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                              <span className="text-white text-[9px] font-bold">{count}</span>
                              <div className="w-full bg-[#00C853] rounded-t transition-all" style={{ height: `${Math.max(12, heightPercent * 0.8)}%` }} />
                              <span className="text-[9px] font-bold">{last7.labels[idx]}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* CHART 2: Revenue this week */}
                    <div className="bg-[#111916] border border-primary/10 rounded-3xl p-5 space-y-4">
                      <span className="text-[10px] font-mono text-[#FFD600] uppercase font-bold tracking-wider">Chart 2</span>
                      <h4 className="text-sm font-display uppercase font-semibold text-white tracking-wider">Revenue This Week (₹)</h4>
                      {/* Bar/column representation */}
                      <div className="h-48 flex items-end gap-3.5 pt-4 font-mono text-[10px] text-slate-450 border-b border-primary/10 pb-1">
                        {revenueChartData.map((rev, idx) => {
                          const maxRev = Math.max(...revenueChartData, 1);
                          const heightPercent = (rev / maxRev) * 100;
                          return (
                            <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                              <span className="text-[#FFD600] text-[8px] font-bold">₹{rev > 999 ? `${(rev/1000).toFixed(1)}k` : rev}</span>
                              <div className="w-full bg-accent rounded-t transition-all" style={{ height: `${Math.max(12, heightPercent * 0.8)}%` }} />
                              <span className="text-[9px] font-bold">{last7.labels[idx]}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* CHART 3: Sport Split */}
                    <div className="bg-[#111916] border border-primary/10 rounded-3xl p-5 space-y-4 flex flex-col justify-between">
                      <div>
                        <span className="text-[10px] font-mono text-primary uppercase font-bold tracking-wider">Chart 3</span>
                        <h4 className="text-sm font-display uppercase font-semibold text-white tracking-wider mb-4">Sport Bookings Split</h4>
                      </div>
                      
                      {/* Pure CSS sport splitting indicators */}
                      <div className="space-y-4 py-4">
                        <div className="space-y-2 text-xs font-mono">
                          <div className="flex justify-between">
                            <span>⚽ Football ({fbPercent}%)</span>
                            <span>{fbTotalCount} bookings</span>
                          </div>
                          <div className="w-full h-3 bg-[#0A0F0D] rounded-full overflow-hidden">
                            <div className="h-full bg-primary" style={{ width: `${fbPercent}%` }} />
                          </div>
                        </div>
                        <div className="space-y-2 text-xs font-mono">
                          <div className="flex justify-between">
                            <span>🏏 Net Cricket ({crPercent}%)</span>
                            <span>{crTotalCount} bookings</span>
                          </div>
                          <div className="w-full h-3 bg-[#0A0F0D] rounded-full overflow-hidden">
                            <div className="h-full bg-accent" style={{ width: `${crPercent}%` }} />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* CHART 4: Tournament Fill Rate */}
                    <div className="bg-[#111916] border border-primary/10 rounded-3xl p-5 space-y-4">
                      <span className="text-[10px] font-mono text-[#5bc8ff] uppercase font-bold tracking-wider">Chart 4</span>
                      <h4 className="text-sm font-display uppercase font-semibold text-white tracking-wider mb-2">Tournament Fill Rate</h4>
                      
                      <div className="space-y-3.5 max-h-[160px] overflow-y-auto no-scrollbar pr-1">
                        {adminTournaments.slice(0, 4).map((t) => {
                          const fillPercent = (t.filled / t.slots) * 100;
                          
                          let fillBarColor = 'bg-[#00C853]';
                          if (fillPercent >= 100) fillBarColor = 'bg-[#FF3B30]';
                          else if (fillPercent >= 75) fillBarColor = 'bg-[#FFD600]';

                          return (
                            <div key={t.id} className="space-y-1.5 text-[10px] font-mono">
                              <div className="flex justify-between text-slate-300">
                                <span className="truncate max-w-[150px] uppercase font-bold">{t.title}</span>
                                <span>{t.filled}/{t.slots} ({Math.round(fillPercent)}%)</span>
                              </div>
                              <div className="w-full h-2.5 bg-[#0A0F0D] rounded-full overflow-hidden border border-primary/5">
                                <div className={`h-full ${fillBarColor}`} style={{ width: `${fillPercent}%` }} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                  </div>

                  {/* LIVE SLOT HEATMAP (FEATURE 1) */}
                  <SlotHeatmap bookings={bookings} />

                  {/* Summary Stats Row */}
                  <div className="grid grid-cols-2 lg:grid-cols-5 gap-6 text-left">
                    <div className="bg-[#111916] border border-primary/10 rounded-2xl p-4">
                      <p className="text-[9px] font-mono text-[#6B7C72] uppercase tracking-wider font-bold">Revenue All Time</p>
                      <h3 className="text-2xl font-display font-black text-accent mt-1">₹{totalRevenueAllTime}</h3>
                    </div>
                    <div className="bg-[#111916] border border-primary/10 rounded-2xl p-4">
                      <p className="text-[9px] font-mono text-[#6B7C72] uppercase tracking-wider font-bold">Bookings All Time</p>
                      <h3 className="text-2xl font-display font-black text-primary mt-1">{totalBookingsAllTimeCount} slots</h3>
                    </div>
                    <div className="bg-[#111916] border border-primary/10 rounded-2xl p-4">
                      <p className="text-[9px] font-mono text-[#6B7C72] uppercase tracking-wider font-bold">Peak Slot Hour</p>
                      <h3 className="text-xs font-mono font-bold text-white mt-2 truncate" title={globalPeakSlot}>{globalPeakSlot.split(" - ")[0] || 'N/A'}</h3>
                    </div>
                    <div className="bg-[#111916] border border-primary/10 rounded-2xl p-4">
                      <p className="text-[9px] font-mono text-[#6B7C72] uppercase tracking-wider font-bold">Favorite Sport</p>
                      <h3 className="text-2xl font-display font-black text-primary mt-1">
                        {fbTotalCount >= crTotalCount ? '⚽ FB' : '🏏 CR'}
                      </h3>
                    </div>
                    <div className="bg-[#111916] border border-primary/10 rounded-2xl p-4 col-span-2 lg:col-span-1 flex flex-col justify-center">
                      <button
                        onClick={handleGenerateDailyReport}
                        className="w-full py-2 bg-primary text-black font-semibold text-xs rounded-xl uppercase tracking-wider hover:bg-emerald-400 active:scale-95 transition-all shadow-md font-bold cursor-pointer"
                      >
                        Daily Report
                      </button>
                    </div>
                  </div>

                  {/* Daily Report Modal Popup */}
                  {reportModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
                      <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setReportModalOpen(false)} />
                      <div className="bg-[#111916] border border-primary/20 rounded-3xl p-6 w-full max-w-[480px] shadow-2xl relative z-10 space-y-6 text-left">
                        <div className="flex justify-between items-start border-b border-primary/10 pb-3">
                          <div>
                            <span className="text-[10px] font-mono text-primary tracking-[2px] uppercase block">Daily Digest</span>
                            <h3 className="text-lg font-bold text-white uppercase tracking-wider font-display">Daily Summary Report</h3>
                          </div>
                          <button onClick={() => setReportModalOpen(false)} className="p-1.5 rounded-lg border border-primary/10 text-slate-400 hover:text-primary cursor-pointer"><X className="w-4 h-4" /></button>
                        </div>
                        
                        <div className="bg-[#0A0F0D] border border-primary/5 rounded-2xl p-4">
                          <pre className="text-[10px] font-mono text-slate-350 leading-relaxed whitespace-pre-wrap select-text h-[250px] overflow-y-auto no-scrollbar">
                            {reportText}
                          </pre>
                        </div>

                        <div className="flex gap-4 pt-3 border-t border-primary/5">
                          <button
                            onClick={handleCopyToClipboard}
                            className="flex-1 py-3 bg-[#0A0F0D] hover:bg-primary/10 border border-primary/10 hover:border-primary text-primary font-bold text-xs rounded-xl uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5"
                          >
                            <Copy className="w-4 h-4" />
                            <span>Copy to Clipboard</span>
                          </button>
                          <button
                            onClick={handleDownloadReportText}
                            className="flex-1 py-3 bg-primary text-black font-bold text-xs rounded-xl uppercase tracking-wider hover:bg-emerald-400 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                          >
                            <Download className="w-4 h-4" />
                            <span>Download .TXT</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                </div>
              )}

              {/* ===================================================================
                  SECTION 7: SETTINGS
                  =================================================================== */}
              {activeSection === 'settings' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-left">
                    
                    {/* General Settings card */}
                    <div className="bg-[#111916] border border-primary/10 rounded-3xl p-6 space-y-4">
                      <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-350 border-b border-primary/5 pb-2">
                        GENERAL ARENA CONFIGURATION
                      </h3>
                      <form onSubmit={handleSaveGeneralSettings} className="space-y-4 text-xs font-mono">
                        <div className="space-y-1.5">
                          <label className="block text-slate-400">Turf Name</label>
                          <input type="text" value={setTurfName} onChange={(e) => setSetTurfName(e.target.value)} className="w-full bg-[#0A0F0D] border border-primary/10 text-white p-3 rounded-xl outline-none focus:border-primary font-sans"/>
                        </div>
                        <div className="space-y-1.5">
                          <label className="block text-slate-400">Turf Address</label>
                          <input type="text" value={setTurfAddress} onChange={(e) => setSetTurfAddress(e.target.value)} className="w-full bg-[#0A0F0D] border border-primary/10 text-white p-3 rounded-xl outline-none focus:border-primary font-sans"/>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label className="block text-slate-400">Phone</label>
                            <input type="text" value={setPhone} onChange={(e) => setSetPhone(e.target.value)} className="w-full bg-[#0A0F0D] border border-primary/10 text-white p-3 rounded-xl outline-none focus:border-primary"/>
                          </div>
                          <div className="space-y-1.5">
                            <label className="block text-slate-400">WhatsApp Broadcast Code</label>
                            <input type="text" value={setWhatsapp} onChange={(e) => setSetWhatsapp(e.target.value)} className="w-full bg-[#0A0F0D] border border-primary/10 text-white p-3 rounded-xl outline-none focus:border-primary"/>
                          </div>
                        </div>
                        <div className="space-y-1.5">
                          <label className="block text-slate-400">Email Address</label>
                          <input type="email" value={setEmail} onChange={(e) => setSetEmail(e.target.value)} className="w-full bg-[#0A0F0D] border border-primary/10 text-white p-3 rounded-xl outline-none focus:border-primary font-sans"/>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label className="block text-slate-400">Operating From</label>
                            <input type="time" value={setOpHoursFrom} onChange={(e) => setSetOpHoursFrom(e.target.value)} className="w-full bg-[#0A0F0D] border border-primary/10 text-white p-3 rounded-xl outline-none focus:border-primary"/>
                          </div>
                          <div className="space-y-1.5">
                            <label className="block text-slate-400">Operating To</label>
                            <input type="time" value={setOpHoursTo} onChange={(e) => setSetOpHoursTo(e.target.value)} className="w-full bg-[#0A0F0D] border border-primary/10 text-white p-3 rounded-xl outline-none focus:border-primary"/>
                          </div>
                        </div>
                        <button type="submit" className="w-full py-3 bg-primary text-black font-semibold rounded-xl text-center uppercase tracking-wider font-bold hover:bg-emerald-400 cursor-pointer">Save Settings</button>
                      </form>
                    </div>

                    {/* Admin PIN Change card */}
                    <div className="bg-[#111916] border border-primary/10 rounded-3xl p-6 space-y-4">
                      <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-350 border-b border-primary/5 pb-2">
                        UPDATE SECURITY PIN
                      </h3>
                      <form onSubmit={handleUpdatePin} className="space-y-4 text-xs font-mono">
                        <div className="space-y-1.5">
                          <label className="block text-slate-400">Current PIN</label>
                          <input type="password" value={currentPin} onChange={(e) => { setCurrentPin(e.target.value); setPinChangeErrors(prev => ({ ...prev, currentPin: '' })); }} className={`w-full bg-[#0A0F0D] border ${pinChangeErrors.currentPin ? 'border-red-500':'border-primary/10'} text-white p-3 rounded-xl outline-none focus:border-primary`}/>
                          {pinChangeErrors.currentPin && <span className="text-red-400 font-sans text-[10px] block">⚠ {pinChangeErrors.currentPin}</span>}
                        </div>
                        <div className="space-y-1.5">
                          <label className="block text-slate-400">New PIN (4–6 digits)</label>
                          <input type="password" value={newPin} onChange={(e) => { setNewPin(e.target.value); setPinChangeErrors(prev => ({ ...prev, newPin: '' })); }} className={`w-full bg-[#0A0F0D] border ${pinChangeErrors.newPin ? 'border-red-500':'border-primary/10'} text-white p-3 rounded-xl outline-none focus:border-primary`}/>
                          {pinChangeErrors.newPin && <span className="text-red-400 font-sans text-[10px] block">⚠ {pinChangeErrors.newPin}</span>}
                        </div>
                        <div className="space-y-1.5">
                          <label className="block text-slate-400">Confirm New PIN</label>
                          <input type="password" value={confirmNewPin} onChange={(e) => { setConfirmNewPin(e.target.value); setPinChangeErrors(prev => ({ ...prev, confirmNewPin: '' })); }} className={`w-full bg-[#0A0F0D] border ${pinChangeErrors.confirmNewPin ? 'border-red-500':'border-primary/10'} text-white p-3 rounded-xl outline-none focus:border-primary`}/>
                          {pinChangeErrors.confirmNewPin && <span className="text-red-400 font-sans text-[10px] block">⚠ {pinChangeErrors.confirmNewPin}</span>}
                        </div>
                        <button type="submit" className="w-full py-3 bg-primary text-black font-semibold rounded-xl text-center uppercase tracking-wider font-bold hover:bg-emerald-400 cursor-pointer">Update security pin</button>
                      </form>
                    </div>

                    {/* WhatsApp Broadcast Tool (FEATURE 7) */}
                    <div className="bg-[#111916] border border-primary/10 rounded-3xl p-6 space-y-4">
                      <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-350 border-b border-primary/5 pb-2">
                        WHATSAPP MASS BROADCAST
                      </h3>
                      <div className="space-y-4 text-xs font-mono">
                        <div className="space-y-1.5">
                          <label className="block text-slate-400">Target Contacts Dropdown</label>
                          <select 
                            value={broadcastTarget}
                            onChange={(e) => setBroadcastTarget(e.target.value)}
                            className="w-full bg-[#0A0F0D] border border-primary/10 text-slate-200 p-3 rounded-xl outline-none focus:border-primary cursor-pointer font-sans"
                          >
                            <option value="bookings">All Confirmed Bookings Today</option>
                            <option value="registrations">All Tournament Registrations</option>
                          </select>
                        </div>
                        <div className="space-y-1.5">
                          <label className="block text-slate-400">Template Text (Placeholders: {`{name}`}, {`{sport}`}, {`{date}`}, {`{slot}`})</label>
                          <textarea 
                            rows={3}
                            value={broadcastTemplate}
                            onChange={(e) => setBroadcastTemplate(e.target.value)}
                            className="w-full bg-[#0A0F0D] border border-primary/10 text-white p-3 rounded-xl outline-none focus:border-primary font-sans resize-none"
                          />
                        </div>
                        <button
                          onClick={handleGenerateWhatsAppBroadcast}
                          className="w-full py-3 bg-primary text-black font-semibold rounded-xl text-center uppercase tracking-wider font-bold hover:bg-emerald-400 cursor-pointer"
                        >
                          Generate WhatsApp Links
                        </button>

                        {/* Broadcast Links list */}
                        {broadcastLinks.length > 0 && (
                          <div className="space-y-2 max-h-[140px] overflow-y-auto no-scrollbar bg-[#0A0F0D] p-3 rounded-xl border border-primary/5">
                            <span className="text-[9px] uppercase tracking-wider text-[#6B7C72] block font-bold mb-1">Click to open:</span>
                            {broadcastLinks.map((link, idx) => (
                              <a
                                key={idx}
                                href={link.url}
                                target="_blank"
                                rel="noreferrer"
                                className="flex justify-between items-center bg-[#111916] hover:bg-primary/5 p-2 rounded border border-primary/5 hover:border-primary/20 text-[#E8F5E9] hover:text-primary transition-all mb-1 font-sans"
                              >
                                <span className="text-[11px] truncate max-w-[200px]">{link.name} ({link.phone})</span>
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            ))}
                          </div>
                        )}
                        <p className="text-[9px] text-slate-500 leading-normal text-center">
                          ⚠️ WhatsApp Business API required for automated bulk sending. Use links above for manual validation.
                        </p>
                      </div>
                    </div>

                    {/* Notification Preferences & CSS Toggle switches */}
                    <div className="bg-[#111916] border border-primary/10 rounded-3xl p-6 space-y-4">
                      <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-350 border-b border-primary/5 pb-2">
                        NOTIFICATION PREFERENCES
                      </h3>
                      <div className="space-y-4 text-xs font-sans">
                        <div className="flex justify-between items-center py-1">
                          <div>
                            <p className="font-semibold text-slate-100">Login Welcome Toast</p>
                            <p className="text-[10px] text-[#6B7C72] font-mono mt-0.5">Show welcome toast on user site login</p>
                          </div>
                          <button
                            onClick={() => setSetWelcomeToast(!setWelcomeToast)}
                            className={`w-10 h-6 rounded-full p-1 transition-colors cursor-pointer border ${
                              setWelcomeToast ? 'bg-primary border-primary' : 'bg-[#0A0F0D] border-slate-700'
                            }`}
                          >
                            <div className={`w-4 h-4 bg-white rounded-full transition-transform ${
                              setWelcomeToast ? 'translate-x-4' : 'translate-x-0'
                            }`} />
                          </button>
                        </div>
                        <div className="flex justify-between items-center py-1 border-t border-primary/5 pt-4">
                          <div>
                            <p className="font-semibold text-slate-100">Low Slots Warning</p>
                            <p className="text-[10px] text-[#6B7C72] font-mono mt-0.5">Warning badge when &lt; 3 slots remain today</p>
                          </div>
                          <button
                            onClick={() => setSetLowSlotsWarning(!setLowSlotsWarning)}
                            className={`w-10 h-6 rounded-full p-1 transition-colors cursor-pointer border ${
                              setLowSlotsWarning ? 'bg-primary border-primary' : 'bg-[#0A0F0D] border-slate-700'
                            }`}
                          >
                            <div className={`w-4 h-4 bg-white rounded-full transition-transform ${
                              setLowSlotsWarning ? 'translate-x-4' : 'translate-x-0'
                            }`} />
                          </button>
                        </div>
                        <button onClick={handleSaveGeneralSettings} className="w-full py-3 bg-[#0A0F0D] hover:bg-primary/5 text-primary hover:text-white border border-primary/10 hover:border-primary font-bold text-xs uppercase rounded-xl transition-all cursor-pointer mt-2">Save Toggles</button>
                      </div>
                    </div>

                    {/* Danger Zone card */}
                    <div className="lg:col-span-2 bg-[#111916] border border-red-500/20 rounded-3xl p-6 space-y-4">
                      <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-red-500 border-b border-red-500/10 pb-2">
                        DANGER ZONE (DESTRUCTIVE ACTIONS)
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <button 
                          onClick={() => triggerDangerAction('clear_bookings')}
                          className="py-3 border border-red-500/30 text-red-400 hover:text-red-300 hover:bg-red-500/10 text-xs font-bold font-mono uppercase rounded-xl transition-all cursor-pointer text-center"
                        >
                          Clear All Bookings
                        </button>
                        <button 
                          onClick={() => triggerDangerAction('clear_regs')}
                          className="py-3 border border-red-500/30 text-red-400 hover:text-red-300 hover:bg-red-500/10 text-xs font-bold font-mono uppercase rounded-xl transition-all cursor-pointer text-center"
                        >
                          Clear All Regs
                        </button>
                        <button 
                          onClick={() => triggerDangerAction('reset_all')}
                          className="py-3 border border-red-500/30 text-red-400 hover:text-red-300 hover:bg-red-500/10 text-xs font-bold font-mono uppercase rounded-xl transition-all cursor-pointer text-center"
                        >
                          Reset All Settings
                        </button>
                        <button 
                          onClick={() => triggerDangerAction('reset_pin')}
                          className="py-3 border border-red-500/30 text-red-400 hover:text-red-300 hover:bg-red-500/10 text-xs font-bold font-mono uppercase rounded-xl transition-all cursor-pointer text-center"
                        >
                          Reset Admin PIN
                        </button>
                      </div>

                      {/* Danger confirmation dialog */}
                      {dangerAction && (
                        <div className="mt-4 p-4 bg-[#0A0F0D] border border-red-500/20 rounded-2xl space-y-3 text-xs font-sans">
                          <p className="font-semibold text-red-400 uppercase">⚠️ Warning: This action is destructive and permanent!</p>
                          <p className="text-slate-400 font-mono text-[11px]">To proceed, please type <strong className="text-white">CONFIRM</strong> in the field below:</p>
                          <div className="flex gap-4 items-center">
                            <input 
                              type="text"
                              value={dangerConfirmText}
                              onChange={(e) => setDangerConfirmText(e.target.value)}
                              placeholder="Type CONFIRM here..."
                              className="bg-[#111916] border border-red-500/20 outline-none text-[#E8F5E9] font-mono p-2 rounded-lg text-xs w-48 text-center"
                            />
                            <button
                              onClick={handleDangerConfirm}
                              className="px-4 py-2 bg-red-500 text-white font-bold rounded-lg uppercase tracking-wider text-[10px] hover:bg-red-600 transition-all cursor-pointer"
                            >
                              Execute Destructive Hold
                            </button>
                            <button
                              onClick={() => setDangerAction(null)}
                              className="px-4 py-2 bg-[#111916] border border-slate-700 text-slate-400 rounded-lg uppercase tracking-wider text-[10px] hover:text-white transition-all cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                  </div>
                </div>
              )}

            </motion.div>
          </AnimatePresence>
        </main>

        {/* BOOKING DETAIL DRAWER (Slide from right) */}
        <AnimatePresence>
          {selectedBooking && (
            <BookingDetailDrawer 
              booking={selectedBooking} 
              onClose={() => setSelectedBooking(null)}
              onCancel={(id) => {
                cancelBooking(id);
                setSelectedBooking(null);
              }}
            />
          )}
        </AnimatePresence>

        {/* REGISTRATION DETAIL DRAWER (Slide from right) */}
        <AnimatePresence>
          {selectedRegistration && (
            <RegistrationDetailDrawer 
              registration={selectedRegistration} 
              onClose={() => setSelectedRegistration(null)}
            />
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
