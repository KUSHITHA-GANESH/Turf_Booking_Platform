import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { BookingProvider } from './context/BookingContext';
import { TournamentProvider } from './context/TournamentContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import WhatsAppButton from './components/WhatsAppButton';
import ScrollToTop from './components/ScrollToTop';
import ScrollToTopOnNavigation from './components/ScrollToTopOnNavigation';
import Loader from './components/Loader';
import Toast from './components/Toast';

// Pages
import Home from './pages/Home';
import Book from './pages/Book';
import Confirmation from './pages/Confirmation';
import MyBookings from './pages/MyBookings';
import Contact from './pages/Contact';
import Tournaments from './pages/Tournaments';
import NotFound from './pages/NotFound';

export default function App() {
  const [initialLoading, setInitialLoading] = useState(true);

  // Trigger 1.5 seconds initial mock loading screen
  useEffect(() => {
    const timer = setTimeout(() => {
      setInitialLoading(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  if (initialLoading) {
    return <Loader />;
  }

  return (
    <BookingProvider>
      <TournamentProvider>
        <Router>
          <ScrollToTopOnNavigation />
          <div className="flex flex-col min-h-screen bg-[#f8fafc] text-slate-800 dark:bg-[#0A0F0D] dark:text-[#E8F5E9] font-sans antialiased text-left transition-colors duration-300">
            
            {/* Main Top Header Navigation */}
            <Navbar />

            {/* Interactive Status Alerts Container */}
            <Toast />

            {/* Core Route Display Port */}
            <main className="flex-grow">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/book" element={<Book />} />
                <Route path="/tournaments" element={<Tournaments />} />
                <Route path="/confirmation" element={<Confirmation />} />
                <Route path="/bookings" element={<MyBookings />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>

            {/* Bottom Footer Details */}
            <Footer />

            {/* Secondary Action Floaters */}
            <WhatsAppButton />
            <ScrollToTop />

          </div>
        </Router>
      </TournamentProvider>
    </BookingProvider>
  );
}
