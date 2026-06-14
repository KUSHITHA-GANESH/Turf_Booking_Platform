import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { X, Phone, Mail, Calendar, Clock, DollarSign, Activity, FileText, Lock } from 'lucide-react';
import { Booking } from '../../context/BookingContext';

interface DrawerProps {
  booking: Booking | null;
  onClose: () => void;
  onCancel: (id: string) => void;
}

const ALL_TIME_SLOTS = [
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

export default function BookingDetailDrawer({ booking, onClose, onCancel }: DrawerProps) {
  const [adminNote, setAdminNote] = useState('');
  const [noteSaved, setNoteSaved] = useState(false);

  useEffect(() => {
    if (booking) {
      const storedNote = localStorage.getItem(`tz_booking_notes_${booking.bookingId}`);
      setAdminNote(storedNote || '');
      setNoteSaved(false);
    }
  }, [booking]);

  if (!booking) return null;

  const handleSaveNote = () => {
    localStorage.setItem(`tz_booking_notes_${booking.bookingId}`, adminNote);
    setNoteSaved(true);
    setTimeout(() => setNoteSaved(false), 2000);
  };

  const getInitials = (name: string) => {
    if (!name) return "TZ";
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return parts[0].substring(0, 2).toUpperCase();
  };

  const bookingSlots = booking.slots || (booking.timeSlot ? [booking.timeSlot] : []);
  const isBlocked = booking.name === '[BLOCKED]' || booking.status === 'Blocked';

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-xs pointer-events-auto"
      />

      {/* Drawer */}
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 26, stiffness: 220 }}
        className="relative w-full max-w-[420px] h-screen bg-[#111916] border-l border-primary/10 shadow-2xl z-50 flex flex-col no-scrollbar select-none text-left"
      >
        <style>{`
          .no-scrollbar::-webkit-scrollbar {
            display: none !important;
          }
          .no-scrollbar {
            -ms-overflow-style: none !important;
            scrollbar-width: none !important;
          }
        `}</style>

        {/* Header */}
        <div className="p-6 border-b border-primary/10 flex justify-between items-start flex-shrink-0">
          <div>
            <span className="text-[10px] font-mono text-primary tracking-[2px] uppercase block">
              {isBlocked ? 'Blocked Slot Details' : 'Booking Details'}
            </span>
            <h2 className="text-2xl font-display font-bold uppercase tracking-wider text-slate-100 mt-1 leading-none">
              {booking.bookingId}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl border border-primary/10 text-slate-400 hover:text-primary hover:border-primary transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto no-scrollbar p-6 space-y-6 pb-28">
          
          {/* Player Contact Card (Skip if Blocked) */}
          {!isBlocked ? (
            <div className="bg-[#0A0F0D] border border-primary/15 rounded-2xl p-5 flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-primary flex items-center justify-center text-black font-display text-xl font-bold">
                {getInitials(booking.name)}
              </div>
              <div className="flex-1 space-y-1">
                <h3 className="text-lg font-bold text-white leading-tight truncate">{booking.name}</h3>
                <div className="flex flex-col gap-1 text-xs text-[#6B7C72]">
                  <a href={`tel:${booking.phone}`} className="flex items-center gap-2 hover:text-primary transition-colors">
                    <Phone className="w-3.5 h-3.5" />
                    <span>{booking.phone}</span>
                  </a>
                  <a href={`mailto:${booking.email}`} className="flex items-center gap-2 hover:text-primary transition-colors">
                    <Mail className="w-3.5 h-3.5" />
                    <span className="truncate">{booking.email}</span>
                  </a>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-[#FF3B30]/10 border border-[#FF3B30]/30 rounded-2xl p-5 flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-[#FF3B30]/20 flex items-center justify-center text-[#FF3B30] font-display text-xl font-bold">
                <Lock className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-[#FF3B30] leading-tight">Blocked Slot</h3>
                <p className="text-xs text-slate-400 mt-1 font-mono">Administrative Hold</p>
              </div>
            </div>
          )}

          {/* Slot Timeline Visual Grid */}
          <div className="space-y-3">
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-450">
              Slot Timeline Visual
            </h4>
            <div className="flex flex-wrap gap-2 p-4 bg-[#0A0F0D] border border-primary/5 rounded-2xl">
              {ALL_TIME_SLOTS.map((slot) => {
                const isCurrentBookingSlot = bookingSlots.includes(slot);
                let bgClass = "bg-[#111916]/40 border-slate-800 text-slate-650 opacity-40";
                
                if (isCurrentBookingSlot) {
                  if (booking.status === 'Cancelled') {
                    bgClass = "bg-[#FF3B30]/20 border-[#FF3B30]/40 text-[#FF3B30] font-semibold";
                  } else if (isBlocked) {
                    bgClass = "bg-[#FFD600]/25 border-[#FFD600]/40 text-[#FFD600] font-semibold";
                  } else {
                    bgClass = "bg-[#00C853]/20 border-[#00C853]/40 text-[#00C853] font-semibold";
                  }
                }

                // Render abbreviation for display (e.g. "06:00 AM" -> "6A")
                const formatTimeLabel = (slotStr: string) => {
                  const parts = slotStr.split(" - ");
                  const getAbbr = (timeStr: string) => {
                    const [h, mAndAmpm] = timeStr.split(":");
                    const [m, ampm] = mAndAmpm.split(" ");
                    return `${parseInt(h)}${ampm[0]}`;
                  };
                  return `${getAbbr(parts[0])}–${getAbbr(parts[1])}`;
                };

                return (
                  <div
                    key={slot}
                    title={slot}
                    className={`text-[9px] font-mono px-2 py-1 rounded-md border transition-all ${bgClass}`}
                  >
                    {formatTimeLabel(slot)}
                  </div>
                );
              })}
            </div>
            {booking.isSplit && (
              <p className="text-[10px] text-[#FFD600] font-mono leading-relaxed px-1">
                ℹ Note: This booking is split across non-contiguous hours.
              </p>
            )}
          </div>

          {/* Booking Key-Value Details */}
          <div className="bg-[#0A0F0D] border border-primary/5 rounded-2xl p-5 space-y-4 text-xs font-mono">
            <div className="flex justify-between border-b border-primary/5 pb-2">
              <span className="text-[#6B7C72]">Ground Class:</span>
              <span className="text-white font-sans font-medium">{isBlocked ? 'Blocked Area' : booking.sport}</span>
            </div>
            <div className="flex justify-between border-b border-primary/5 pb-2">
              <span className="text-[#6B7C72]">Date:</span>
              <span className="text-white">{booking.date}</span>
            </div>
            <div className="flex justify-between border-b border-primary/5 pb-2">
              <span className="text-[#6B7C72]">Duration:</span>
              <span className="text-white">{booking.totalHours || bookingSlots.length} hr(s)</span>
            </div>
            {!isBlocked && (
              <div className="flex justify-between border-b border-primary/5 pb-2">
                <span className="text-[#6B7C72]">Amount Paid:</span>
                <span className="text-primary font-bold">₹{booking.totalPrice || (booking.sport === 'Cricket' ? 700 : 600)}</span>
              </div>
            )}
            <div className="flex justify-between border-b border-primary/5 pb-2">
              <span className="text-[#6B7C72]">Status:</span>
              <span className={`font-sans font-bold uppercase tracking-wider text-[10px] px-2 py-0.5 rounded ${
                booking.status === 'Confirmed' 
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                  : booking.status === 'Cancelled'
                  ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                  : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
              }`}>
                {booking.status}
              </span>
            </div>
            <div className="flex justify-between border-b border-primary/5 pb-2">
              <span className="text-[#6B7C72]">Created At:</span>
              <span className="text-slate-400 text-[10px]">
                {booking.createdAt ? new Date(booking.createdAt).toLocaleString() : 'N/A'}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-[#6B7C72]">Special Request / Reason:</span>
              <span className="text-slate-350 font-sans text-xs pt-1 leading-relaxed">
                {booking.notes || (isBlocked ? 'Administrative block' : 'None')}
              </span>
            </div>
          </div>

          {/* Admin Notes */}
          <div className="space-y-2">
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-450">
              Admin Notes (Private)
            </h4>
            <div className="space-y-2">
              <textarea
                rows={3}
                value={adminNote}
                onChange={(e) => setAdminNote(e.target.value)}
                placeholder="e.g. Customer requested a change of balls, VIP slot, cash payment details..."
                className="w-full bg-[#0A0F0D] border border-primary/10 focus:border-primary outline-none text-slate-200 text-xs px-3.5 py-3 rounded-xl transition-all font-sans resize-none"
              />
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-mono text-[#6B7C72]">
                  {noteSaved ? '✓ Note saved locally' : 'Notes only visible to admins'}
                </span>
                <button
                  onClick={handleSaveNote}
                  className="px-4 py-2 bg-primary text-black font-semibold text-xs rounded-lg uppercase tracking-wider hover:bg-emerald-400 transition-all cursor-pointer font-bold"
                >
                  Save Note
                </button>
              </div>
            </div>
          </div>

        </div>

        {/* Action Panel Footer */}
        {booking.status === 'Confirmed' && (
          <div className="absolute bottom-0 left-0 right-0 p-6 bg-[#111916] border-t border-primary/10 z-10 flex-shrink-0">
            <button
              onClick={() => onCancel(booking.bookingId)}
              className="w-full py-3.5 border border-red-500 text-red-500 hover:bg-red-500/10 active:scale-95 transition-all text-xs font-bold rounded-xl uppercase tracking-wider cursor-pointer text-center"
            >
              Cancel Booking
            </button>
          </div>
        )}

      </motion.div>
    </div>
  );
}
