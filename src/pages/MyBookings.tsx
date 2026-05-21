import { useState } from 'react';
import { useBookings } from '../context/BookingContext';
import { Calendar, Clock, Tag, MapPin, XCircle, CheckCircle, Info, Ticket, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function MyBookings() {
  const { bookings, cancelBooking, showToast } = useBookings();
  const [cancelId, setCancelId] = useState<string | null>(null);

  // Sort bookings so that confirmed/current ones appear first
  const sortedBookings = [...bookings].sort((a, b) => {
    // Show newest created first
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const handleCancelClick = (bookingId: string) => {
    setCancelId(bookingId);
  };

  const confirmCancellation = () => {
    if (cancelId) {
      cancelBooking(cancelId);
      setCancelId(null);
    }
  };

  const bookingToCancel = bookings.find(b => b.bookingId === cancelId);

  return (
    <div id="bookings-log" className="font-sans text-[#E8F5E9] min-h-screen pt-28 pb-20 px-4 bg-gradient-to-b from-[#0A0F0D] via-[#111916] to-[#0A0F0D]">
      <div className="max-w-4xl mx-auto">
        
        {/* Page Head */}
        <div className="text-center max-w-xl mx-auto mb-12">
          <span className="text-xs font-mono text-primary uppercase tracking-widest font-bold">Your Locker Room</span>
          <h1 className="text-3xl sm:text-4xl font-display font-medium uppercase tracking-wide mt-1 text-white">
            Booking History Logs
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 font-sans mt-2">
            Inspect all past and active match reservations stored locally. Confirm or cancel bookings in real-time.
          </p>
          <div className="w-16 h-1 bg-primary mx-auto mt-4 rounded-full" />
        </div>

        {/* Empty State visual */}
        {sortedBookings.length === 0 ? (
          <div className="glass-panel text-center p-12 rounded-3xl max-w-md mx-auto space-y-6">
            <div className="w-16 h-16 bg-primary/10 border border-primary/20 rounded-full flex items-center justify-center mx-auto text-primary animate-bounce">
              <Ticket className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-display uppercase tracking-wide text-white">No Bookings Yet</h2>
            <p className="text-sm text-slate-400">
              You haven't booked any turf slots on TurfZone Chennai grounds yet. Grab a slot now to startplaying!
            </p>
            <Link
              to="/book"
              className="block text-center w-full py-4 bg-primary text-black font-semibold rounded-xl uppercase tracking-wider text-xs hover:bg-emerald-400 transition-all cursor-pointer"
            >
              Book Your First Slot
            </Link>
          </div>
        ) : (
          /* Bookings Card List */
          <div className="space-y-6">
            {sortedBookings.map((b) => {
              const isConfirmed = b.status === 'Confirmed';
              const formattedPrice = b.sport === 'Football' ? '₹600' : '₹700';

              return (
                <div
                  key={b.bookingId}
                  className={`glass-panel rounded-2xl overflow-hidden transition-all border ${
                    isConfirmed
                      ? 'border-primary/20 bg-[#111916]/80 hover:border-primary/45'
                      : 'border-slate-800 bg-[#0f1412]/50 opacity-70'
                  }`}
                >
                  
                  {/* Card upper band */}
                  <div className="bg-[#050807]/65 px-6 py-4 border-b border-primary/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-sm font-bold text-primary">{b.bookingId}</span>
                      <span className="text-slate-500 font-mono text-[10px]">({new Date(b.createdAt).toLocaleDateString()})</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-slate-400 mr-2">{formattedPrice} Paid</span>
                      {isConfirmed ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-mono rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 uppercase font-black tracking-widest">
                          <CheckCircle className="w-3.5 h-3.5" /> Confirmed
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-mono rounded bg-rose-500/15 text-rose-400 border border-rose-500/25 uppercase font-black tracking-widest">
                          <XCircle className="w-3.5 h-3.5" /> Cancelled
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Details block */}
                  <div className="p-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-left text-sm">
                      
                      {/* Sport Box */}
                      <div className="flex items-start gap-2.5">
                        <Tag className="w-4 h-4 text-primary mt-1" />
                        <div>
                          <span className="block text-[11px] font-mono text-slate-500 uppercase">Match Category</span>
                          <span className="font-bold text-white uppercase">{b.sport}</span>
                        </div>
                      </div>

                      {/* Date Box */}
                      <div className="flex items-start gap-2.5">
                        <Calendar className="w-4 h-4 text-primary mt-1" />
                        <div>
                          <span className="block text-[11px] font-mono text-slate-500 uppercase">Scheduled Date</span>
                          <span className="font-semibold text-white">{b.date}</span>
                        </div>
                      </div>

                      {/* Time Box */}
                      <div className="flex items-start gap-2.5">
                        <Clock className="w-4 h-4 text-primary mt-1" />
                        <div>
                          <span className="block text-[11px] font-mono text-slate-500 uppercase">Hourly Block</span>
                          <span className="font-semibold text-white">{b.timeSlot}</span>
                        </div>
                      </div>

                      {/* Player Box */}
                      <div className="flex items-start gap-2.5">
                        <MapPin className="w-4 h-4 text-primary mt-1" />
                        <div>
                          <span className="block text-[11px] font-mono text-slate-500 uppercase">Player Name</span>
                          <span className="font-semibold text-white truncate max-w-[150px] block">{b.name}</span>
                        </div>
                      </div>

                    </div>

                    {/* Lower notes & actions section */}
                    <div className="mt-5 pt-5 border-t border-primary/5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div className="text-left">
                        {b.notes ? (
                          <p className="text-xs text-slate-400 italic">
                            Player Notes: <span className="text-slate-300">"{b.notes}"</span>
                          </p>
                        ) : (
                          <p className="text-xs text-slate-500 uppercase font-mono tracking-widest text-[10px]">
                            ★ No secondary requirements requested
                          </p>
                        )}
                      </div>

                      {/* Cancel Trigger */}
                      {isConfirmed && (
                        <button
                          type="button"
                          onClick={() => handleCancelClick(b.bookingId)}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-rose-400 hover:text-rose-300 border border-rose-500/10 hover:border-rose-500/30 bg-rose-500/5 hover:bg-rose-500/10 text-xs uppercase tracking-wider font-semibold transition-all cursor-pointer select-none"
                        >
                          <AlertTriangle className="w-3.5 h-3.5" /> Cancel Slot Booking
                        </button>
                      )}
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        )}

      </div>

      {/* Cancellation Modal Overlay */}
      {cancelId && bookingToCancel && (
        <div 
          id="cancel-modal-backdrop"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md transition-all duration-300"
          onClick={() => setCancelId(null)}
        >
          <div 
            id="cancel-modal"
            className="w-full max-w-md bg-[#111916] border border-rose-500/30 rounded-2xl p-6 shadow-[0_10px_50px_rgba(244,63,94,0.15)] text-left relative space-y-4 animate-in fade-in zoom-in duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 text-rose-400">
              <div className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/20">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-display uppercase tracking-wider text-white font-bold">
                Confirm Cancellation
              </h3>
            </div>

            <div className="font-sans text-xs text-slate-300 space-y-2 border-y border border-x-0 border-white/5 py-4 my-2">
              <p className="text-slate-200 text-xs leading-relaxed">
                Are you sure you want to cancel the following match slot reservation?
              </p>
              <div className="bg-[#0A0F0D] p-3.5 rounded-xl border border-primary/5 space-y-2.5 font-mono">
                <div className="flex justify-between">
                  <span className="text-slate-500">ID:</span>
                  <span className="text-primary font-bold">{bookingToCancel.bookingId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Sport:</span>
                  <span className="text-slate-200 uppercase font-black text-[11px]">{bookingToCancel.sport}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Date:</span>
                  <span className="text-slate-200">{bookingToCancel.date}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Block:</span>
                  <span className="text-slate-200 text-xs">{bookingToCancel.timeSlot}</span>
                </div>
              </div>
              <p className="text-rose-300/80 text-[11px] font-sans pt-2 leading-relaxed">
                ⚠ Proceeding will release this booking. The selected timeslot will immediately become available for other players on the field.
              </p>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setCancelId(null)}
                className="flex-1 py-3 px-4 rounded-xl border border-white/10 hover:border-white/20 hover:bg-white/5 text-slate-300 transition-all font-semibold uppercase tracking-wider text-[11px] cursor-pointer"
              >
                Keep Booking
              </button>
              <button
                type="button"
                onClick={confirmCancellation}
                className="flex-1 py-3 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold transition-all uppercase tracking-wider text-[11px] shadow-[0_4px_12px_rgba(225,29,72,0.2)] cursor-pointer"
              >
                Cancel Slot
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
