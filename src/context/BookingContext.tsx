import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface Booking {
  bookingId: string;
  name: string;
  phone: string;
  email: string;
  sport: string; // "Football" | "Cricket"
  date: string; // "YYYY-MM-DD"
  timeSlot: string; // "06:00 AM - 07:00 AM", etc. (preserved for backwards-compatibility)
  turfName: string;
  status: 'Confirmed' | 'Cancelled' | 'Blocked';
  createdAt: string;
  notes?: string;

  // Multi-slot fields
  slots?: string[];
  segments?: { from: string; to: string }[];
  displayRange?: string;
  isSplit?: boolean;
  totalHours?: number;
  totalPrice?: number;
}

interface BookingContextProps {
  bookings: Booking[];
  addBooking: (bookingData: any) => Booking;
  addBookings: (bookingsData: any[]) => Booking[];
  cancelBooking: (bookingId: string) => void;
  isSlotBooked: (date: string, timeSlot: string) => boolean;
  darkMode: boolean;
  toggleDarkMode: () => void;
  toast: { message: string; type: 'success' | 'info' | 'error' } | null;
  showToast: (message: string, type?: 'success' | 'info' | 'error') => void;
  clearToast: () => void;
}

const BookingContext = createContext<BookingContextProps | undefined>(undefined);

