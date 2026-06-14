import { motion } from 'motion/react';
import { X, Phone, Mail, Trophy, Calendar, MapPin, Users, Award } from 'lucide-react';
import { TournamentRegistration } from '../../context/TournamentContext';

interface DrawerProps {
  registration: TournamentRegistration | null;
  onClose: () => void;
}

export default function RegistrationDetailDrawer({ registration, onClose }: DrawerProps) {
  if (!registration) return null;

  // Visual helper for level badges
  const getLevelBadgeClass = (lvl: string) => {
    switch (lvl?.toLowerCase()) {
      case 'semi-pro':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/25';
      case 'amateur':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/25';
      case 'intermediate':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/25';
      default:
        return 'bg-slate-500/10 text-slate-450 border-slate-500/20';
    }
  };

  // Helper for approval status badge (pending, approved, rejected)
  const getStatusBadgeClass = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'approved':
        return 'bg-emerald-500/10 text-emerald-450 border border-emerald-500/25';
      case 'rejected':
        return 'bg-rose-500/10 text-rose-450 border border-rose-500/25';
      default:
        return 'bg-amber-500/10 text-amber-450 border border-amber-500/25';
    }
  };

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
              REGISTRATION DETAILS
            </span>
            <h2 className="text-2xl font-display font-bold uppercase tracking-wider text-slate-100 mt-1 leading-none">
              {registration.registrationId}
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
        <div className="flex-1 overflow-y-auto no-scrollbar p-6 space-y-6 pb-12">
          
          {/* Team Card */}
          <div className="bg-[#0A0F0D] border border-primary/15 rounded-2xl p-5 flex flex-col justify-start">
            <span className="text-[9px] uppercase font-mono text-[#6B7C72] mb-1">TEAM NAME</span>
            <h3 className="text-2xl font-display font-bold text-white tracking-wide uppercase leading-tight">
              {registration.teamName}
            </h3>
            <p className="text-xs text-slate-300 font-sans mt-1">
              Captain: <span className="font-semibold text-primary">{registration.captainName}</span>
            </p>

            <div className="flex gap-2 mt-4">
              <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full border ${getLevelBadgeClass(registration.level)}`}>
                Level: {registration.level || 'Beginner'}
              </span>
              <span className={`text-[9px] font-mono font-bold px-2.5 py-0.5 rounded-full border uppercase ${getStatusBadgeClass((registration as any).status || 'pending')}`}>
                {(registration as any).status || 'pending'}
              </span>
            </div>
          </div>

          {/* Contact Row */}
          <div className="bg-[#0A0F0D] border border-primary/5 rounded-2xl p-5 space-y-3">
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-450 border-b border-primary/5 pb-2">
              Captain Contact Info
            </h4>
            <div className="flex flex-col gap-2.5 text-xs text-slate-300 font-mono">
              <a href={`tel:${registration.phone}`} className="flex items-center gap-3 hover:text-primary transition-colors">
                <Phone className="w-4 h-4 text-primary" />
                <span>{registration.phone}</span>
              </a>
              <a href={`mailto:${registration.email}`} className="flex items-center gap-3 hover:text-primary transition-colors">
                <Mail className="w-4 h-4 text-primary" />
                <span className="truncate">{registration.email}</span>
              </a>
            </div>
          </div>

          {/* Tournament Info Card */}
          <div className="bg-[#0A0F0D] border border-primary/5 rounded-2xl p-5 space-y-4">
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-450 border-b border-primary/5 pb-2 flex items-center gap-2">
              <Trophy className="w-4 h-4 text-[#FFD600]" />
              <span>Target Tournament</span>
            </h4>
            
            <div className="space-y-3.5 text-xs font-mono text-slate-300">
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] text-[#6B7C72]">TOURNAMENT:</span>
                <span className="text-white font-sans font-medium text-sm leading-snug">{registration.tournamentTitle}</span>
              </div>
              
              <div className="flex justify-between border-t border-primary/5 pt-3">
                <span className="text-[#6B7C72] flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-primary" /> Date:</span>
                <span className="text-slate-200">2026 Season</span>
              </div>

              <div className="flex justify-between border-t border-primary/5 pt-3">
                <span className="text-[#6B7C72] flex items-center gap-1"><Users className="w-3.5 h-3.5 text-primary" /> Roster Size:</span>
                <span className="text-slate-200">{registration.players} Players</span>
              </div>
            </div>
          </div>

          {/* Full Key-Value Details */}
          <div className="bg-[#0A0F0D] border border-primary/5 rounded-2xl p-5 space-y-4 text-xs font-mono">
            <div className="flex justify-between border-b border-primary/5 pb-2">
              <span className="text-[#6B7C72]">Registered At:</span>
              <span className="text-slate-400">
                {registration.registeredAt ? new Date(registration.registeredAt).toLocaleString() : 'N/A'}
              </span>
            </div>
            
            <div className="flex flex-col gap-1.5 pt-1">
              <span className="text-[#6B7C72]">Roster details / Notes:</span>
              <p className="text-slate-350 font-sans text-xs leading-relaxed bg-[#111916]/40 p-3 rounded-xl border border-primary/5">
                {registration.notes || 'No registration notes provided.'}
              </p>
            </div>
          </div>

        </div>

      </motion.div>
    </div>
  );
}
