import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { BookingProvider } from './context/BookingContext';
import { TournamentProvider } from './context/TournamentContext';
import { AdminProvider } from './context/AdminContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Login from './pages/Login';
import ScrollToTop from './components/ScrollToTop';
import ScrollToTopOnNavigation from './components/ScrollToTopOnNavigation';
import Loader from './components/Loader';
import Toast from './components/Toast';
import TurfBot from './components/chatbot/TurfBot';
// import AdminBot removed (no admin chatbot needed)
import AdminRoute from './components/auth/AdminRoute';
import { AuthProvider } from './context/AuthContext';

import Home from './pages/Home';
import Book from './pages/Book';
import Confirmation from './pages/Confirmation';
import MyBookings from './pages/MyBookings';
import Contact from './pages/Contact';
import Tournaments from './pages/Tournaments';
import NotFound from './pages/NotFound';

function ChatbotRouter() {
  // Admin pages should not show a chatbot
  return <TurfBot />;
}
// Page imports moved to top

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import { Navigate } from 'react-router-dom';

function AppContent() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  const isAuthRoute = location.pathname === '/' || location.pathname === '/login';

  return (
    <div className="flex flex-col min-h-screen bg-[#f8fafc] text-slate-800 dark:bg-[#0A0F0D] dark:text-[#E8F5E9] font-sans antialiased text-left transition-colors duration-300">
      {/* Main Top Header Navigation */}
      {(!isAdminRoute && !isAuthRoute) && <Navbar />}

      {/* Interactive Status Alerts Container */}
      <Toast />

      {/* Core Route Display Port */}
      <main className="flex-grow">
        <Routes>
            <Route path="/" element={<Login />} />
            <Route path="/login" element={<Login />} />
            <Route path="/home" element={<Home />} />
            <Route path="/book" element={<Book />} />
            <Route path="/tournaments" element={<Tournaments />} />
            <Route path="/confirmation" element={<Confirmation />} />
            <Route path="/bookings" element={<MyBookings />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/admin" element={<Navigate to="/" replace />} />
            <Route path="/admin/dashboard" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
            <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      {/* Bottom Footer Details */}
      {(!isAdminRoute && !isAuthRoute) && <Footer />}

      {/* Secondary Action Floaters */}
      {(!isAdminRoute && !isAuthRoute) && <ScrollToTop />}
      <ChatbotRouter />
    </div>
  );
}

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
    <AuthProvider>
      <BookingProvider>
        <TournamentProvider>
          <AdminProvider>
            <Router>
              <ScrollToTopOnNavigation />
              <AppContent />
            </Router>
          </AdminProvider>
        </TournamentProvider>
      </BookingProvider>
    </AuthProvider>
  );
}
