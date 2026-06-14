import React from 'react';
import { Calendar, Ticket, Users } from 'lucide-react';

export default function TournamentCard({ data, onRegister }) {
  // data can be a single tournament or an array of tournaments
  const list = Array.isArray(data) ? data : [data];

  if (!list || list.length === 0) return null;

  return (
    <div className="w-full flex gap-3 overflow-x-auto no-scrollbar py-2">
      {list.map((t) => {
        const { id, title, sport, date, format, fee, slots, filled, status } = t;
        const slotsRemaining = Math.max(0, slots - filled);

        const sportColorClass =
          sport === 'football'
            ? 'bg-[#00C853]/15 text-[#00C853] border-[#00C853]/20'
            : sport === 'cricket'
            ? 'bg-[#FFD600]/15 text-[#FFD600] border-[#FFD600]/20'
            : 'bg-[#5bc8ff]/15 text-[#5bc8ff] border-[#5bc8ff]/20';

        const isOpen = status === 'open' && slotsRemaining > 0;

        return (
          <div
            key={id}
            className="w-[230px] flex-shrink-0 bg-[#111916] border border-[#00C853]/15 rounded-2xl p-4 flex flex-col justify-between gap-3 text-left font-sans text-xs relative hover:border-[#00C853]/35 transition-all shadow-md"
          >
            <div className="flex justify-between items-center">
              <span className={`text-[8px] font-mono font-black uppercase px-2 py-0.5 rounded border ${sportColorClass}`}>
                {sport}
              </span>
              <span className={`text-[8px] font-mono font-bold uppercase ${isOpen ? 'text-[#00C853]' : 'text-rose-400'}`}>
                {isOpen ? `${slotsRemaining} slots left` : 'Filled'}
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <h4 className="font-bold text-[#E8F5E9] leading-tight line-clamp-2 uppercase">
                {title}
              </h4>
              <p className="text-[10px] text-slate-500 font-mono">{format}</p>
            </div>

            <div className="flex flex-col gap-1.5 font-mono text-[10px] text-slate-400 border-y border-[#00C853]/5 py-2">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                <span className="truncate">{date}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Ticket className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                <span>Entry: <b className="text-accent">{fee}</b></span>
              </div>
            </div>

            {isOpen ? (
              <button
                onClick={() => onRegister(t)}
                className="w-full py-2 bg-[#00C853] hover:bg-[#00E562] text-black font-extrabold uppercase text-[9px] tracking-wider rounded-xl transition-all active:scale-95 cursor-pointer shadow-sm shadow-[#00C853]/10 text-center"
              >
                Register
              </button>
            ) : (
              <button
                disabled
                className="w-full py-2 bg-slate-800 text-slate-500 font-bold uppercase text-[9px] tracking-wider rounded-xl cursor-not-allowed border border-slate-700 text-center"
              >
                Unavailable
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