export function BookingProvider({ children }: { children: ReactNode }) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [darkMode, setDarkMode] = useState<boolean>(true);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  // Initialize and load bookings from localStorage & run migrations
  useEffect(() => {
    // 1. Handle dark mode preference
    const savedTheme = localStorage.getItem('turfzone_theme');
    if (savedTheme === 'light') {
      setDarkMode(false);
      document.documentElement.classList.remove('dark');
    } else {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
    }

    // 2. Initializing Bookings & Migrations
    const initialized = localStorage.getItem('turfzone_initialized');
    let loadedBookings: Booking[] = [];

    const rawBookings = localStorage.getItem('turfzone_bookings');
    if (rawBookings) {
      try {
        const parsed = JSON.parse(rawBookings);
        loadedBookings = parsed.map((b: any) => {
          if (b.slots && b.slots.length > 0) return b; // already new schema, skip
          
          const parts = b.timeSlot ? b.timeSlot.split(/[-–]/).map((s: string) => s.trim()) : ["Unknown", "Unknown"];
          return {
            ...b,
            slots: b.timeSlot ? [b.timeSlot] : [],
            segments: b.timeSlot
              ? [{ from: parts[0], to: parts[1] || parts[0] }]
              : [],
            displayRange: b.timeSlot || "Unknown",
            isSplit: false,
            totalHours: 1,
            totalPrice: b.totalPrice || (b.sport === 'Cricket' ? 700 : 600)
          };
        });
        localStorage.setItem('turfzone_bookings', JSON.stringify(loadedBookings));
      } catch (err) {
        console.error("Error migrating legacy bookings:", err);
      }
    }

    if (!initialized || loadedBookings.length === 0) {
      // Dynamic dates in May 2026 corresponding to current mock requirements
      const formatOffsetDate = (daysOffset: number): string => {
        const d = new Date();
        d.setDate(d.getDate() + daysOffset);
        return d.toISOString().split('T')[0];
      };

      const demoBookings: Booking[] = [
        {
          bookingId: "TZ-DEM1",
          name: "Rahul Sharma",
          phone: "9876543210",
          email: "rahul@email.com",
          sport: "Football",
          date: formatOffsetDate(1), // Tomorrow
          timeSlot: "06:00 PM - 07:00 PM",
          slots: ["06:00 PM - 07:00 PM"],
          segments: [{ from: "06:00 PM", to: "07:00 PM" }],
          displayRange: "06:00 PM - 07:00 PM",
          isSplit: false,
          totalHours: 1,
          totalPrice: 600,
          turfName: "TurfZone Arena",
          status: "Confirmed",
          createdAt: new Date().toISOString(),
          notes: "Need bibs for 10 players"
        },
        {
          bookingId: "TZ-DEM2",
          name: "Priya Nair",
          phone: "9876543211",
          email: "priya@email.com",
          sport: "Cricket",
          date: formatOffsetDate(2), // In 2 days
          timeSlot: "07:00 AM - 08:00 AM",
          slots: ["07:00 AM - 08:00 AM"],
          segments: [{ from: "07:00 AM", to: "08:00 AM" }],
          displayRange: "07:00 AM - 08:00 AM",
          isSplit: false,
          totalHours: 1,
          totalPrice: 700,
          turfName: "TurfZone Arena",
          status: "Confirmed",
          createdAt: new Date().toISOString(),
          notes: "Please keep bats ready"
        },
        {
          bookingId: "TZ-DEM3",
          name: "Karthik M",
          phone: "9876543212",
          email: "karthik@email.com",
          sport: "Football",
          date: formatOffsetDate(3), // In 3 days
          timeSlot: "05:00 PM - 06:00 PM",
          slots: ["05:00 PM - 06:00 PM"],
          segments: [{ from: "05:00 PM", to: "06:00 PM" }],
          displayRange: "05:00 PM - 06:00 PM",
          isSplit: false,
          totalHours: 1,
          totalPrice: 600,
          turfName: "TurfZone Arena",
          status: "Confirmed",
          createdAt: new Date().toISOString(),
          notes: ""
        }
      ];

      localStorage.setItem('turfzone_bookings', JSON.stringify(demoBookings));
      localStorage.setItem('turfzone_initialized', 'true');
      setBookings(demoBookings);
    } else {
      setBookings(loadedBookings);
    }
  }, []);

  // Update localStorage when bookings change
  const saveBookings = (newBookings: Booking[]) => {
    setBookings(newBookings);
    localStorage.setItem('turfzone_bookings', JSON.stringify(newBookings));
  };

  const addBooking = (bookingData: any) => {
    // Generate a random 6-character uppercase ID like TZ-A4F2
    const randomHex = Math.random().toString(36).substring(2, 8).toUpperCase();
    const newBooking: Booking = {
      bookingId: bookingData.bookingId || `TZ-${randomHex}`,
      turfName: "TurfZone Arena",
      status: bookingData.status || 'Confirmed',
      createdAt: new Date().toISOString(),
      ...bookingData,
    };

    setBookings(prev => {
      const updated = [newBooking, ...prev];
      localStorage.setItem('turfzone_bookings', JSON.stringify(updated));
      return updated;
    });

    if (newBooking.status === 'Blocked') {
      showToast(`Successfully blocked selected slots!`, 'success');
    } else {
      showToast(`Successfully booked slot for ${bookingData.sport}!`, 'success');
    }
    return newBooking;
  };

  const addBookings = (bookingsData: any[]) => {
    const newBookings: Booking[] = bookingsData.map(data => {
      const randomHex = Math.random().toString(36).substring(2, 8).toUpperCase();
      return {
        bookingId: `TZ-${randomHex}`,
        turfName: "TurfZone Arena",
        status: 'Confirmed',
        createdAt: new Date().toISOString(),
        ...data,
      };
    });

    setBookings(prev => {
      const updated = [...newBookings, ...prev];
      localStorage.setItem('turfzone_bookings', JSON.stringify(updated));
      return updated;
    });

    showToast(`Successfully booked ${newBookings.length} slots for ${bookingsData[0]?.sport || ''}!`, 'success');
    return newBookings;
  };

  const cancelBooking = (bookingId: string) => {
    const updated = bookings.map(b => {
      if (b.bookingId === bookingId) {
        return { ...b, status: 'Cancelled' as const };
      }
      return b;
    });
    saveBookings(updated);
    showToast(`Booking ${bookingId} has been cancelled.`, 'info');
  };

  const isSlotBooked = (date: string, timeSlot: string): boolean => {
    return bookings.some(
      b => b.date === date && (b.status === 'Confirmed' || b.status === 'Blocked') && (
        b.slots ? b.slots.includes(timeSlot) : b.timeSlot === timeSlot
      )
    );
  };

  const toggleDarkMode = () => {
    const newValue = !darkMode;
    setDarkMode(newValue);
    if (newValue) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('turfzone_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('turfzone_theme', 'light');
    }
  };

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message, type });
  };

  const clearToast = () => {
    setToast(null);
  };

  // Auto-dismiss toast
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  return (
    <BookingContext.Provider
      value={{
        bookings,
        addBooking,
        addBookings,
        cancelBooking,
        isSlotBooked,
        darkMode,
        toggleDarkMode,
        toast,
        showToast,
        clearToast,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
}

export function useBookings() {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error('useBookings must be used within a BookingProvider');
  }
  return context;
}
