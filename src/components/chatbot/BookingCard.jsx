import React from 'react';
import { Share2, CheckCircle2 } from 'lucide-react';

export default function BookingCard({ data }) {
  if (!data) return null;
  const { bookingId, sport, date, displayRange, timeSlot, totalPrice } = data;

  const formattedDate = new Date(date).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  });

  const range = displayRange || timeSlot;

  const handleShare = () => {
    const text = `Hey squad! ⚽🏏 I've booked the slot at TurfZone Arena Chennai!\n\n📋 Booking Details:\nSport: ${sport}\nDate: ${formattedDate}\nTime: ${range}\nBooking ID: ${bookingId}\n\nSee you there! 👋`;
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="w-full max-w-[285px] bg-[#0A0F0D] border-2 border-[#00C853] rounded-2xl p-5 text-slate-200 shadow-lg font-sans text-xs flex flex-col gap-4 relative overflow-hidden">
      {/* Decorative background blur */}
      <div className="absolute -top-12 -right-12 w-24 h-24 bg-[#00C853]/10 rounded-full blur-xl pointer-events-none" />

      <div className="flex items-center gap-2 text-[#00C853] border-b border-[#00C853]/15 pb-2.5">
        <CheckCircle2 className="w-5 h-5" />
        <span className="font-extrabold uppercase tracking-wider text-[11px]">
          Booking Confirmed!
        </span>
      </div>

      <div className="flex flex-col gap-2 font-mono text-[11px]">
        <div className="flex justify-between">
          <span className="text-slate-500">ID:</span>
          <span className="text-white font-extrabold">{bookingId}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Sport:</span>
          <span className="text-primary font-bold">{sport}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Date:</span>
          <span className="text-white">{formattedDate}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Time:</span>
          <span className="text-[#00C853] font-bold">{range}</span>
        </div>
        <div className="flex justify-between border-t border-[#00C853]/10 pt-2 text-xs">
          <span className="text-slate-500 font-sans font-medium">Total Price:</span>
          <span className="text-[#FFD600] font-black text-sm">₹{totalPrice}</span>
        </div>
      </div>

      <button
        onClick={handleShare}
        className="w-full py-2.5 bg-[#00C853] hover:bg-[#00E562] text-black font-extrabold uppercase text-[10px] tracking-widest rounded-xl transition-all active:scale-95 cursor-pointer shadow-md shadow-[#00C853]/10 flex items-center justify-center gap-2"
      >
        <Share2 className="w-3.5 h-3.5" />
        Share with Squad
      </button>
    </div>
  );
}
