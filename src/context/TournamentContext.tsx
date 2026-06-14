import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface Tournament {
  id: string;
  title: string;
  sport: 'football' | 'cricket' | 'mixed';
  org: string;
  date: string;
  format: string;
  venue: string;
  fee: string;
  prize: string;
  slots: number;
  filled: number;
  status: 'open' | 'soon' | 'full' | 'done';
  description: string;
}

export interface TournamentRegistration {
  registrationId: string;
  tournamentId: string;
  tournamentTitle: string;
  captainName: string;
  teamName: string;
  phone: string;
  email: string;
  players: string;
  level: string;
  notes?: string;
  registeredAt: string;
}

interface TournamentContextProps {
  tournaments: Tournament[];
  registrations: TournamentRegistration[];
  addRegistration: (reg: TournamentRegistration) => void;
  getRegistrationsByTournament: (tournamentId: string) => TournamentRegistration[];
}

const TournamentContext = createContext<TournamentContextProps | undefined>(undefined);

const TOURNAMENTS: Tournament[] = [
  {
    id: "TZ-T001",
    title: "Ramadan Cup 2026",
    sport: "cricket",
    org: "TurfZone x Star Sports Club",
    date: "Jun 1 – Jun 12, 2026",
    format: "Box Cricket · 6-a-side",
    venue: "Court B",
    fee: "₹1,200",
    prize: "₹15,000",
    slots: 12,
    filled: 12,
    status: "full",
    description: "Annual box cricket cup open to all clubs. Fast-paced 6-a-side format with knockout rounds."
  },
  {
    id: "TZ-T002",
    title: "Independence Day 7s",
    sport: "football",
    org: "TurfZone Arena",
    date: "Aug 12 – Aug 15, 2026",
    format: "7-a-side Knockout",
    venue: "Main Ground",
    fee: "₹1,800",
    prize: "₹20,000",
    slots: 8,
    filled: 3,
    status: "open",
    description: "Celebrate Independence Day with competitive 7-a-side football. Open to all age groups above 16."
  },
  {
    id: "TZ-T003",
    title: "U-19 Cricket Premier",
    sport: "cricket",
    org: "Tamil Nadu Sports Board",
    date: "Jul 5 – Jul 20, 2026",
    format: "T10 · 11-a-side",
    venue: "Pitch A",
    fee: "Free",
    prize: "₹10,000",
    slots: 10,
    filled: 6,
    status: "open",
    description: "Free entry tournament for under-19 cricketers across Tamil Nadu. Talent scouts will be present."
  },
  {
    id: "TZ-T004",
    title: "Corporate Clash Cup",
    sport: "football",
    org: "TurfZone Corporate League",
    date: "Jun 28 – Jun 29, 2026",
    format: "5-a-side · Round Robin",
    venue: "Main Ground",
    fee: "₹3,000",
    prize: "₹8,000",
    slots: 6,
    filled: 5,
    status: "open",
    description: "Only 1 slot left! Corporate teams compete in an intense 5-a-side round robin weekend tournament."
  },
  {
    id: "TZ-T005",
    title: "TurfZone All-Stars",
    sport: "mixed",
    org: "TurfZone Arena",
    date: "May 10, 2026",
    format: "Football + Cricket · Mixed",
    venue: "All Courts",
    fee: "₹500",
    prize: "Trophies + Kits",
    slots: 20,
    filled: 20,
    status: "done",
    description: "Our flagship mixed sports day. This edition has concluded — stay tuned for the next season."
  },
  {
    id: "TZ-T006",
    title: "Monsoon Knockout 2026",
    sport: "football",
    org: "Chennai FC Academy",
    date: "Jul 25 – Aug 3, 2026",
    format: "5-a-side Knockout",
    venue: "Main Ground",
    fee: "₹1,500",
    prize: "₹12,000",
    slots: 16,
    filled: 2,
    status: "soon",
    description: "Registrations opening soon for this high-intensity monsoon season knockout tournament."
  },
  {
    id: "TZ-T007",
    title: "Women's Cricket Fiesta",
    sport: "cricket",
    org: "She Plays Foundation",
    date: "Jun 20 – Jun 22, 2026",
    format: "T10 · 8-a-side",
    venue: "Pitch B",
    fee: "Free",
    prize: "₹6,000",
    slots: 8,
    filled: 5,
    status: "open",
    description: "Empowering women in sports. Free entry cricket tournament exclusively for women's teams."
  },
  {
    id: "TZ-T008",
    title: "Night Liga Chennai",
    sport: "football",
    org: "TurfZone Night League",
    date: "Every Friday · Jun – Aug 2026",
    format: "5-a-side · League",
    venue: "Main Ground (Floodlit)",
    fee: "₹800/match",
    prize: "Season Trophy",
    slots: 12,
    filled: 8,
    status: "open",
    description: "Weekly Friday night league under floodlights. Join mid-season — slots still available."
  }
];

export function TournamentProvider({ children }: { children: ReactNode }) {
  const [registrations, setRegistrations] = useState<TournamentRegistration[]>([]);
  const [tournaments, setTournaments] = useState<Tournament[]>(() => {
    const stored = localStorage.getItem('tz_admin_tournaments');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        console.error("Error parsing tz_admin_tournaments from localStorage:", e);
      }
    }
    return TOURNAMENTS;
  });

  // Load registrations from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('tz_registrations');
    if (saved) {
      try {
        const loadedRegs = JSON.parse(saved);
        setRegistrations(loadedRegs);
        
        // Dynamically increment the 'filled' status for loaded registrations
        setTournaments(prevTournaments => {
          return prevTournaments.map(t => {
            const extraFilled = loadedRegs.filter((r: TournamentRegistration) => r.tournamentId === t.id).length;
            const newFilled = Math.min(t.slots, t.filled + extraFilled);
            const newStatus = newFilled === t.slots ? 'full' : t.status;
            return {
              ...t,
              filled: newFilled,
              status: newStatus as 'open' | 'soon' | 'full' | 'done'
            };
          });
        });
      } catch (err) {
        console.error("Error parsing tz_registrations from localStorage:", err);
      }
    }
  }, []);

  const addRegistration = (reg: TournamentRegistration) => {
    setRegistrations(prev => {
      const updated = [...prev, reg];
      localStorage.setItem('tz_registrations', JSON.stringify(updated));
      return updated;
    });

    // Update the tournament's slots filled in the state reactively
    setTournaments(prev => prev.map(t => {
      if (t.id === reg.tournamentId) {
        const newFilled = Math.min(t.slots, t.filled + 1);
        const newStatus = newFilled === t.slots ? 'full' as const : t.status;
        return {
          ...t,
          filled: newFilled,
          status: newStatus
        };
      }
      return t;
    }));
  };

  const getRegistrationsByTournament = (tournamentId: string) => {
    return registrations.filter(r => r.tournamentId === tournamentId);
  };

  return (
    <TournamentContext.Provider
      value={{
        tournaments,
        registrations,
        addRegistration,
        getRegistrationsByTournament
      }}
    >
      {children}
    </TournamentContext.Provider>
  );
}

export function useTournaments() {
  const context = useContext(TournamentContext);
  if (!context) {
    throw new Error('useTournaments must be used within a TournamentProvider');
  }
  return context;
}
