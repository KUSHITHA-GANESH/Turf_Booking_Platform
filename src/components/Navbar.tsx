import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Sun, Moon, Menu, X, CalendarCheck, HelpCircle, PhoneCall, ListFilter } from 'lucide-react';
import { useTurfSettings } from '../hooks/useTurfSettings';
import { useBookings } from '../context/BookingContext';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { darkMode, toggleDarkMode } = useBookings();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const settings = useTurfSettings();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const links = [
    { title: 'Home', path: '/home' },
    { title: 'Book Now', path: '/book' },
    { title: 'Tournaments', path: '/tournaments' },
    { title: 'My Bookings', path: '/bookings' },
    { title: 'Contact Us', path: '/contact' }
  ];

  const handleLinkClick = () => {
    setIsOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <nav
      id="main-nav"
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 font-sans ${
        scrolled
          ? 'bg-white/85 dark:bg-[#0A0F0D]/85 backdrop-blur-md py-4 shadow-lg border-b border-slate-250 dark:border-primary/10'
          : 'bg-transparent py-6 border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          
          {/* Logo */}
          <Link
            to="/"
            onClick={handleLinkClick}
            className="flex items-center gap-2 group focus:outline-none"
          >
            <div className="p-1 px-2 border border-primary/30 rounded-lg group-hover:border-primary transition-colors bg-primary/10">
              <span className="text-primary font-display text-2xl font-bold tracking-wider">TZ</span>
            </div>
            <span className="font-display text-2xl sm:text-3xl tracking-wider text-slate-800 dark:text-[#E8F5E9]">
              TURF<span className="text-primary">ZONE</span>
            </span>
          </Link>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-8">
            {links.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className={`text-sm font-medium tracking-wide transition-all duration-200 relative py-1 focus:outline-none ${
                    isActive
                      ? 'text-primary font-bold'
                      : 'text-slate-600 hover:text-primary dark:text-slate-300 dark:hover:text-primary'
                  }`}
                >
                  {link.title}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 w-full h-0.5 bg-primary rounded-full" />
                  )}
                </Link>
              );
            })}
            {user && (
              <button
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="text-sm font-medium text-red-600 hover:text-red-800 focus:outline-none"
              >
                Logout
              </button>
            )}
          </div>

          {/* Action Tools: Theme + Burger */}
          <div className="flex items-center gap-4">
            
            {/* Theme Toggle Button */}
            <button
              onClick={toggleDarkMode}
              aria-label="Toggle Theme Mode"
              className="p-2 rounded-full border border-primary/20 hover:border-primary bg-primary/5 hover:bg-primary/10 transition-all text-primary focus:outline-none cursor-pointer"
            >
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {/* Mobile Burger Menu Button */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="md:hidden p-2 rounded-lg border border-primary/25 bg-primary/5 hover:bg-primary/15 transition-all focus:outline-none cursor-pointer"
            >
              {isOpen ? <X className="w-5 h-5 text-primary" /> : <Menu className="w-5 h-5 text-primary" />}
            </button>

          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      <div
        className={`fixed md:hidden inset-y-0 right-0 w-64 bg-white dark:bg-[#111916] shadow-2xl border-l border-slate-200 dark:border-primary/15 transform transition-transform duration-300 ease-in-out z-50 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="p-6 flex flex-col justify-between h-full">
          <div>
            <div className="flex items-center justify-between mb-8">
              <span className="font-display text-2xl tracking-wide text-slate-800 dark:text-white">
                TURF<span className="text-primary">ZONE</span>
              </span>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-md border border-primary/20 text-primary hover:bg-primary/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col gap-5">
              {links.map((link) => {
                const isActive = location.pathname === link.path;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={handleLinkClick}
                    className={`text-lg font-medium py-2 px-3 border-l-2 rounded-r-md transition-all ${
                      isActive
                        ? 'border-primary bg-primary/10 text-primary font-bold'
                        : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-primary dark:hover:text-white hover:border-primary/40'
                    }`}
                  >
                    {link.title}
                  </Link>
                );
              })}
              {user && (
                <button
                  onClick={() => {
                    logout();
                    navigate('/');
                  }}
                  className="text-lg font-medium text-red-600 hover:text-red-800 py-2 px-3"
                >
                  Logout
                </button>
              )}
            </div>
          </div>

          {/* Mobile Footer Drawer Information */}
          <div className="border-t border-primary/10 pt-6">
            <p className="text-xs text-slate-500 font-mono">
              ★ Premium Turf Bookings
            </p>
            <p className="text-xs text-slate-500 font-mono mt-1">
              {settings.turfName}
            </p>
          </div>
        </div>
      </div>

      {/* Overlay backdrop when Mobile Drawer is open */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 md:hidden bg-black/60 z-45"
        />
      )}
    </nav>
  );
}
