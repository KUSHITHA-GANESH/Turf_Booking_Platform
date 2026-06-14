import { useState, MouseEvent } from 'react';
import { Booking } from '../../context/BookingContext';

interface HeatmapProps {
  bookings: Booking[];
}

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

const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function SlotHeatmap({ bookings }: HeatmapProps) {
  const [hoveredCell, setHoveredCell] = useState<{
    day: string;
    slot: string;
    count: number;
    x: number;
    y: number;
  } | null>(null);

  // Helper: Get dates for Mon-Sun of current week
  const getWeekDates = () => {
    const dates: { dayName: string; dateStr: string }[] = [];
    const today = new Date();
    const currentDay = today.getDay(); // 0 = Sun, 1 = Mon...
    const distanceToMonday = currentDay === 0 ? -6 : 1 - currentDay;
    
    const monday = new Date(today);
    monday.setDate(today.getDate() + distanceToMonday);
    
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const dateStr = d.toISOString().split('T')[0];
      dates.push({ dayName: DAY_NAMES[i], dateStr });
    }
    return dates;
  };

  const weekDates = getWeekDates();

  const getCellBookings = (dateStr: string, slotStr: string) => {
    return bookings.filter(b => {
      if (b.status === 'Cancelled') return false;
      if (b.date !== dateStr) return false;
      return b.slots ? b.slots.includes(slotStr) : b.timeSlot === slotStr;
    }).length;
  };

  const getCellColor = (count: number) => {
    if (count === 0) return 'bg-[#111916] border-primary/5';
    if (count <= 2) return 'bg-[#00C853]/20 border-[#00C853]/30 text-emerald-400';
    if (count <= 5) return 'bg-[#00C853]/50 border-[#00C853]/60 text-emerald-250';
    return 'bg-[#00C853] border-[#00C853] text-black';
  };

  const handleMouseEnter = (
    e: MouseEvent,
    dayName: string,
    slotStr: string,
    count: number
  ) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setHoveredCell({
      day: dayName,
      slot: slotStr.split(" - ")[0], // Just display start time to keep tooltip clean
      count,
      x: rect.left + window.scrollX + rect.width / 2,
      y: rect.top + window.scrollY - 38
    });
  };

  return (
    <div className="bg-[#111916] border border-primary/10 rounded-3xl p-6 select-none relative text-left">
      <div className="flex justify-between items-center mb-6">
        <div>
          <span className="text-[10px] font-mono text-primary tracking-[2px] uppercase block">
            Peak Demand Visualizer
          </span>
          <h3 className="text-xl font-display font-bold uppercase tracking-wider text-slate-100 mt-1">
            Weekly Slot Heatmap
          </h3>
        </div>
        
        {/* Heatmap Legend */}
        <div className="flex items-center gap-3 text-[10px] font-mono text-[#6B7C72]">
          <span>0 bookings</span>
          <div className="flex gap-1">
            <span className="w-3.5 h-3.5 rounded bg-[#111916] border border-primary/5" />
            <span className="w-3.5 h-3.5 rounded bg-[#00C853]/20 border border-[#00C853]/30" />
            <span className="w-3.5 h-3.5 rounded bg-[#00C853]/50 border border-[#00C853]/60" />
            <span className="w-3.5 h-3.5 rounded bg-[#00C853]" />
          </div>
          <span>6+ bookings</span>
        </div>
      </div>

      {/* Grid Container */}
      <div className="overflow-x-auto no-scrollbar pb-2">
        <div className="min-w-[640px] space-y-2">
          
          {/* Timeline Header Hour Labels */}
          <div className="flex pl-10 text-[9px] font-mono text-[#6B7C72] uppercase tracking-wider">
            {TIME_SLOTS.map((slot) => {
              // Convert e.g. "06:00 AM - 07:00 AM" to "6A"
              const hour = slot.split(":")[0];
              const isAm = slot.includes("AM");
              const label = `${parseInt(hour)}${isAm ? 'A' : 'P'}`;
              return (
                <div key={slot} className="flex-1 text-center font-bold">
                  {label}
                </div>
              );
            })}
          </div>

          {/* Grid Rows */}
          {weekDates.map((day) => (
            <div key={day.dateStr} className="flex items-center gap-2">
              {/* Day Label */}
              <div className="w-8 text-xs font-mono font-bold text-slate-400 uppercase">
                {day.dayName}
              </div>

              {/* Slots Row */}
              <div className="flex-1 flex gap-1.5">
                {TIME_SLOTS.map((slot) => {
                  const count = getCellBookings(day.dateStr, slot);
                  const colorClass = getCellColor(count);
                  
                  return (
                    <div
                      key={slot}
                      onMouseEnter={(e) => handleMouseEnter(e, day.dayName, slot, count)}
                      onMouseLeave={() => setHoveredCell(null)}
                      className={`flex-1 h-8 rounded border transition-all cursor-pointer ${colorClass}`}
                    />
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tooltip Popup */}
      {hoveredCell && (
        <div
          className="fixed z-50 bg-[#0A0F0D] border border-primary/20 text-[#E8F5E9] font-mono text-[10px] px-2.5 py-1.5 rounded-lg shadow-xl pointer-events-none transform -translate-x-1/2 flex flex-col gap-0.5"
          style={{ left: hoveredCell.x, top: hoveredCell.y }}
        >
          <div className="font-bold text-primary uppercase">
            {hoveredCell.day} @ {hoveredCell.slot}
          </div>
          <div className="text-slate-400">
            Bookings: <span className="text-white font-bold">{hoveredCell.count}</span>
          </div>
        </div>
      )}
    </div>
  );
}
