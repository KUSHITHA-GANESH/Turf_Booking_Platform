import { useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { jsPDF } from 'jspdf';
import { CheckCircle2, Share2, Download, RefreshCw, Calendar, Clock, MapPin, Tag, User, Phone, Receipt, Info } from 'lucide-react';
import { useBookings } from '../context/BookingContext';

export default function Confirmation() {
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useBookings();

  const booking = location.state?.booking;

  // Trigger confetti on mount
  useEffect(() => {
    if (booking) {
      const timer = setTimeout(() => {
        // Fire confetti with green + yellow colors
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.6 },
          colors: ['#00C853', '#FFD600', '#E8F5E9', '#111916']
        });
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [booking]);

  if (!booking) {
    return (
      <div id="no-booking-wrapper" className="font-sans text-slate-800 dark:text-[#E8F5E9] min-h-screen pt-36 pb-20 px-4 flex items-center justify-center bg-slate-50 dark:bg-[#0A0F0D] transition-colors duration-300">
        <div className="glass-panel p-8 rounded-3xl max-w-md w-full text-center space-y-6">
          <div className="w-16 h-16 bg-rose-500/10 border border-rose-500/20 rounded-full flex items-center justify-center mx-auto text-rose-500">
            <Info className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-display uppercase tracking-wide text-slate-800 dark:text-white">No Booking Found</h1>
          <p className="text-sm text-slate-400">
            It looks like you navigated here directly or your session expired. Please proceed to the checkout area to book an active slot.
          </p>
          <Link
            to="/book"
            className="block text-center w-full py-4 bg-primary text-black font-semibold rounded-xl uppercase tracking-wider text-xs hover:bg-emerald-400 transition-all cursor-pointer"
          >
            Go to Booking Page
          </Link>
        </div>
      </div>
    );
  }

  // Action 1: WhatsApp Share Details
  const handleWhatsAppShare = () => {
    const msg = `Booking Confirmed! 🎉\nID: ${booking.bookingId}\nSport: ${booking.sport}\nDate: ${booking.date}\nTime: ${booking.displayRange || booking.timeSlot}\nTurf: ${booking.turfName}\nPlayer: ${booking.name}\n\nSee you on the ground! 🏆`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
    showToast("Opening WhatsApp Web to share...", "info");
  };

  // Action 2: PDF Invoice Generation with jsPDF
  const handleDownloadReceipt = () => {
    try {
      const doc = new jsPDF({
        orientation: 'p',
        unit: 'mm',
        format: 'a4',
      });

      // Styling parameters
      const leftMargin = 20;
      let yCoord = 25;

      // 1. Title / Brand Header
      doc.setFillColor(10, 15, 13); // dark BG
      doc.rect(0, 0, 210, 45, 'F');

      doc.setFont("helvetica", "bold");
      doc.setFontSize(28);
      doc.setTextColor(0, 200, 83); // Primary green matching #00C853
      doc.text("TURFZONE ARENA", leftMargin, yCoord);
      
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(150, 150, 150);
      doc.text("Chennai Stadium Sports Infrastructure", leftMargin, yCoord + 6);
      doc.text(`Invoice Issued: ${new Date(booking.createdAt).toLocaleDateString()}`, 140, yCoord);

      // 2. Receipt Subtitle Banner
      yCoord = 55;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.setTextColor(30, 41, 59); // deep dark grey
      doc.text("BOOKING CONFIRMATION RECEIPT", leftMargin, yCoord);

      // Receipt ID
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(0, 123, 51); // primary-dark
      doc.text(`Booking Invoice #: ${booking.bookingId}`, 135, yCoord);

      // Divider line
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.5);
      doc.line(leftMargin, yCoord + 5, 190, yCoord + 5);

      // 3. Billing details section
      yCoord = 75;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(100, 116, 139);
      doc.text("BILL TO (PLAYER DETAILS)", leftMargin, yCoord);
      doc.text("VENUE & GROUND DETAILS", 115, yCoord);

      // Info rows
      yCoord = 82;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(30, 41, 59);
      doc.text(`Name: ${booking.name}`, leftMargin, yCoord);
      doc.text(`Center: ${booking.turfName}`, 115, yCoord);

      doc.text(`Phone: +91 ${booking.phone}`, leftMargin, yCoord + 7);
      doc.text(`Location: Periamet, Chennai`, 115, yCoord + 7);

      doc.text(`Email: ${booking.email}`, leftMargin, yCoord + 14);
      doc.text(`Status: Confirmed & Paid`, 115, yCoord + 14);

      // Itemized Table Panel
      yCoord = 115;
      doc.setFillColor(241, 245, 249); // light blue-grey header
      doc.rect(leftMargin, yCoord, 170, 8, 'F');
      
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(71, 85, 105);
      doc.text("SPORT CATEGORY", leftMargin + 5, yCoord + 5);
      doc.text("MATCH DATE", leftMargin + 50, yCoord + 5);
      doc.text("TIME SLOT WINDOW", leftMargin + 90, yCoord + 5);
      doc.text("AMOUNT (INR)", leftMargin + 140, yCoord + 5);

      // Content Row
      yCoord = 129;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(15, 23, 42);
      doc.text(booking.sport.toUpperCase(), leftMargin + 5, yCoord);
      doc.text(booking.date, leftMargin + 50, yCoord);
      doc.text(booking.displayRange || booking.timeSlot, leftMargin + 90, yCoord);

      const rateNum = booking.totalPrice || ((booking.sport === 'Football' ? 600 : 700) * (booking.totalHours || 1));
      doc.setFont("helvetica", "bold");
      doc.text(`INR ${rateNum}.00`, leftMargin + 140, yCoord);

      // Divider beneath item row
      doc.line(leftMargin, yCoord + 5, 190, yCoord + 5);

      // Total summary calculations
      yCoord = 150;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(100, 116, 139);
      doc.text("Subtotal:", 130, yCoord);
      doc.text("Booking Fee:", 130, yCoord + 7);
      doc.text("Tax (CGST/SGST 0%):", 130, yCoord + 14);
      
      doc.setFont("helvetica", "bold");
      doc.setTextColor(30, 41, 59);
      doc.text(`INR ${rateNum}.00`, 168, yCoord);
      doc.text(`INR 0.00`, 168, yCoord + 7);
      doc.text(`INR 0.00`, 168, yCoord + 14);

      // Final Total Bold Line
      yCoord = 175;
      doc.setFillColor(230, 242, 235); // light green block
      doc.rect(125, yCoord - 5, 65, 10, 'F');
      
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(0, 123, 51);
      doc.text("Grand Total Paid:", 128, yCoord + 1);
      doc.text(`INR ${rateNum}.00`, 163, yCoord + 1);

      // Special notes if present
      if (booking.notes) {
        yCoord = 195;
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9);
        doc.setTextColor(100, 116, 139);
        doc.text("SPECIAL INSTRUCTIONS:", leftMargin, yCoord);
        
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(71, 85, 105);
        doc.text(doc.splitTextToSize(booking.notes, 160), leftMargin, yCoord + 5);
      }

      // Footer branding
      yCoord = 270;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.text("Thank you for choosing TurfZone Chennai Arena. Please present this PDF on entry.", 105, yCoord, { align: 'center' });
      doc.text("Contact Support: +91 98765 43210 | email: support@turfzone.com", 105, yCoord + 4, { align: 'center' });

      // Save document
      doc.save(`TurfZone-Receipt-${booking.bookingId}.pdf`);
      showToast("Booking receipt downloaded!", "success");
    } catch (err) {
      console.error(err);
      showToast("Failed to download PDF receipt.", "error");
    }
  };

  const totalCostValue = booking.totalPrice || ((booking.sport === 'Football' ? 600 : 700) * (booking.totalHours || 1));
  const formattedAmount = `₹${totalCostValue}`;

  return (
    <div id="confirmation-stage" className="font-sans text-slate-800 dark:text-[#E8F5E9] min-h-screen pt-28 pb-20 px-4 bg-slate-50 dark:bg-gradient-to-b dark:from-[#0A0F0D] dark:via-[#111916] dark:to-[#0A0F0D] transition-colors duration-300">
      <div className="max-w-2xl mx-auto">
        
        {/* Animated Celebration Banner */}
        <div className="text-center mb-10 flex flex-col items-center">
          <div className="w-20 h-20 bg-emerald-500/10 border-2 border-primary/20 rounded-full flex items-center justify-center text-primary mb-4 shadow-[0_4px_20px_rgba(0,C8,53,0.2)] animate-pulse">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <span className="text-xs font-mono text-primary uppercase tracking-widest font-black">Success!</span>
          <h1 className="text-4xl sm:text-5xl font-display font-medium uppercase tracking-wide mt-1 text-slate-800 dark:text-white">
            Booking Confirmed!
          </h1>
          <p className="text-xs text-slate-400 font-sans mt-2 max-w-sm">
            Thank you for booking! Your reservation is securely locked in. We have prefunded slot tokens to your account.
          </p>
        </div>

        {/* Master Details Slip card */}
        <div className="glass-panel rounded-3xl overflow-hidden shadow-2xl border border-primary/20 bg-[#111916]/80 backdrop-blur-md mb-8">
          
          {/* Card upper band */}
          <div className="bg-[#050807]/90 px-6 py-5 border-b border-primary/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">ID TRANSACTION</span>
              <span className="font-mono text-lg font-bold text-primary">{booking.bookingId}</span>
            </div>
            <div className="px-3 py-1.5 bg-primary/10 border border-primary/20 text-primary font-mono text-xs rounded-lg uppercase tracking-wider font-semibold">
              ● Confirmed / Paid ({formattedAmount})
            </div>
          </div>

          {/* Details body */}
          <div className="p-6 sm:p-8 space-y-6">
            
            {/* Primary Grid info columns */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-left border-b border-primary/10 pb-6">
              
               {/* Box 1: Date */}
              <div className="flex gap-3 items-start">
                <Calendar className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                 <div>
                  <h4 className="text-xs font-mono text-slate-500 uppercase tracking-wider">Scheduled Date</h4>
                  <p className="text-sm font-semibold text-slate-800 dark:text-white mt-1">{booking.date}</p>
                </div>
              </div>

              {/* Box 2: Time */}
              <div className="flex gap-3 items-start">
                <Clock className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                <div>
                  <h4 className="text-xs font-mono text-slate-500 uppercase tracking-wider">Timeslot Hour</h4>
                  {(!booking.isSplit && booking.segments && booking.segments.length === 1) || !booking.segments ? (
                    <p className="text-sm font-semibold text-slate-800 dark:text-white mt-1">
                      {booking.displayRange || booking.timeSlot} {booking.totalHours ? `(${booking.totalHours} hrs)` : ""}
                    </p>
                  ) : (
                    <>
                      <p className="text-sm font-semibold text-slate-800 dark:text-white mt-1">
                        {booking.displayRange || booking.timeSlot} — Split Booking
                      </p>
                      {booking.segments && booking.segments.map((seg: any, idx: number) => (
                        <span key={idx} className="block text-xs text-slate-400 dark:text-slate-400 mt-1.5 pl-2 border-l border-primary/20 font-mono">
                          Segment {idx + 1}: {seg.from} – {seg.to}
                        </span>
                      ))}
                    </>
                  )}
                </div>
              </div>

              {/* Box 3: Sport */}
              <div className="flex gap-3 items-start">
                <Tag className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                <div>
                  <h4 className="text-xs font-mono text-slate-500 uppercase tracking-wider">Sport Class</h4>
                  <p className="text-sm font-bold text-primary mt-1 uppercase">{booking.sport}</p>
                </div>
              </div>

              {/* Box 4: Venue */}
              <div className="flex gap-3 items-start">
                <MapPin className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                <div>
                  <h4 className="text-xs font-mono text-slate-500 uppercase tracking-wider">Venue Location</h4>
                  <p className="text-sm font-semibold text-slate-800 dark:text-white mt-1">TurfZone Arena Complex</p>
                </div>
              </div>

            </div>

            {/* Billing Player Details */}
            <div className="text-left space-y-4">
              <h3 className="text-sm font-display uppercase tracking-wider text-slate-805 dark:text-white">Player Billing Invoice</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono text-slate-600 dark:text-slate-300 bg-white dark:bg-[#050807] p-4 rounded-xl border border-slate-200 dark:border-primary/5">
                <div className="flex items-center gap-2.5">
                  <User className="w-4 h-4 text-slate-500" />
                  <span>Name: <strong className="text-slate-800 dark:text-white">{booking.name}</strong></span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-slate-500" />
                  <span>Phone: <strong className="text-slate-800 dark:text-white">+91 {booking.phone}</strong></span>
                </div>
                <div className="flex items-center gap-2.5 sm:col-span-2">
                  <Receipt className="w-4 h-4 text-slate-500" />
                  <span>Email: <strong className="text-slate-800 dark:text-white">{booking.email}</strong></span>
                </div>
                {booking.notes && (
                  <div className="sm:col-span-2 pt-2 border-t border-primary/5 text-slate-400">
                    <span className="block text-slate-500 uppercase text-[10px] tracking-wider mb-0.5">Player notes:</span>
                    <span className="italic">"{booking.notes}"</span>
                  </div>
                )}
              </div>
            </div>

          </div>

          {/* Underlay legal statement */}
          <div className="bg-[#050807]/30 px-6 py-4 text-left text-slate-500 text-[11px] font-sans border-t border-primary/5">
            📢 <strong>Entry Instructions:</strong> Please present this receipt on your smartphone screen to the main ground manager upon arrival. Please make sure to arrive 10 minutes prior to your selected hourly slot. Enjoy your game!
          </div>

        </div>

        {/* Action Panel Buttons Row */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-center">
          <button
            onClick={handleWhatsAppShare}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl uppercase tracking-wider text-xs transition-all active:scale-95 cursor-pointer shadow-lg font-sans"
          >
            <Share2 className="w-4 h-4" /> Share on WhatsApp
          </button>
          
          <button
            onClick={handleDownloadReceipt}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-4 bg-primary text-black font-semibold rounded-xl uppercase tracking-wider text-xs transition-all active:scale-95 cursor-pointer shadow-lg hover:bg-emerald-400 font-sans"
          >
            <Download className="w-4 h-4" /> Download Receipt PDF
          </button>

          <Link
            to="/book"
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-4 bg-[#111916] text-[#E8F5E9] hover:text-white border border-primary/20 hover:border-primary font-semibold rounded-xl uppercase tracking-wider text-xs transition-all active:scale-95 cursor-pointer font-sans"
          >
            <RefreshCw className="w-4 h-4" /> Book Another Slot
          </Link>
        </div>

      </div>
    </div>
  );
}
