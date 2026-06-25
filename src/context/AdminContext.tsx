import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { saveTurfSettings } from '../hooks/useTurfSettings';

export interface AdminSettings {
  turfName: string;
  turfAddress: string;
  phone: string;
  email: string;
  whatsapp: string;
  operatingHoursFrom: string;
  operatingHoursTo: string;
  welcomeToast: boolean;
  lowSlotsWarning: boolean;
}

export interface AdminPricing {
  football: number;
  cricket: number;
  fullDay: number;
  peakHourSurcharge: number;
  peakHours: { start: string; end: string };
  weekendSurcharge: number;
}

interface AdminContextProps {
  isAuthenticated: boolean;
  login: (pin: string) => boolean;
  logout: () => void;
  settings: AdminSettings;
  pricing: AdminPricing;
  adminTournaments: any[];
  updatePricing: (newPricing: AdminPricing) => void;
  updateSettings: (newSettings: AdminSettings) => void;
  updateTournaments: (newTournaments: any[]) => void;
  verifyPin: (pin: string) => boolean;
  updatePin: (newPin: string) => void;
}

const AdminContext = createContext<AdminContextProps | undefined>(undefined);

const DEFAULT_SETTINGS: AdminSettings = {
  turfName: "TurfZone Arena",
  turfAddress: "Jawaharlal Nehru Stadium, Chennai",
  phone: "9876543210",
  email: "info@turfzone.com",
  whatsapp: "919876543210",
  operatingHoursFrom: "06:00",
  operatingHoursTo: "22:00",
  welcomeToast: true,
  lowSlotsWarning: true,
};

const DEFAULT_PRICING: AdminPricing = {
  football: 600,
  cricket: 700,
  fullDay: 4500,
  peakHourSurcharge: 0,
  peakHours: { start: "18:00", end: "21:00" },
  weekendSurcharge: 0,
};

// Seed 8-item tournaments from the client page (we will use this list if the localStorage is empty)
const DEFAULT_TOURNAMENTS = [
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
  },
  {
    id: "TZ-FT001",
    title: "Chennai Premier Football League 2026",
    sport: "football",
    org: "TurfZone Arena · Season 3",
    date: "Jun 15 – Jul 10, 2026",
    format: "16 Teams · 7-a-side",
    venue: "TurfZone Arena, Ambattur",
    fee: "₹2,500 per team",
    prize: "🥇 Winner ₹25,000 · 🥈 Runner-up ₹12,000 · 🥉 3rd Place ₹6,000",
    slots: 16,
    filled: 11,
    status: "open",
    description: "The grandest football league in Chennai. High stakes, live matches, professional commentators, and massive trophy rewards."
  }
];

export function AdminProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [settings, setSettings] = useState<AdminSettings>(DEFAULT_SETTINGS);
  const [pricing, setPricing] = useState<AdminPricing>(DEFAULT_PRICING);
  const [adminTournaments, setAdminTournaments] = useState<any[]>([]);

  useEffect(() => {
    // 1. Check authentication state
    const authState = localStorage.getItem("tz_admin_auth");
    setIsAuthenticated(authState === "true");

    // 2. Load settings
    const storedSettings = localStorage.getItem("tz_admin_settings");
    if (storedSettings) {
      try {
        setSettings(JSON.parse(storedSettings));
      } catch (e) {
        console.error("Error loading admin settings", e);
      }
    } else {
      localStorage.setItem("tz_admin_settings", JSON.stringify(DEFAULT_SETTINGS));
    }

    // 3. Load pricing
    const storedPricing = localStorage.getItem("tz_admin_pricing");
    if (storedPricing) {
      try {
        setPricing(JSON.parse(storedPricing));
      } catch (e) {
        console.error("Error loading admin pricing", e);
      }
    } else {
      localStorage.setItem("tz_admin_pricing", JSON.stringify(DEFAULT_PRICING));
    }

    // 4. Load/Seed tournaments
    const storedTournaments = localStorage.getItem("tz_admin_tournaments");
    if (storedTournaments) {
      try {
        setAdminTournaments(JSON.parse(storedTournaments));
      } catch (e) {
        console.error("Error loading admin tournaments", e);
      }
    } else {
      localStorage.setItem("tz_admin_tournaments", JSON.stringify(DEFAULT_TOURNAMENTS));
      setAdminTournaments(DEFAULT_TOURNAMENTS);
    }
  }, []);

  const login = (pin: string): boolean => {
    const currentPin = localStorage.getItem("tz_admin_pin") || "TZ2026";
    if (pin === currentPin) {
      localStorage.setItem("tz_admin_auth", "true");
      setIsAuthenticated(true);
      return true;
    }
    return false;
  };

  const logout = () => {
    localStorage.setItem("tz_admin_auth", "false");
    setIsAuthenticated(false);
  };

  const verifyPin = (pin: string): boolean => {
    const currentPin = localStorage.getItem("tz_admin_pin") || "TZ2026";
    return pin === currentPin;
  };

  const updatePin = (newPin: string) => {
    localStorage.setItem("tz_admin_pin", newPin);
  };

  const updatePricing = (newPricing: AdminPricing) => {
    setPricing(newPricing);
    localStorage.setItem("tz_admin_pricing", JSON.stringify(newPricing));
  };

  const updateSettings = (newSettings: AdminSettings) => {
    setSettings(newSettings);
    saveTurfSettings(newSettings);
    // Trigger training when operating hours are updated
    fetch("/api/train", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        operatingHoursFrom: newSettings.operatingHoursFrom,
        operatingHoursTo: newSettings.operatingHoursTo,
      }),
    })
      .then((res) => res.json())
      .then((data) => console.log("[TRAIN] Triggered:", data))
      .catch((err) => console.error("[TRAIN] Error:", err));
  };

  const updateTournaments = (newTournaments: any[]) => {
    setAdminTournaments(newTournaments);
    localStorage.setItem("tz_admin_tournaments", JSON.stringify(newTournaments));
  };

  return (
    <AdminContext.Provider
      value={{
        isAuthenticated,
        login,
        logout,
        settings,
        pricing,
        adminTournaments,
        updatePricing,
        updateSettings,
        updateTournaments,
        verifyPin,
        updatePin,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
}
