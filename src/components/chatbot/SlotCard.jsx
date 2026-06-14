import React from 'react';

export default function SlotCard({ data, onPickSlot }) {
  if (!data) return null;
  const { date, sport, slots = [] } = data;

  const formattedDate = new Date(date).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  });

  const isFootball = sport?.toLowerCase() === 'football';

  return (
    <div className="w-full max-w-[280px] bg-[#111916] border border-[#00C853]/20 rounded-2xl p-4 text-slate-200 shadow-md font-sans text-xs flex flex-col gap-3">
      <div className="flex justify-between items-center border-b border-[#00C853]/15 pb-2">
        <span className="font-bold text-[#E8F5E9] uppercase tracking-wider">
          📅 Slots: {formattedDate}
        </span>
        <span className="text-sm">
          {isFootball ? '⚽ Football' : '🏏 Cricket'}
        </span>
      </div>

      <div className="flex flex-col gap-2 max-h-[160px] overflow-y-auto no-scrollbar pr-1">
        {slots.map((item, idx) => {
          const { slot, available } = item;
          // Format slot name
          const startPart = slot.split(" - ")[0];
          
          return (
            <div
              key={idx}
              className={`flex justify-between items-center p-2 rounded-xl border transition-all ${
                available
                  ? 'bg-[#1a3d2a]/30 border-[#00C853]/10 text-slate-100 hover:bg-[#1a3d2a]/55'
                  : 'bg-[#2d1a1a]/30 border-rose-500/10 text-slate-500 opacity-60'
              }`}
            >
              <div className="flex items-center gap-1.5 font-mono text-[11px]">
                <span className={available ? "text-[#00C853]" : "text-rose-500"}>
                  {available ? '✅' : '❌'}
                </span>
                <span>{slot}</span>
              </div>
              
              {available ? (
                <button
                  onClick={() => onPickSlot(slot)}
                  className="px-2.5 py-1 bg-[#00C853] hover:bg-[#00E562] text-black font-extrabold uppercase text-[9px] tracking-wider rounded-lg transition-all active:scale-95 cursor-pointer shadow-sm shadow-[#00C853]/10"
                >
                  Pick
                </button>
              ) : (
                <span className="text-[9px] uppercase tracking-wider font-bold text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded">
                  Taken
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
