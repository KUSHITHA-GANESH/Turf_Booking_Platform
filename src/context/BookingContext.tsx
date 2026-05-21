import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Booking } from '../types';

interface BookingContextProps {
  bookings: Booking[];
  addBooking: (bookingData: {
    name: string;
    phone: string;
    email: string;
    sport: string;
    date: string;
    timeSlot: string;
    notes?: string;
  }) => Booking;
  addBookings: (bookingsData: {
    name: string;
    phone: string;
    email: string;
    sport: string;
    date: string;
    timeSlot: string;
    notes?: string;
  }[]) => Booking[];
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

  // Initialize and load bookings from localStorage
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

    // 2. Initializing Bookings
    const initialized = localStorage.getItem('turfzone_initialized');
    let loadedBookings: Booking[] = [];

    const rawBookings = localStorage.getItem('turfzone_bookings');
    if (rawBookings) {
      loadedBookings = JSON.parse(rawBookings);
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

  const addBooking = (bookingData: {
    name: string;
    phone: string;
    email: string;
    sport: string;
    date: string;
    timeSlot: string;
    notes?: string;
  }) => {
    // Generate a random 6-character uppercase ID like TZ-A4F2
    const randomHex = Math.random().toString(36).substring(2, 8).toUpperCase();
    const newBooking: Booking = {
      bookingId: `TZ-${randomHex}`,
      ...bookingData,
      turfName: "TurfZone Arena",
      status: 'Confirmed',
      createdAt: new Date().toISOString(),
    };

    setBookings(prev => {
      const updated = [newBooking, ...prev];
      localStorage.setItem('turfzone_bookings', JSON.stringify(updated));
      return updated;
    });

    showToast(`Successfully booked slot for ${bookingData.sport}!`, 'success');
    return newBooking;
  };

  const addBookings = (bookingsData: {
    name: string;
    phone: string;
    email: string;
    sport: string;
    date: string;
    timeSlot: string;
    notes?: string;
  }[]) => {
    const newBookings: Booking[] = bookingsData.map(data => {
      const randomHex = Math.random().toString(36).substring(2, 8).toUpperCase();
      return {
        bookingId: `TZ-${randomHex}`,
        ...data,
        turfName: "TurfZone Arena",
        status: 'Confirmed',
        createdAt: new Date().toISOString(),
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
      b => b.date === date && b.timeSlot === timeSlot && b.status === 'Confirmed'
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
