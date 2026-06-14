import { useState, useEffect, FormEvent } from 'react';

interface TournamentFormProps {
  initialData?: any;
  onSave: (data: any) => void;
  onCancel?: () => void;
}

export default function TournamentForm({ initialData, onSave, onCancel }: TournamentFormProps) {
  const [title, setTitle] = useState('');
  const [sport, setSport] = useState('football');
  const [org, setOrg] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [format, setFormat] = useState('');
  const [venue, setVenue] = useState('');
  const [fee, setFee] = useState('');
  const [prize, setPrize] = useState('');
  const [slots, setSlots] = useState<number>(8);
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<'open' | 'soon' | 'full' | 'done'>('open');

  const [errors, setErrors] = useState<{ [key: string]: boolean }>({});

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || '');
      setSport(initialData.sport || 'football');
      setOrg(initialData.org || '');
      
      // Parse out dates if in format "Jun 1 – Jun 12, 2026" or format normally
      // If we are editing, we can try to pre-populate or just use their value
      // To simplify date range input, let's keep start/end date as simple text fields or dates.
      // If the database stores dates as string "Jun 1 – Jun 12, 2026", let's store a unified date string.
      // Let's check how date is stored: as string "Jun 1 – Jun 12, 2026"
      // If we use date inputs, let's format it back, or just allow entering a date string, or two date inputs and join them.
      // The prompt says: Start Date* (date input) and End Date* (date input).
      // So let's provide two date inputs, and on save combine them into a string (e.g. "Jun 1 – Jun 12, 2026" or "YYYY-MM-DD to YYYY-MM-DD")
      // Let's check if the initialData has standard date. We can parse it or let them choose new dates.
      // Let's store raw values.
      if (initialData.startDate) {
        setStartDate(initialData.startDate);
      }
      if (initialData.endDate) {
        setEndDate(initialData.endDate);
      }
      
      setFormat(initialData.format || '');
      setVenue(initialData.venue || '');
      setFee(initialData.fee || '');
      setPrize(initialData.prize || '');
      setSlots(initialData.slots || 8);
      setDescription(initialData.description || '');
      setStatus(initialData.status || 'open');
    }
  }, [initialData]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const newErrors: { [key: string]: boolean } = {};

    if (!title.trim()) newErrors.title = true;
    if (!org.trim()) newErrors.org = true;
    if (!startDate) newErrors.startDate = true;
    if (!endDate) newErrors.endDate = true;
    if (!format.trim()) newErrors.format = true;
    if (!venue.trim()) newErrors.venue = true;
    if (!fee.trim()) newErrors.fee = true;
    if (!prize.trim()) newErrors.prize = true;
    if (!slots || slots < 2 || slots > 64) newErrors.slots = true;

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    // Format date string as "MMM DD – MMM DD, YYYY"
    const formatDateStr = (d1: string, d2: string) => {
      const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
      const dateVal1 = new Date(d1);
      const dateVal2 = new Date(d2);
      
      const str1 = isNaN(dateVal1.getTime()) ? d1 : dateVal1.toLocaleDateString('en-US', options);
      const str2 = isNaN(dateVal2.getTime()) ? d2 : dateVal2.toLocaleDateString('en-US', options);
      const year = isNaN(dateVal2.getTime()) ? new Date().getFullYear() : dateVal2.getFullYear();
      
      return `${str1} – ${str2}, ${year}`;
    };

    const combinedDate = formatDateStr(startDate, endDate);

    const tournamentObj = {
      title,
      sport,
      org,
      date: combinedDate,
      startDate,
      endDate,
      format,
      venue,
      fee,
      prize,
      slots: Number(slots),
      description,
      status,
      // preserve filled and registrations on edit, or initialize on add
      filled: initialData ? initialData.filled : 0,
      id: initialData ? initialData.id : undefined,
    };

    onSave(tournamentObj);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 text-left">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Title */}
        <div className="space-y-1.5">
          <label className="block text-xs font-mono uppercase tracking-wider text-slate-400">
            Tournament Title *
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setErrors(prev => ({ ...prev, title: false }));
            }}
            placeholder="e.g. Chennai Premier Cup 2026"
            className={`w-full bg-[#0A0F0D] border ${
              errors.title ? 'border-[#FF3B30]' : 'border-primary/10 hover:border-primary/20 focus:border-primary'
            } outline-none text-[#E8F5E9] text-xs px-3.5 py-3 rounded-xl transition-all`}
          />
        </div>

        {/* Sport Select */}
        <div className="space-y-1.5">
          <label className="block text-xs font-mono uppercase tracking-wider text-slate-400">
            Sport Class *
          </label>
          <select
            value={sport}
            onChange={(e) => setSport(e.target.value)}
            className="w-full bg-[#0A0F0D] border border-primary/10 text-[#E8F5E9] text-xs px-3.5 py-3 rounded-xl outline-none focus:border-primary cursor-pointer font-sans"
          >
            <option value="football">⚽ Football</option>
            <option value="cricket">🏏 Net Cricket</option>
            <option value="mixed">🏆 Mixed Sports</option>
          </select>
        </div>

        {/* Organizer */}
        <div className="space-y-1.5">
          <label className="block text-xs font-mono uppercase tracking-wider text-slate-400">
            Organizer Name *
          </label>
          <input
            type="text"
            value={org}
            onChange={(e) => {
              setOrg(e.target.value);
              setErrors(prev => ({ ...prev, org: false }));
            }}
            placeholder="e.g. TurfZone Chennai"
            className={`w-full bg-[#0A0F0D] border ${
              errors.org ? 'border-[#FF3B30]' : 'border-primary/10 hover:border-primary/20 focus:border-primary'
            } outline-none text-[#E8F5E9] text-xs px-3.5 py-3 rounded-xl transition-all`}
          />
        </div>

        {/* Format */}
        <div className="space-y-1.5">
          <label className="block text-xs font-mono uppercase tracking-wider text-slate-400">
            Tournament Format *
          </label>
          <input
            type="text"
            value={format}
            onChange={(e) => {
              setFormat(e.target.value);
              setErrors(prev => ({ ...prev, format: false }));
            }}
            placeholder="e.g. 5-a-side Knockout"
            className={`w-full bg-[#0A0F0D] border ${
              errors.format ? 'border-[#FF3B30]' : 'border-primary/10 hover:border-primary/20 focus:border-primary'
            } outline-none text-[#E8F5E9] text-xs px-3.5 py-3 rounded-xl transition-all`}
          />
        </div>

        {/* Start Date */}
        <div className="space-y-1.5">
          <label className="block text-xs font-mono uppercase tracking-wider text-slate-400">
            Start Date *
          </label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => {
              setStartDate(e.target.value);
              setErrors(prev => ({ ...prev, startDate: false }));
            }}
            className={`w-full bg-[#0A0F0D] border ${
              errors.startDate ? 'border-[#FF3B30]' : 'border-primary/10 hover:border-primary/20 focus:border-primary'
            } outline-none text-[#E8F5E9] text-xs px-3.5 py-3 rounded-xl transition-all font-mono`}
          />
        </div>

        {/* End Date */}
        <div className="space-y-1.5">
          <label className="block text-xs font-mono uppercase tracking-wider text-slate-400">
            End Date *
          </label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => {
              setEndDate(e.target.value);
              setErrors(prev => ({ ...prev, endDate: false }));
            }}
            className={`w-full bg-[#0A0F0D] border ${
              errors.endDate ? 'border-[#FF3B30]' : 'border-primary/10 hover:border-primary/20 focus:border-primary'
            } outline-none text-[#E8F5E9] text-xs px-3.5 py-3 rounded-xl transition-all font-mono`}
          />
        </div>

        {/* Venue */}
        <div className="space-y-1.5">
          <label className="block text-xs font-mono uppercase tracking-wider text-slate-400">
            Venue *
          </label>
          <input
            type="text"
            value={venue}
            onChange={(e) => {
              setVenue(e.target.value);
              setErrors(prev => ({ ...prev, venue: false }));
            }}
            placeholder="e.g. Main Court A"
            className={`w-full bg-[#0A0F0D] border ${
              errors.venue ? 'border-[#FF3B30]' : 'border-primary/10 hover:border-primary/20 focus:border-primary'
            } outline-none text-[#E8F5E9] text-xs px-3.5 py-3 rounded-xl transition-all`}
          />
        </div>

        {/* Total Slots */}
        <div className="space-y-1.5">
          <label className="block text-xs font-mono uppercase tracking-wider text-slate-400">
            Total Slots (2–64 Teams) *
          </label>
          <input
            type="number"
            min={2}
            max={64}
            value={slots}
            onChange={(e) => {
              setSlots(Number(e.target.value));
              setErrors(prev => ({ ...prev, slots: false }));
            }}
            placeholder="e.g. 16"
            className={`w-full bg-[#0A0F0D] border ${
              errors.slots ? 'border-[#FF3B30]' : 'border-primary/10 hover:border-primary/20 focus:border-primary'
            } outline-none text-[#E8F5E9] text-xs px-3.5 py-3 rounded-xl transition-all font-mono`}
          />
        </div>

        {/* Entry Fee */}
        <div className="space-y-1.5">
          <label className="block text-xs font-mono uppercase tracking-wider text-slate-400">
            Entry Fee *
          </label>
          <input
            type="text"
            value={fee}
            onChange={(e) => {
              setFee(e.target.value);
              setErrors(prev => ({ ...prev, fee: false }));
            }}
            placeholder="e.g. ₹1,500 or Free"
            className={`w-full bg-[#0A0F0D] border ${
              errors.fee ? 'border-[#FF3B30]' : 'border-primary/10 hover:border-primary/20 focus:border-primary'
            } outline-none text-[#E8F5E9] text-xs px-3.5 py-3 rounded-xl transition-all`}
          />
        </div>

        {/* Prize Pool */}
        <div className="space-y-1.5">
          <label className="block text-xs font-mono uppercase tracking-wider text-slate-400">
            Prize Pool *
          </label>
          <input
            type="text"
            value={prize}
            onChange={(e) => {
              setPrize(e.target.value);
              setErrors(prev => ({ ...prev, prize: false }));
            }}
            placeholder="e.g. ₹15,000 or Trophies"
            className={`w-full bg-[#0A0F0D] border ${
              errors.prize ? 'border-[#FF3B30]' : 'border-primary/10 hover:border-primary/20 focus:border-primary'
            } outline-none text-[#E8F5E9] text-xs px-3.5 py-3 rounded-xl transition-all`}
          />
        </div>

        {/* Status */}
        <div className="space-y-1.5">
          <label className="block text-xs font-mono uppercase tracking-wider text-slate-400">
            Registration Status *
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as any)}
            className="w-full bg-[#0A0F0D] border border-primary/10 text-[#E8F5E9] text-xs px-3.5 py-3 rounded-xl outline-none focus:border-primary cursor-pointer font-sans"
          >
            <option value="open">Open</option>
            <option value="soon">Coming Soon</option>
            <option value="full">Full</option>
            <option value="done">Concluded</option>
          </select>
        </div>

      </div>

      {/* Description */}
      <div className="space-y-1.5">
        <label className="block text-xs font-mono uppercase tracking-wider text-slate-400">
          Tournament Description
        </label>
        <textarea
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Enter detailed description about rules, matches, commentaries, etc..."
          className="w-full bg-[#0A0F0D] border border-primary/10 focus:border-primary outline-none text-[#E8F5E9] text-xs px-3.5 py-3 rounded-xl transition-all resize-none"
        />
      </div>

      {/* Buttons */}
      <div className="flex gap-4 pt-4 border-t border-primary/5">
        <button
          type="submit"
          className="px-6 py-3 bg-primary text-black font-semibold text-xs rounded-xl uppercase tracking-wider hover:bg-emerald-400 transition-all cursor-pointer font-bold active:scale-95"
        >
          {initialData ? 'Update Tournament' : 'Create Tournament'}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-3 border border-slate-700 text-slate-400 hover:text-white hover:border-slate-500 transition-all cursor-pointer text-xs font-bold rounded-xl uppercase tracking-wider active:scale-95"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
