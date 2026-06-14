import { useState, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calendar, Users, MapPin, Ticket, Search, X, Trophy, 
  ChevronRight, Award, Flame, UserCheck, ShieldClose, MessageCircle, CheckCircle2
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useTournaments, Tournament, TournamentRegistration } from '../context/TournamentContext';
import BracketGenerator from '../components/admin/BracketGenerator';

const FEATURED_TOURNAMENT = {
  id: "TZ-FT001",
  title: "Chennai Premier Football League 2026",
  sport: "football" as const,
  org: "TurfZone Arena · Season 3",
  date: "Jun 15 – Jul 10, 2026",
  format: "16 Teams · 7-a-side",
  venue: "TurfZone Arena, Ambattur",
  fee: "₹2,500 per team",
  prize: "🥇 Winner ₹25,000 · 🥈 Runner-up ₹12,000 · 🥉 3rd Place ₹6,000",
  slots: 16,
  filled: 11,
  status: "open" as const,
  description: "The grandest football league in Chennai. High stakes, live matches, professional commentators, and massive trophy rewards."
};

export default function Tournaments() {
  const { tournaments, registrations, addRegistration } = useTournaments();
  
  // Filter states
  const [selectedSportFilter, setSelectedSportFilter] = useState<'all' | 'football' | 'cricket' | 'open'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Bracket state
  const [expandedBracketId, setExpandedBracketId] = useState<string | null>(null);

  // Modal registration state
  const [activeRegTournament, setActiveRegTournament] = useState<Tournament | typeof FEATURED_TOURNAMENT | null>(null);
  
  // Form input states
  const [captainName, setCaptainName] = useState('');
  const [teamName, setTeamName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [players, setPlayers] = useState('7');
  const [experienceLevel, setExperienceLevel] = useState('Beginner');
  const [notes, setNotes] = useState('');
  const [validationErrors, setValidationErrors] = useState<{ [key: string]: string }>({});
  
  // Success registration state
  const [successRegistration, setSuccessRegistration] = useState<TournamentRegistration | null>(null);

  // Helper values for active tournament details inside the slide-up panel
  const isFeatured = activeRegTournament && activeRegTournament.id === FEATURED_TOURNAMENT.id;
  const isFootball = activeRegTournament && activeRegTournament.sport === "football";
  const featuredRegistrationsCount = registrations.filter(r => r.tournamentId === FEATURED_TOURNAMENT.id).length;
  const featuredFilled = Math.min(FEATURED_TOURNAMENT.slots, FEATURED_TOURNAMENT.filled + featuredRegistrationsCount);

  const currentFilled = activeRegTournament ? (isFeatured ? featuredFilled : (activeRegTournament.filled || 0)) : 0;
  const totalSlots = activeRegTournament ? (activeRegTournament.slots || 16) : 16;
  const slotFillPercent = activeRegTournament ? (currentFilled / totalSlots) * 100 : 0;
  const slotsColorClass = currentFilled >= totalSlots ? 'text-red-500 font-bold' : slotFillPercent >= 75 ? 'text-yellow-550 font-bold' : 'text-primary font-bold';

  // Compute stats dynamically for the page header
  const openTournamentsCount = tournaments.filter(t => t.status === 'open').length + (featuredFilled < FEATURED_TOURNAMENT.slots ? 1 : 0);
  const totalPlayersCount = (tournaments.reduce((acc, t) => acc + t.filled, 0) + featuredFilled) * 8 + 84; 
  // Custom numbers: some finished and extra teams registered

  // Combined real-time reactive filters
  const filteredTournaments = tournaments.filter(t => {
    // 1. Sport filter or Status filters
    if (selectedSportFilter === 'football' && t.sport !== 'football') return false;
    if (selectedSportFilter === 'cricket' && t.sport !== 'cricket') return false;
    if (selectedSportFilter === 'open' && t.status !== 'open') return false;
    
    // 2. Search query filter
    if (searchQuery.trim() !== '') {
      return t.title.toLowerCase().includes(searchQuery.toLowerCase());
    }
    return true;
  });

  // Handle open registration modal
  const openRegistrationModal = (tournament: Tournament | typeof FEATURED_TOURNAMENT) => {
    setActiveRegTournament(tournament);
    setCaptainName('');
    setTeamName('');
    setPhone('');
    setEmail('');
    setPlayers(tournament.sport === 'cricket' ? '8' : '7');
    setExperienceLevel('Beginner');
    setNotes('');
    setValidationErrors({});
    setSuccessRegistration(null);
  };

  // Close modal
  const closeModal = () => {
    setActiveRegTournament(null);
    setSuccessRegistration(null);
  };

  // Trigger form validation and submission
  const handleSubmitRegistration = (e: FormEvent) => {
    e.preventDefault();
    if (!activeRegTournament) return;

    const errors: { [key: string]: string } = {};

    if (!captainName.trim()) {
      errors.captainName = "Captain Name is required.";
    }

    if (!teamName.trim()) {
      errors.teamName = "Team Name is required.";
    }

    const cleanedPhone = phone.replace(/\D/g, '');
    if (cleanedPhone.length !== 10) {
      errors.phone = "Phone number must be exactly 10 digits.";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      errors.email = "Please enter a valid email address.";
    }

    setValidationErrors(errors);

    if (Object.keys(errors).length > 0) {
      return;
    }

    // Generate unique random 6 alphanumeric upper case registrationId
    const alphanumeric = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let regSuffix = "";
    for (let i = 0; i < 6; i++) {
      regSuffix += alphanumeric.charAt(Math.floor(Math.random() * alphanumeric.length));
    }
    const generatedRegId = `TZ-R${regSuffix}`;

    const newRegistration: TournamentRegistration = {
      registrationId: generatedRegId,
      tournamentId: activeRegTournament.id,
      tournamentTitle: activeRegTournament.title,
      captainName,
      teamName,
      phone,
      email,
      players,
      level: experienceLevel,
      notes: notes.trim(),
      registeredAt: new Date().toISOString()
    };

    // Save registration via Context
    addRegistration(newRegistration);
    setSuccessRegistration(newRegistration);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0A0F0D] font-sans transition-colors duration-300 pb-20 pt-28">
      <style>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none !important;
        }
        .no-scrollbar {
          -ms-overflow-style: none !important;
          scrollbar-width: none !important;
        }
      `}</style>
      
      {/* SECTION 1: HERO BAND */}
      <section 
        className="relative py-16 px-4 border-b border-slate-200 dark:border-primary/10 overflow-hidden text-center flex flex-col items-center justify-center bg-gradient-to-tr from-[#0a2e1a] to-[#0a0f0d]"
      >
        {/* Lights accent spotlights */}
        <div className="absolute inset-0 z-0 opacity-40 pointer-events-none">
          <div className="absolute top-0 left-1/3 w-64 h-64 bg-primary/20 rounded-full blur-[80px]" />
          <div className="absolute top-10 right-1/4 w-80 h-80 bg-primary/10 rounded-full blur-[100px]" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto flex flex-col items-center">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-primary/30 bg-primary/15 text-primary text-xs font-mono uppercase tracking-widest mb-4 font-bold">
            ⚔ Championship Arena
          </span>
          <h1 className="text-4xl sm:text-6xl font-display font-black tracking-wider text-white uppercase leading-none">
            TOURNAMENTS & COMPETITIONS
          </h1>
          <p className="mt-4 text-sm sm:text-base text-slate-300 max-w-2xl font-medium tracking-wide">
            Register for upcoming football and cricket tournaments hosted at TurfZone Arena. Meet local clubs, claim premium trophies, and win grand cash prizes!
          </p>

          {/* Core Stat Chips Container */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 w-full max-w-4xl">
            <div className="bg-[#111916]/80 p-4 border border-primary/20 rounded-2xl flex flex-col justify-center items-center backdrop-blur-md">
              <p className="text-2xl font-display font-black text-primary tracking-wide">{openTournamentsCount + 3} ACTIVE</p>
              <p className="text-[10px] font-mono uppercase tracking-widest text-slate-400 mt-1">Active Events</p>
            </div>
            <div className="bg-[#111916]/80 p-4 border border-primary/20 rounded-2xl flex flex-col justify-center items-center backdrop-blur-md">
              <p className="text-2xl font-display font-black text-accent tracking-wide">{totalPlayersCount}+ PLAYERS</p>
              <p className="text-[10px] font-mono uppercase tracking-widest text-slate-400 mt-1">Registered</p>
            </div>
            <div className="bg-[#111916]/80 p-4 border border-primary/20 rounded-2xl flex flex-col justify-center items-center backdrop-blur-md">
              <p className="text-2xl font-display font-black text-primary tracking-wide">₹85,000+</p>
              <p className="text-[10px] font-mono uppercase tracking-widest text-slate-400 mt-1">Prize Pool</p>
            </div>
            <div className="bg-[#111916]/80 p-4 border border-primary/20 rounded-2xl flex flex-col justify-center items-center backdrop-blur-md">
              <p className="text-2xl font-display font-black text-[#5bc8ff] tracking-wide">FREE ENTRY</p>
              <p className="text-[10px] font-mono uppercase tracking-widest text-slate-400 mt-1">Spectator Pass</p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: FILTER BAR */}
      <section className="bg-white dark:bg-[#111916]/40 border-b border-slate-200 dark:border-primary/5 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            
            {/* Filter Pills Left */}
            <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-none">
              {(['all', 'football', 'cricket', 'open'] as const).map((filter) => {
                const isActive = selectedSportFilter === filter;
                const label = 
                  filter === 'all' ? 'All Events' :
                  filter === 'football' ? 'Football' :
                  filter === 'cricket' ? 'Cricket' : 'Open Registration';

                return (
                  <button
                    key={filter}
                    onClick={() => setSelectedSportFilter(filter)}
                    className={`px-5 py-2.5 rounded-full text-xs uppercase font-mono tracking-wider transition-all cursor-pointer border flex-shrink-0 ${
                      isActive
                        ? 'bg-primary text-black font-bold border-primary shadow-[0_4px_12px_rgba(0,200,83,0.25)]'
                        : 'bg-white dark:bg-[#111916]/60 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-primary/10 hover:border-primary hover:text-primary'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {/* Search Input Right */}
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-[14px]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tournaments by title..."
                className="w-full bg-white dark:bg-[#0A0F0D] border border-slate-200 dark:border-primary/10 hover:border-primary/20 focus:border-primary outline-none text-slate-800 dark:text-slate-200 text-xs px-4 py-3 pl-10 rounded-xl transition-all font-sans"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3.5 top-[14px] text-slate-500 hover:text-primary"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

          </div>
        </div>
      </section>

      {/* CORE DISPLAY PAGE CONTAINER */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 space-y-12">
        
        {/* SECTION 3: FEATURED TOURNAMENT CARD */}
        {selectedSportFilter === 'all' || selectedSportFilter === 'football' || (selectedSportFilter === 'open' && featuredFilled < FEATURED_TOURNAMENT.slots) ? (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="w-full text-left"
          >
            <div className="text-left mb-6">
              <span className="text-xs font-mono text-primary uppercase tracking-widest font-semibold">Featured Exhibition</span>
              <h2 className="text-3xl font-display font-black uppercase text-slate-800 dark:text-white mt-1">
                Headline Event
              </h2>
            </div>

            <div className="bg-[#111916] rounded-3xl p-6 sm:p-10 border border-primary/44 shadow-xl overflow-hidden relative">
              {/* Lights grid overlay inside banner */}
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/20 via-black/40 to-black/90 pointer-events-none z-0" />
              
              <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                
                {/* Details Column 1 info */}
                <div className="lg:col-span-8 space-y-6 flex flex-col justify-start">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1 bg-[#00C853]/10 text-primary border border-primary/20 rounded-full px-2.5 py-1 text-[10px] font-mono tracking-wider uppercase font-bold">
                      🏆 GRAND LEAGUE
                    </span>
                    <span className="inline-flex items-center gap-1.5 bg-primary/20 text-primary font-mono text-[9px] px-2.5 py-1 rounded-full font-extrabold uppercase animate-pulse">
                      <span className="w-1.5 h-1.5 bg-primary rounded-full" /> REGISTRATIONS OPEN
                    </span>
                  </div>

                  <h3 className="text-3xl sm:text-5xl font-display font-black uppercase text-slate-100 italic tracking-wide">
                    {FEATURED_TOURNAMENT.title}
                  </h3>
                  
                  <p className="text-sm text-slate-300 leading-relaxed max-w-3xl">
                    {FEATURED_TOURNAMENT.description}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono text-slate-300 pt-4 border-t border-slate-800">
                    <div className="flex items-center gap-3">
                      <Calendar className="w-4.5 h-4.5 text-primary" />
                      <span>{FEATURED_TOURNAMENT.date}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Users className="w-4.5 h-4.5 text-primary" />
                      <span>{FEATURED_TOURNAMENT.format}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <MapPin className="w-4.5 h-4.5 text-primary" />
                      <span>{FEATURED_TOURNAMENT.venue}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Ticket className="w-4.5 h-4.5 text-primary" />
                      <span>Entry: <b className="text-[#FFD600] font-bold">{FEATURED_TOURNAMENT.fee}</b></span>
                    </div>
                  </div>

                  {/* Prizes distribution layout */}
                  <div className="p-4 rounded-xl bg-black/40 border border-[#00C853]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                    <div>
                      <p className="font-mono text-slate-400 uppercase tracking-wider text-[10px]">Prizes Breakdown</p>
                      <p className="text-[#FFD600] text-sm font-semibold sm:mt-1">{FEATURED_TOURNAMENT.prize}</p>
                    </div>
                  </div>
                </div>

                {/* Progress bar and Register Column 2 */}
                <div className="lg:col-span-4 flex flex-col justify-center bg-black/50 border border-primary/10 rounded-2xl p-6 text-center space-y-6">
                  
                  {/* Progress bar widget */}
                  <div className="space-y-2 text-left">
                    <div className="flex justify-between items-center text-xs text-slate-400 font-mono">
                      <span>Registration Progress</span>
                      <span className="text-[#FFD600] font-bold">{featuredFilled} / {FEATURED_TOURNAMENT.slots} Teams</span>
                    </div>
                    
                    <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
                      <div 
                        className="h-full bg-accent rounded-full transition-all duration-500"
                        style={{ width: `${(featuredFilled / FEATURED_TOURNAMENT.slots) * 100}%` }}
                      />
                    </div>

                    <p className="text-[10px] text-slate-400 leading-relaxed">
                      Nearly full! <b>{FEATURED_TOURNAMENT.slots - featuredFilled} slots remaining</b>. Secure your team slot now.
                    </p>
                  </div>

                  {featuredFilled < FEATURED_TOURNAMENT.slots ? (
                    <button
                      onClick={() => openRegistrationModal(FEATURED_TOURNAMENT)}
                      className="w-full py-4 bg-primary text-black font-semibold rounded-xl text-center uppercase tracking-wider text-xs font-bold hover:bg-[#00E562] active:scale-95 transition-all shadow-lg shadow-primary/20 hover:shadow-primary/30 cursor-pointer"
                    >
                      Register Team Now
                    </button>
                  ) : (
                    <button
                      disabled
                      className="w-full py-4 bg-slate-800 text-slate-500 font-bold rounded-xl text-center uppercase tracking-wider text-xs border border-slate-700 cursor-not-allowed"
                    >
                      Tournament Filled 
                    </button>
                  )}

                  <div className="flex justify-center items-center gap-1.5 text-[9px] font-mono text-slate-400 uppercase tracking-widest">
                    <span>Organized by {FEATURED_TOURNAMENT.org}</span>
                  </div>

                </div>

              </div>
            </div>
          </motion.div>
        ) : null}

        {/* SECTION 4: TOURNAMENT GRID */}
        <section className="text-left space-y-6">
          <div className="flex justify-between items-end border-b border-slate-200 dark:border-primary/15 pb-4">
            <div>
              <span className="text-xs font-mono text-primary uppercase tracking-widest font-semibold">Championship grid</span>
              <h2 className="text-3xl font-display font-black uppercase text-slate-800 dark:text-white mt-1">
                All Competitions
              </h2>
            </div>
            <p className="text-xs text-slate-500 font-mono font-bold uppercase tracking-wider">
              {filteredTournaments.length} Matching Events found
            </p>
          </div>

          {filteredTournaments.length === 0 ? (
            <div className="text-center py-20 bg-white dark:bg-[#111916]/50 rounded-2xl border border-dashed border-slate-200 dark:border-primary/10">
              <ShieldClose className="w-12 h-12 text-slate-500 mx-auto mb-4" />
              <p className="text-slate-400 text-sm font-semibold uppercase tracking-wider">No matching tournaments found</p>
              <p className="text-xs text-slate-500 mt-1">Try relaxing your sport filters or search queries</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-stretch">
              {filteredTournaments.map((t) => {
                const isFull = t.filled >= t.slots;
                const fillPercentage = (t.filled / t.slots) * 100;
                
                // Color formatting for sport pills
                const sportColorClass = 
                  t.sport === 'football' 
                    ? 'bg-[#00C853]/15 text-primary border-primary/20' 
                     : t.sport === 'cricket' 
                    ? 'bg-[#FFD600]/15 text-[#FFD600] border-[#FFD600]/20' 
                    : 'bg-[#5bc8ff]/15 text-[#5bc8ff] border-[#5bc8ff]/20';

                // Color formatting for status tags
                const statusColorClass = 
                  t.status === 'open' 
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                    : t.status === 'soon' 
                    ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' 
                    : t.status === 'full' 
                    ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                    : 'bg-slate-500/10 text-slate-400 border-slate-500/15';

                // Progress bar fill class
                const progressColorClass = 
                  fillPercentage >= 100 
                    ? 'bg-[#FF3B30]' 
                    : fillPercentage >= 75 
                    ? 'bg-[#FFD600]' 
                    : 'bg-[#00C853]';

                return (
                  <motion.div
                    key={t.id}
                    initial={{ opacity: 0, scale: 0.96 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    whileHover={{ y: -6 }}
                    transition={{ duration: 0.35 }}
                    className="bg-white dark:bg-[#111916] rounded-3xl p-6 border border-slate-200 dark:border-primary/10 shadow-sm dark:shadow-none flex flex-col justify-between text-left transition-all hover:border-primary/30"
                  >
                    <div>
                      {/* Top Sport & Status Row */}
                      <div className="flex justify-between items-center mb-4">
                        <span className={`text-[9px] uppercase font-mono font-black px-2.5 py-1 rounded-full border ${sportColorClass}`}>
                          {t.sport}
                        </span>
                        <span className={`text-[9px] font-mono font-black px-3 py-1 rounded-full border uppercase ${statusColorClass}`}>
                          {t.status}
                        </span>
                      </div>

                      {/* Title & Org */}
                      <h3 className="text-xl sm:text-2xl font-display font-black uppercase text-slate-800 dark:text-white leading-tight hover:text-primary transition-colors">
                        {t.title}
                      </h3>
                      <p className="text-[11px] text-slate-500 font-medium uppercase tracking-wider mt-1 mb-4">
                        by <span className="font-bold text-slate-600 dark:text-slate-300">{t.org}</span>
                      </p>

                      {/* Icon Rows */}
                      <div className="space-y-3 mb-5 py-4 border-y border-slate-100 dark:border-primary/5 text-xs text-slate-600 dark:text-slate-300 font-mono">
                        <div className="flex items-center gap-2.5">
                          <Calendar className="w-4 h-4 text-primary flex-shrink-0" />
                          <span>{t.date}</span>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <Users className="w-4 h-4 text-primary flex-shrink-0" />
                          <span>{t.format}</span>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <MapPin className="w-4 h-4 text-primary flex-shrink-0" />
                          <span>{t.venue}</span>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <Ticket className="w-4 h-4 text-primary flex-shrink-0" />
                          <span>Fee: <b className="text-primary">{t.fee}</b></span>
                        </div>
                      </div>

                      {/* Description */}
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-6 line-clamp-2">
                        {t.description}
                      </p>

                      {/* Progress Bar */}
                      <div className="space-y-1.5 mb-6 text-left">
                        <div className="flex justify-between text-[10px] font-mono text-slate-400">
                          <span>Progress ({Math.round(fillPercentage)}% Filled)</span>
                          <span>{t.filled} / {t.slots} Teams</span>
                        </div>
                        <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden border border-slate-200 dark:border-slate-800">
                          <div 
                            className={`h-full rounded-full transition-all duration-300 ${progressColorClass}`}
                            style={{ width: `${fillPercentage}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Footer Row */}
                    <div className="flex justify-between items-end gap-3 pt-2 border-t border-slate-100 dark:border-primary/5">
                      <div className="flex flex-col text-left">
                        <span className="text-[8px] font-mono font-bold uppercase tracking-widest text-[#6B7C72]">Prize Pool</span>
                        <span className="text-xl font-display font-black text-[#FFD600] tracking-wide">{t.prize}</span>
                      </div>

                      {/* Smart Registration Trigger button depending on Status */}
                      {t.status === 'open' ? (
                        <button
                          onClick={() => openRegistrationModal(t)}
                          className="px-5 py-2.5 bg-primary text-black font-semibold text-xs rounded-xl uppercase tracking-wider hover:bg-emerald-400 leading-none cursor-pointer active:scale-95 transition-all text-center text-xs font-bold"
                        >
                          Register
                        </button>
                      ) : t.status === 'soon' ? (
                        <button
                          disabled
                          className="px-4 py-2 border border-slate-200 dark:border-slate-800 text-slate-500 font-bold text-[10px] rounded-xl uppercase tracking-wider cursor-not-allowed text-center"
                        >
                          Coming Soon
                        </button>
                      ) : t.status === 'full' ? (
                        <button
                          disabled
                          className="px-4 py-2 border border-rose-500/20 text-rose-450 font-bold text-[10px] rounded-xl uppercase tracking-wider cursor-not-allowed text-center"
                        >
                          Full
                        </button>
                      ) : (
                        <button
                          disabled
                          className="px-4 py-2 border border-slate-200 dark:border-slate-800 text-slate-500 font-bold text-[10px] rounded-xl uppercase tracking-wider cursor-not-allowed text-center"
                        >
                          Ended
                        </button>
                      )}
                    </div>

                    {/* View Bracket Button & Section */}
                    {localStorage.getItem(`tz_bracket_${t.id}`) && (
                      <div className="mt-4 pt-4 border-t border-slate-100 dark:border-primary/5 text-left">
                        <button
                          onClick={() => setExpandedBracketId(expandedBracketId === t.id ? null : t.id)}
                          className="text-xs font-mono text-primary hover:underline cursor-pointer flex items-center gap-1.5 focus:outline-none"
                        >
                          🏆 {expandedBracketId === t.id ? 'Hide Playoff Bracket' : 'View Playoff Bracket'}
                        </button>
                        {expandedBracketId === t.id && (
                          <div className="mt-4 p-2 bg-[#0A0F0D] rounded-2xl overflow-hidden border border-primary/10">
                            <BracketGenerator tournament={t} readOnly={true} />
                          </div>
                        )}
                      </div>
                    )}

                  </motion.div>
                );
              })}
            </div>
          )}
        </section>

      </div>

      {/* SECTION 5: REGISTRATION DRAWER SLIDE-UP */}
      <AnimatePresence>
        {activeRegTournament && (
          <div className="fixed inset-0 z-50 flex items-end justify-center">
            
            {/* Modal Blur Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeModal}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 pointer-events-auto"
            />

            {/* Slide-Up Panel wrapper covering full keyboard-safe panel */}
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 300 }}
              className="fixed bottom-0 left-0 w-screen h-[90vh] bg-[#111916] border-t border-primary/20 rounded-t-3xl shadow-2xl z-50 flex flex-col overflow-hidden no-scrollbar text-left"
            >
              {/* Drag handle bar */}
              <div className="w-10 h-1 bg-[#6B7C72] rounded-full mx-auto mt-3 flex-shrink-0" />

              {/* Header block (static inside flex container) */}
              <div className="flex justify-between items-start pt-3 px-6 sm:px-10 pb-4 border-b border-primary/10 flex-shrink-0">
                <div>
                  <span className="text-[11px] font-mono text-primary tracking-[2px] uppercase block">
                    REGISTRATION FORM
                  </span>
                  <h2 className="text-3xl font-display font-medium uppercase tracking-wider text-slate-100 mt-1 leading-none font-bold">
                    {successRegistration ? "Registration Confirmed!" : "Register Team"}
                  </h2>
                  <p className="text-[13px] text-slate-400 mt-1">
                    {activeRegTournament.title} • {activeRegTournament.date}
                  </p>
                </div>
                <button
                  onClick={closeModal}
                  className="p-2 rounded-xl border border-primary/10 text-slate-400 hover:text-primary hover:border-primary transition-all cursor-pointer bg-transparent"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable area of the Drawer Body (hides scrollbars absolutely) */}
              <div className="flex-1 overflow-y-auto no-scrollbar pb-8">
                {!successRegistration ? (
                  // FORM BODY
                  <form onSubmit={handleSubmitRegistration} id="reg-panel-form">
                    <div className="p-6 sm:p-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                      
                      {/* Left inputs column (60% width) */}
                      <div className="md:col-span-7 space-y-6">
                        
                        {/* Entry Fee Banner */}
                        <div className="bg-[#ffd600]/10 border border-[#ffd600]/25 rounded-2xl p-4 flex justify-between items-center shadow-inner">
                          <span className="text-[11px] uppercase tracking-wider font-mono text-slate-400">Entry Fee</span>
                          <span className="text-2xl font-display font-bold text-accent tracking-wide uppercase leading-none">{activeRegTournament.fee}</span>
                        </div>

                        {/* Fields Row 1 (Name & Team Name) */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1.5 text-left">
                            <label className="block text-xs font-mono uppercase tracking-wider text-slate-400">
                              Cap. Full Name *
                            </label>
                            <input
                              type="text"
                              placeholder="Yuvraj Singh"
                              value={captainName}
                              onChange={(e) => setCaptainName(e.target.value)}
                              className={`w-full bg-[#0A0F0D] border ${
                                validationErrors.captainName ? 'border-red-500' : 'border-primary/10 hover:border-primary/20'
                              } focus:border-primary outline-none text-slate-200 text-sm px-3.5 py-3 rounded-xl transition-all font-sans`}
                            />
                            {validationErrors.captainName && (
                              <span className="text-red-400 font-sans font-medium text-[10px] block">
                                ⚠ {validationErrors.captainName}
                              </span>
                            )}
                          </div>

                          <div className="space-y-1.5 text-left">
                            <label className="block text-xs font-mono uppercase tracking-wider text-slate-400">
                              Team Name *
                            </label>
                            <input
                              type="text"
                              placeholder="Chennai Superstars"
                              value={teamName}
                              onChange={(e) => setTeamName(e.target.value)}
                              className={`w-full bg-[#0A0F0D] border ${
                                validationErrors.teamName ? 'border-red-500' : 'border-primary/10 hover:border-primary/20'
                              } focus:border-primary outline-none text-slate-200 text-sm px-3.5 py-3 rounded-xl transition-all font-sans`}
                            />
                            {validationErrors.teamName && (
                              <span className="text-red-400 font-sans font-medium text-[10px] block">
                                ⚠ {validationErrors.teamName}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Fields Row 2 (WhatsApp & Email) */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1.5 text-left">
                            <label className="block text-xs font-mono uppercase tracking-wider text-slate-400">
                              WhatsApp Number *
                            </label>
                            <input
                              type="tel"
                              maxLength={10}
                              placeholder="9876543210"
                              value={phone}
                              onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                              className={`w-full bg-[#0A0F0D] border ${
                                validationErrors.phone ? 'border-red-500' : 'border-primary/10 hover:border-primary/20'
                              } focus:border-primary outline-none text-slate-200 text-sm px-3.5 py-3 rounded-xl transition-all font-mono`}
                            />
                            {validationErrors.phone && (
                              <span className="text-red-400 font-sans font-medium text-[10px] block">
                                ⚠ {validationErrors.phone}
                              </span>
                            )}
                          </div>

                          <div className="space-y-1.5 text-left">
                            <label className="block text-xs font-mono uppercase tracking-wider text-slate-400">
                              Email Address *
                            </label>
                            <input
                              type="email"
                              placeholder="captain@sports.com"
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              className={`w-full bg-[#0A0F0D] border ${
                                validationErrors.email ? 'border-red-550' : 'border-primary/10 hover:border-primary/20'
                              } focus:border-primary outline-none text-slate-200 text-sm px-3.5 py-3 rounded-xl transition-all font-sans`}
                            />
                            {validationErrors.email && (
                              <span className="text-red-400 font-sans font-medium text-[10px] block">
                                ⚠ {validationErrors.email}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Select fields */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1.5 text-left">
                            <label className="block text-xs font-mono uppercase tracking-wider text-slate-400">
                              Number of Players
                            </label>
                            <select
                              value={players}
                              onChange={(e) => setPlayers(e.target.value)}
                              className="w-full bg-[#0A0F0D] border border-primary/10 text-slate-200 text-sm px-3.5 py-3 rounded-xl outline-none focus:border-primary font-sans cursor-pointer"
                            >
                              <option value="5">5 Players</option>
                              <option value="6">6 Players</option>
                              <option value="7">7 Players</option>
                              <option value="8">8 Players</option>
                              <option value="10">10 Players</option>
                              <option value="11">11 Players</option>
                            </select>
                          </div>

                          <div className="space-y-1.5 text-left">
                            <label className="block text-xs font-mono uppercase tracking-wider text-slate-400">
                              Experience Level
                            </label>
                            <select
                              value={experienceLevel}
                              onChange={(e) => setExperienceLevel(e.target.value)}
                              className="w-full bg-[#0A0F0D] border border-primary/10 text-slate-200 text-sm px-3.5 py-3 rounded-xl outline-none focus:border-primary font-sans cursor-pointer"
                            >
                              <option value="Beginner">Beginner</option>
                              <option value="Intermediate">Intermediate</option>
                              <option value="Amateur">Amateur</option>
                              <option value="Semi-Pro">Semi-Pro</option>
                            </select>
                          </div>
                        </div>

                        {/* Textarea */}
                        <div className="space-y-1.5 text-left">
                          <label className="block text-xs font-mono uppercase tracking-wider text-slate-400">
                            Special Notes (Optional)
                          </label>
                          <textarea
                            rows={3}
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="e.g. Requesting specific jersey color requirements, bibs or general queries."
                            className="w-full bg-[#0A0F0D] border border-primary/10 focus:border-primary outline-none text-slate-200 text-sm px-3.5 py-3 rounded-xl transition-all font-sans resize-none"
                          />
                        </div>

                      </div>

                      {/* Right summary column (40% width) */}
                      <div className="md:col-span-5 space-y-6">
                        <div className="glass-panel bg-[#111916]/80 border border-primary/20 p-6 rounded-2xl text-left">
                          <span className="text-[11px] font-mono text-slate-500 tracking-[2px] uppercase block mb-4">
                            TOURNAMENT DETAILS
                          </span>
                          
                          {/* Key-Value rows */}
                          <div className="space-y-3.5 pt-2 font-mono">
                            <div className="flex justify-between border-b border-white/5 pb-2 text-xs">
                              <span className="text-slate-400">Venue:</span>
                              <span className="text-slate-200 font-sans font-medium text-right max-w-[180px] truncate">{activeRegTournament.venue}</span>
                            </div>
                            <div className="flex justify-between border-b border-white/5 pb-2 text-xs">
                              <span className="text-slate-400">Format:</span>
                              <span className="text-slate-200 text-right">{activeRegTournament.format}</span>
                            </div>
                            <div className="flex justify-between border-b border-white/5 pb-2 text-xs">
                              <span className="text-slate-400">Date:</span>
                              <span className="text-slate-200 text-right">{activeRegTournament.date}</span>
                            </div>
                            <div className="flex justify-between border-b border-white/5 pb-2 text-xs">
                              <span className="text-slate-400">Entry Fee:</span>
                              <span className="text-accent font-bold text-right">{activeRegTournament.fee}</span>
                            </div>
                            <div className="flex justify-between pb-1 text-xs">
                              <span className="text-slate-400">Prize Pool:</span>
                              <span className="text-accent font-bold text-right text-xs max-w-[180px] truncate" title={activeRegTournament.prize}>{activeRegTournament.prize}</span>
                            </div>
                          </div>

                          {/* Slot progress bar */}
                          <div className="space-y-2 mt-4 pt-4 border-t border-white/5">
                            <div className="flex justify-between text-xs font-mono">
                              <span className="text-slate-450">Team Slots</span>
                              <span className={`${slotsColorClass} font-bold`}>{currentFilled} / {totalSlots} Filled</span>
                            </div>
                            <div className="w-full bg-[#0A0F0D] rounded-full h-2 overflow-hidden border border-[#111916]">
                              <div 
                                className={`h-full rounded-full transition-all duration-300 ${
                                  slotFillPercent >= 100 ? 'bg-[#FF3B30]' : slotFillPercent >= 75 ? 'bg-[#FFD600]' : 'bg-[#00C853]'
                                }`}
                                style={{ width: `${slotFillPercent}%` }}
                              />
                            </div>
                          </div>

                          {/* Extra distribution row if CPFL featured */}
                          {isFeatured && (
                            <div className="mt-4 pt-4 border-t border-white/5 space-y-2 text-xs font-mono">
                              <p className="text-slate-450 uppercase tracking-wider text-[10px] mb-2 font-bold">Prize Distribution</p>
                              <div className="flex justify-between border-b border-white/5 pb-1.5">
                                <span className="text-slate-300">🥇 Winner</span>
                                <span className="text-accent font-bold">₹25,000</span>
                              </div>
                              <div className="flex justify-between border-b border-white/5 pb-1.5">
                                <span className="text-slate-300">🥈 Runner-up</span>
                                <span className="text-slate-300">₹12,000</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-300">🥉 3rd Place</span>
                                <span className="text-slate-300">₹6,000</span>
                              </div>
                            </div>
                          )}

                        </div>
                      </div>

                    </div>
                  </form>
                ) : (
                  // SUCCESS SCREEN CONTENT
                  <div className="p-6 sm:p-10 max-w-lg mx-auto text-center space-y-6 flex flex-col items-center justify-center">
                    <motion.div 
                      key="success-ring"
                      initial={{ scale: 0 }} 
                      animate={{ scale: 1 }} 
                      transition={{ type: "spring", stiffness: 300, damping: 20, delay: 0.1 }} 
                      className="text-primary flex justify-center text-center"
                    >
                      <CheckCircle2 className="w-16 h-16 text-primary flex-shrink-0" />
                    </motion.div>

                    <div className="space-y-1">
                      <h4 className="text-3xl font-display font-black text-primary uppercase tracking-wide leading-none font-bold">
                        YOU'RE IN!
                      </h4>
                      <p className="text-sm font-semibold text-slate-100 pt-2 pb-1 text-center font-bold">
                        {successRegistration.tournamentTitle}
                      </p>
                      <p className="text-xs text-slate-450 leading-relaxed font-sans max-w-sm mx-auto">
                        Your team spot has been officially reserved via TurfZone local ledger. Lock down your practice schedules to prepare for kickoff!
                      </p>
                    </div>

                    {/* Registration badge code */}
                    <div className="w-full max-w-sm mx-auto text-center bg-primary/5 text-primary border border-primary/20 py-3 rounded-xl">
                      <span className="text-slate-500 text-[10px] uppercase font-mono tracking-widest block mb-0.5">Registration ID</span>
                      <div className="font-mono text-base tracking-widest inline-flex items-center gap-1.5 font-bold">
                        <UserCheck className="w-4.5 h-4.5 text-primary" />
                        <span>{successRegistration.registrationId}</span>
                      </div>
                    </div>

                    {/* Fact sheet slip card */}
                    <div className="w-full max-w-sm mx-auto bg-black/40 border border-white/5 rounded-2xl p-5 text-xs font-mono space-y-3 text-left">
                      <div className="flex justify-between border-b border-white/5 pb-2">
                        <span className="text-slate-500">Tournament:</span>
                        <span className="text-slate-100 font-sans font-semibold text-right max-w-[200px] truncate">{successRegistration.tournamentTitle}</span>
                      </div>
                      <div className="flex justify-between border-b border-white/5 pb-2">
                        <span className="text-slate-500">Captain Name:</span>
                        <span className="text-slate-100 font-sans font-semibold">{successRegistration.captainName}</span>
                      </div>
                      <div className="flex justify-between border-b border-white/5 pb-2">
                        <span className="text-slate-500">Team Name:</span>
                        <span className="text-primary font-bold">{successRegistration.teamName}</span>
                      </div>
                      <div className="flex justify-between pt-1">
                        <span className="text-slate-500">Entry Fee:</span>
                        <span className="text-accent font-black uppercase font-bold">{activeRegTournament.fee}</span>
                      </div>
                    </div>

                    {/* Success Actions Column */}
                    <div className="w-full max-w-sm space-y-3 pt-2">
                      <a
                        href={`https://wa.me/?text=${encodeURIComponent(
                          `I just registered for ${successRegistration.tournamentTitle} at TurfZone! Registration ID: ${successRegistration.registrationId}. Team: ${successRegistration.teamName}`
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        className="w-full bg-[#25D366] text-white font-bold text-xs py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 hover:bg-[#20ba5a] hover:shadow-lg transition-all cursor-pointer uppercase tracking-wider text-center"
                      >
                        <MessageCircle className="w-4 h-4 text-white flex-shrink-0" />
                        <span>Share on WhatsApp</span>
                      </a>

                      <Link
                        to="/bookings"
                        className="w-full border border-primary/20 text-primary bg-primary/5 hover:bg-primary hover:text-black font-semibold text-xs py-3.5 rounded-xl block text-center uppercase tracking-wider transition-all cursor-pointer font-bold"
                      >
                        View My Registrations
                      </Link>
                      
                      <button
                        onClick={closeModal}
                        className="w-full text-slate-500 hover:text-slate-350 font-semibold text-xs py-2 uppercase tracking-wide cursor-pointer transition-all bg-transparent border-0"
                      >
                        Browse More Tournaments
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Sticky footer with actions (only shown during form stage) */}
              {!successRegistration && (
                <div className="sticky bottom-0 bg-[#111916] border-t border-primary/10 py-5 px-6 sm:px-10 flex gap-4 justify-between items-center z-20 flex-shrink-0">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="flex-1 py-3.5 border border-primary/20 text-slate-400 hover:text-white rounded-xl uppercase tracking-wider font-semibold text-xs transition-all cursor-pointer bg-transparent"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    form="reg-panel-form"
                    className="flex-[2] py-3.5 bg-primary text-black hover:bg-emerald-400 hover:shadow-lg hover:shadow-primary/25 font-bold rounded-xl uppercase tracking-wider text-xs transition-all cursor-pointer text-center"
                  >
                    Confirm Registration
                  </button>
                </div>
              )}

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
