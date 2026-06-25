import { useState, forwardRef, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import DatePicker from 'react-datepicker';
import { Calendar, CheckCircle2, User, Phone, Mail, Award, PenTool, ClipboardList, ShieldAlert } from 'lucide-react';
import { useBookings } from '../context/BookingContext';

export default function Book() {
  const { isSlotBooked, addBooking, showToast } = useBookings();
  const navigate = useNavigate();

  // Booking states
  const [selectedSport, setSelectedSport] = useState<'Football' | 'Cricket'>('Football');
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  
  // Active selected slot indices
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);

  // Form states
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [emailAddress, setEmailAddress] = useState('');
  const [specialNotes, setSpecialNotes] = useState('');

  // Validation feedback
  const [validationErrors, setValidationErrors] = useState<{ [key: string]: string }>({});

  // Dynamic pricing settings from admin dashboard
  const pricing = JSON.parse(localStorage.getItem("tz_admin_pricing") || "{}");
  const footballRate = pricing.football || 600;
  const cricketRate = pricing.cricket || 700;
  const rate = selectedSport === 'Football' ? footballRate : cricketRate;

  // 17 Hourly Slots from 6 AM to 11 PM
  const timeSlots = [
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

  const formattedDate = selectedDate.toISOString().split('T')[0];

  // Custom Input for DatePicker
  const CustomDateInput = forwardRef<HTMLButtonElement, { value?: string; onClick?: () => void }>(
    ({ value, onClick }, ref) => (
      <button
        type="button"
        onClick={onClick}
        ref={ref}
        className="w-full flex items-center justify-between pointer-events-auto bg-white dark:bg-[#111916] border border-slate-200 dark:border-primary/20 hover:border-primary text-slate-800 dark:text-[#E8F5E9] font-sans px-4 py-3.5 rounded-xl transition-all font-medium text-sm text-left shadow-lg cursor-pointer"
      >
        <div className="flex items-center gap-3">
          <Calendar className="w-5 h-5 text-primary" />
          <span>{value || "Select Date"}</span>
        </div>
      </button>
    )
  );

  CustomDateInput.displayName = 'CustomDateInput';

  // Segment grouping helper to cluster selected individual slots into contiguous ranges for display
  const getGroupedSegments = (indices: number[]) => {
    const sorted = [...indices].sort((a, b) => a - b);
    const result: number[][] = [];
    if (sorted.length > 0) {
      let current = [sorted[0]];
      for (let i = 1; i < sorted.length; i++) {
        if (sorted[i] === sorted[i - 1] + 1) {
          current.push(sorted[i]);
        } else {
          result.push(current);
          current = [sorted[i]];
        }
      }
      result.push(current);
    }
    return result;
  };

  const segments = getGroupedSegments(selectedIndices);
  // It's "split booking" if we have multiple separated continuous segments
  const isSplit = segments.length > 1;

  const details = {
    selectedIndices,
    segments,
    isSplit
  };

  const formatSegment = (segment: number[]) => {
    if (segment.length === 0) return "";
    const startSlotStr = timeSlots[segment[0]];
    const endSlotStr = timeSlots[segment[segment.length - 1]];
    const startPart = startSlotStr.split(" - ")[0];
    const endPartFinal = endSlotStr.split(" - ")[1];
    return `${startPart} – ${endPartFinal}`;
  };

  // Handle slot reservation click to toggle selection
  const handleSlotClick = (idx: number) => {
    const slotStr = timeSlots[idx];
    if (isSlotBooked(formattedDate, slotStr)) return;

    if (selectedIndices.includes(idx)) {
      setSelectedIndices(prev => prev.filter(i => i !== idx));
    } else {
      setSelectedIndices(prev => [...prev, idx].sort((a, b) => a - b));
    }
  };

  // Validations & Submit Checkout
  const handleCheckout = (e: FormEvent) => {
    e.preventDefault();
    const errors: { [key: string]: string } = {};

    if (!fullName.trim()) {
      errors.fullName = "Full Name is required.";
    }

    const cleanedPhone = phoneNumber.replace(/\D/g, '');
    if (cleanedPhone.length !== 10) {
      errors.phoneNumber = "Phone Number must be exactly 10 digits.";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailAddress)) {
      errors.emailAddress = "Please enter a valid email address.";
    }

    if (selectedIndices.length === 0) {
      errors.selectedSlot = "Please select an available green timeslot above.";
    }

    setValidationErrors(errors);

    if (Object.keys(errors).length > 0) {
      showToast("Please correct the form validation errors.", 'error');
      return;
    }

    const bookingId = "TZ-" + Math.random().toString(36).substring(2, 8).toUpperCase();
    const allSlots = selectedIndices.map(idx => timeSlots[idx]);
    
    const firstSlotStart = timeSlots[selectedIndices[0]].split(/\s*[-–]\s*/)[0];
    const lastSlotEnd = timeSlots[selectedIndices[selectedIndices.length - 1]].split(/\s*[-–]\s*/)[1];
    const displayRange = `${firstSlotStart} – ${lastSlotEnd}`;

    const readableSegments = segments.map(seg => {
      const startSegPart = timeSlots[seg[0]].split(/\s*[-–]\s*/)[0];
      const endSegPart = timeSlots[seg[seg.length - 1]].split(/\s*[-–]\s*/)[1];
      return { from: startSegPart, to: endSegPart };
    });

    const totalPrice = allSlots.length * rate;

    const booking = {
      bookingId,
      name: fullName,
      phone: cleanedPhone,
      email: emailAddress,
      sport: selectedSport,
      date: formattedDate,
      slots: allSlots,
      segments: readableSegments,
      displayRange,
      isSplit: segments.length > 1,
      totalHours: allSlots.length,
      totalPrice: totalPrice,
      status: "Confirmed" as const,
      createdAt: new Date().toISOString(),
      notes: specialNotes
    };

    const savedBooking = addBooking(booking);

    // Clear local fields
    setFullName('');
    setPhoneNumber('');
    setEmailAddress('');
    setSpecialNotes('');
    setSelectedIndices([]);

    navigate('/confirmation', { state: { booking: savedBooking } });
  };

  return (
    <div id="booking-stage" className="font-sans text-slate-800 dark:text-[#E8F5E9] min-h-screen pt-28 pb-20 px-4 bg-slate-50 dark:bg-gradient-to-b dark:from-[#0A0F0D] dark:via-[#111916] dark:to-[#0A0F0D] transition-colors duration-300">
      <div className="max-w-6xl mx-auto">
        
        {/* Page Head */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-mono text-primary uppercase tracking-widest font-bold">Secure Your Field</span>
          <h1 className="text-4xl sm:text-5xl font-display font-medium uppercase tracking-wide mt-1 text-slate-800 dark:text-white">
            Schedule A Match Slot
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 font-sans mt-2 max-w-md mx-auto">
            Pick your sport category, select a future date on the calendar, and reserve any green hourly block instantly.
          </p>
          <div className="w-16 h-1 bg-primary mx-auto mt-4 rounded-full" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* LEFT PANELS: Filters & Time Slots */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Panel 1: Configuration */}
            <div className="glass-panel p-6 rounded-2xl">
              <h2 className="text-lg font-display uppercase tracking-wide text-slate-800 dark:text-white mb-4 border-b border-primary/10 pb-2">
                1. Specify Ground Mode
              </h2>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Sports pills */}
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-2">
                    Sport Class
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => { 
                        setSelectedSport('Football'); 
                        setSelectedIndices([]);
                      }}
                      className={`flex-1 py-3 px-4 rounded-xl font-medium text-xs uppercase tracking-wider transition-all cursor-pointer border ${
                        selectedSport === 'Football'
                          ? 'bg-primary text-black border-primary shadow-[0_4px_12px_rgba(0,200,83,0.25)]'
                          : 'bg-white dark:bg-[#0A0F0D] text-slate-500 dark:text-slate-400 border-slate-200 dark:border-primary/10 hover:border-primary/30'
                      }`}
                    >
                      ⚽ Football
                    </button>
                    <button
                      type="button"
                      onClick={() => { 
                        setSelectedSport('Cricket'); 
                        setSelectedIndices([]);
                      }}
                      className={`flex-1 py-3 px-4 rounded-xl font-medium text-xs uppercase tracking-wider transition-all cursor-pointer border ${
                        selectedSport === 'Cricket'
                          ? 'bg-primary text-black border-primary shadow-[0_4px_12px_rgba(0,200,83,0.25)]'
                          : 'bg-white dark:bg-[#0A0F0D] text-slate-500 dark:text-slate-400 border-slate-200 dark:border-primary/10 hover:border-primary/30'
                      }`}
                    >
                      🏏 Net Cricket
                    </button>
                  </div>
                </div>

                {/* Calendar picker */}
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-2">
                    Select Match Date
                  </label>
                  <DatePicker
                    selected={selectedDate}
                    onChange={(date: Date | null) => {
                      if (date) {
                        setSelectedDate(date);
                        setSelectedIndices([]);
                      }
                    }}
                    minDate={new Date()}
                    dateFormat="yyyy-MM-dd"
                    customInput={<CustomDateInput />}
                    calendarStartDay={1}
                    portalId="datepicker-portal"
                  />
                </div>
              </div>
            </div>

            {/* Panel 2: Slot Selector */}
            <div className="glass-panel p-6 rounded-2xl">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-4 border-b border-primary/10 pb-2">
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-display uppercase tracking-wide text-slate-800 dark:text-white">
                    2. Select Hourly Slot
                  </h2>
                  {selectedIndices.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedIndices([]);
                      }}
                      className="text-xs font-mono text-rose-400 hover:text-rose-300 underline cursor-pointer transition-all ml-4"
                    >
                      Clear Selection
                    </button>
                  )}
                </div>

                {/* Legend indicator */}
                <div className="flex gap-4 text-xs font-mono">
                  <div className="flex items-center gap-1.5 text-emerald-400">
                    <span className="w-3 h-3 rounded-full bg-emerald-500" />
                    <span>Available</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-blue-400">
                    <span className="w-3 h-3 rounded-full bg-blue-500" />
                    <span>Selected</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-rose-400">
                    <span className="w-3 h-3 rounded-full bg-rose-500" />
                    <span>Booked</span>
                  </div>
                </div>
              </div>

              {/* Grid cell housing */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {timeSlots.map((slot, idx) => {
                  const isBooked = isSlotBooked(formattedDate, slot);
                  const isSelected = selectedIndices.includes(idx);

                  let cellClass = "";
                  if (isBooked) {
                    cellClass = "bg-[#2d1a1a] text-rose-400 border-[#FF3B3022] cursor-not-allowed opacity-70 font-mono transition-all";
                  } else if (isSelected) {
                    cellClass = "bg-[#1a2e3d] text-blue-400 border-[#378ADD] shadow-[0_0_12px_rgba(55,140,221,0.25)] cursor-pointer font-mono transition-all";
                  } else {
                    cellClass = "bg-[#1a3d2a] text-[#E8F5E9] border-[#00C85322] hover:bg-[#224f36] hover:border-[#00C85344] cursor-pointer font-mono transition-all";
                  }

                  return (
                    <button
                      key={slot}
                      type="button"
                      disabled={isBooked}
                      onClick={() => handleSlotClick(idx)}
                      className={`flex items-center justify-between p-3.5 border rounded-xl text-left text-xs transition-all tracking-wider font-mono ${cellClass}`}
                    >
                      <span className={isSelected && !isBooked ? "text-blue-200" : ""}>{slot}</span>
                      {isBooked ? (
                        <div className="flex items-center gap-1">
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-500/15 font-sans font-bold uppercase tracking-widest text-rose-400">
                            Booked
                          </span>
                          <span className="text-xs">🔒</span>
                        </div>
                      ) : isSelected ? (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-500/20 font-sans font-bold uppercase tracking-widest text-blue-400">
                          Selected
                        </span>
                      ) : (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 font-sans font-bold uppercase tracking-widest text-emerald-400">
                          Open
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Live duration / price summary */}
              {selectedIndices.length > 0 && (
                <div className="mt-4 p-4 bg-slate-100 dark:bg-[#111916]/40 border border-slate-200 dark:border-primary/10 rounded-xl flex flex-col sm:flex-row justify-between items-center gap-2">
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-mono text-slate-600 dark:text-slate-300">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-ping" />
                    <span>
                      Selected: <strong className="text-slate-800 dark:text-white">{selectedIndices.length} hrs</strong>
                    </span>
                    {isSplit && <span className="text-[10px] text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded font-sans uppercase font-semibold">Split Selection</span>}
                  </div>
                  <div className="text-sm font-mono text-primary font-bold">
                    Total Price: {selectedIndices.length} hrs × {selectedSport === 'Football' ? `₹${footballRate}` : `₹${cricketRate}`} = ₹{selectedIndices.length * rate}
                  </div>
                </div>
              )}

            </div>

          </div>

          {/* RIGHT PANELS: Booking checkout form */}
          <div className="lg:col-span-1">
            <div className="glass-panel p-6 rounded-2xl relative sticky top-28">
              
              <div className="flex items-center gap-2 mb-4 border-b border-primary/10 pb-2">
                <ClipboardList className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-display uppercase tracking-wide text-slate-800 dark:text-white">
                  3. Booking Invoice Summary
                </h2>
              </div>

              {/* Invoice slip */}
              <div className="bg-[#050807] border border-primary/5 rounded-xl p-4 mb-6 space-y-4 text-xs font-mono">
                <div className="flex justify-between border-b border-primary/5 pb-2">
                  <span className="text-slate-500">Venue Arena:</span>
                  <span className="text-white">TurfZone Chennai</span>
                </div>
                <div className="flex justify-between border-b border-primary/5 pb-2">
                  <span className="text-slate-500">Selected Sport:</span>
                  <span className="text-primary font-bold uppercase">{selectedSport}</span>
                </div>
                <div className="flex justify-between border-b border-primary/5 pb-2">
                  <span className="text-slate-500">Match Date:</span>
                  <span className="text-white">{formattedDate}</span>
                </div>
                
                {/* Dynamically segments list (replaces single Timeslot Block row) */}
                <div className="border-b border-primary/5 pb-2 space-y-2">
                  <span className="text-slate-500 block">Selected Segments:</span>
                  {details.segments.length > 0 ? (
                    <div className="space-y-1.5 pl-2 border-l border-primary/20">
                      {details.segments.map((seg, sIdx) => (
                        <div key={sIdx} className="flex justify-between text-white font-bold">
                          <span className="text-slate-400">Segment {sIdx + 1}:</span>
                          <span className="text-primary">{formatSegment(seg)}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <span className="text-slate-500 italic pl-2">None Chosen</span>
                  )}
                </div>

                {/* Total duration counter */}
                <div className="flex justify-between border-b border-primary/5 pb-2">
                  <span className="text-slate-500">Total Duration:</span>
                  <span className={details.selectedIndices.length > 0 ? "text-white font-bold" : "text-slate-500 italic"}>
                    {details.selectedIndices.length > 0 ? (
                      `${details.selectedIndices.length} hrs${details.isSplit ? " (split booking)" : ""}`
                    ) : (
                      "0 hrs"
                    )}
                  </span>
                </div>

                {/* Live total calculated pricing block */}
                <div className="flex justify-between border-b border-primary/5 pb-2">
                  <span className="text-slate-500">Total:</span>
                  <span className={details.selectedIndices.length > 0 ? "text-primary font-black text-sm" : "text-slate-500 italic"}>
                    {details.selectedIndices.length > 0 ? `Total: ₹${details.selectedIndices.length * rate}` : "None"}
                  </span>
                </div>

                <div className="flex justify-between pt-1">
                  <span className="text-slate-500">Hourly Rate:</span>
                  <span className="text-white">{selectedSport === 'Football' ? `₹${footballRate}` : `₹${cricketRate}`}/hr</span>
                </div>

                {/* Info block regarding split booking */}
                {details.isSplit && (
                  <p className="text-[10px] text-amber-400/90 font-sans leading-relaxed pt-1 flex items-center gap-1 bg-amber-400/5 p-2 rounded border border-amber-400/10">
                    ℹ Booked in {details.segments.length} separate segments due to prior reservation
                  </p>
                )}

                {validationErrors.selectedSlot && (
                  <p className="text-rose-400 font-sans text-[11px] font-medium leading-relaxed bg-rose-500/10 p-2 rounded border border-rose-500/20">
                    ⚠ {validationErrors.selectedSlot}
                  </p>
                )}
              </div>

              {/* Checkout inputs */}
              <form onSubmit={handleCheckout} className="space-y-4">
                
                {/* Name */}
                <div className="text-left">
                  <label htmlFor="fullname" className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                    Your Full Name *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-500 absolute left-3 top-3.5" />
                    <input
                      id="fullname"
                      type="text"
                      placeholder="Arjun Kumar"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full bg-white dark:bg-[#0A0F0D] border border-slate-200 dark:border-primary/10 hover:border-primary/20 focus:border-primary outline-none text-slate-800 dark:text-slate-200 text-sm px-4 py-3 pl-10 rounded-xl transition-all font-sans"
                    />
                  </div>
                  {validationErrors.fullName && (
                    <span className="text-rose-400 text-xs mt-1 block font-sans font-medium">
                      ⚠ {validationErrors.fullName}
                    </span>
                  )}
                </div>

                {/* Phone */}
                <div className="text-left">
                  <label htmlFor="phone" className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                    WhatsApp Phone Number *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-500 absolute left-3 top-3.5" />
                    <input
                      id="phone"
                      type="tel"
                      maxLength={10}
                      placeholder="9876543210"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ''))}
                      className="w-full bg-white dark:bg-[#0A0F0D] border border-slate-200 dark:border-primary/10 hover:border-primary/20 focus:border-primary outline-none text-slate-800 dark:text-slate-200 text-sm px-4 py-3 pl-10 rounded-xl transition-all font-mono"
                    />
                  </div>
                  {validationErrors.phoneNumber && (
                    <span className="text-rose-400 text-xs mt-1 block font-sans font-medium">
                      ⚠ {validationErrors.phoneNumber}
                    </span>
                  )}
                </div>

                {/* Email */}
                <div className="text-left">
                  <label htmlFor="email" className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                    Email Address *
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3.5" />
                    <input
                      id="email"
                      type="email"
                      placeholder="arjun@email.com"
                      value={emailAddress}
                      onChange={(e) => setEmailAddress(e.target.value)}
                      className="w-full bg-white dark:bg-[#0A0F0D] border border-slate-200 dark:border-primary/10 hover:border-primary/20 focus:border-primary outline-none text-slate-800 dark:text-slate-200 text-sm px-4 py-3 pl-10 rounded-xl transition-all font-sans"
                    />
                  </div>
                  {validationErrors.emailAddress && (
                    <span className="text-rose-400 text-xs mt-1 block font-sans font-medium">
                      ⚠ {validationErrors.emailAddress}
                    </span>
                  )}
                </div>

                {/* Notes */}
                <div className="text-left">
                  <label htmlFor="notes" className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                    Special Play Notes
                  </label>
                  <div className="relative">
                    <PenTool className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                    <textarea
                      id="notes"
                      rows={2}
                      placeholder="bibs for 10 people, keep training cones, etc..."
                      value={specialNotes}
                      onChange={(e) => setSpecialNotes(e.target.value)}
                      className="w-full bg-white dark:bg-[#0A0F0D] border border-slate-200 dark:border-primary/10 hover:border-primary/20 focus:border-primary outline-none text-slate-800 dark:text-slate-200 text-sm p-3.5 pl-10 rounded-xl transition-all font-sans resize-none"
                    />
                  </div>
                </div>

                {/* Submit Trigger */}
                <button
                  type="submit"
                  disabled={details.selectedIndices.length === 0}
                  className={`w-full py-4 rounded-xl font-bold uppercase tracking-wider text-xs transition-all outline-none border cursor-pointer ${
                    details.selectedIndices.length > 0
                      ? 'bg-primary text-black border-primary/20 shadow-[0_4px_15px_rgba(0,200,83,0.25)] hover:bg-emerald-400 active:scale-95'
                      : 'bg-slate-200 dark:bg-[#111916] text-slate-400 dark:text-slate-500 border-slate-300 dark:border-primary/5 cursor-not-allowed'
                  }`}
                >
                  Confirm Slot Booking
                </button>

              </form>

            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
