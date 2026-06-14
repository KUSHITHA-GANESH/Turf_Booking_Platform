export interface Booking {
  bookingId: string;
  name: string;
  phone: string;
  email: string;
  sport: string; // "Football" | "Cricket"
  date: string; // "YYYY-MM-DD"
  timeSlot: string; // "06:00 AM - 07:00 AM", etc.
  turfName: string;
  status: 'Confirmed' | 'Cancelled' | 'Blocked';
  createdAt: string;
  notes?: string;
}

export interface Testimonial {
  name: string;
  sport: string;
  review: string;
  rating: number;
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface PricingCard {
  title: string;
  sport: string;
  price: string;
  duration: string;
  features: string[];
  popular?: boolean;
}
