import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Shield, Twitter, Facebook, Instagram, Share2 } from 'lucide-react';
import { useTurfSettings } from '../hooks/useTurfSettings';

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const settings = useTurfSettings();

  return (
    <footer id="main-footer" className="bg-slate-100 dark:bg-[#050807] border-t border-slate-200 dark:border-primary/15 pt-16 pb-8 font-sans transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          
          {/* Box 1: Brand & Desc */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2 group focus:outline-none">
              <div className="p-1 px-2 border border-primary/20 rounded-md bg-primary/10">
                <span className="text-primary font-display text-xl font-bold">TZ</span>
              </div>
              <span className="font-display text-2xl tracking-wider text-slate-800 dark:text-white">
                TURF<span className="text-primary">ZONE</span>
              </span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed">
              Experience turf sports at their absolute best. Book premium football and cricket turfs instantly online with zero booking fees and real-time slots.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a href="#" className="p-2 border border-primary/10 rounded-full hover:border-primary text-slate-400 hover:text-primary transition-colors cursor-pointer" aria-label="Facebook">
                <Facebook className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 border border-primary/10 rounded-full hover:border-primary text-slate-400 hover:text-primary transition-colors cursor-pointer" aria-label="Instagram">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 border border-primary/10 rounded-full hover:border-primary text-slate-400 hover:text-primary transition-colors cursor-pointer" aria-label="Twitter">
                <Twitter className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Box 2: Quick Links */}
          <div>
            <h4 className="font-display text-lg text-slate-800 dark:text-white uppercase tracking-wider mb-6 pb-2 border-b border-slate-200 dark:border-primary/10">
              Quick Navigation
            </h4>
            <ul className="space-y-3 text-sm">
              <li>
                <Link to="/" onClick={() => window.scrollTo(0,0)} className="text-slate-400 hover:text-primary transition-colors">Homepage</Link>
              </li>
              <li>
                <Link to="/book" onClick={() => window.scrollTo(0,0)} className="text-slate-400 hover:text-primary transition-colors">Book a Turf Slot</Link>
              </li>
              <li>
                <Link to="/bookings" onClick={() => window.scrollTo(0,0)} className="text-slate-400 hover:text-primary transition-colors">My Booking History</Link>
              </li>
              <li>
                <Link to="/contact" onClick={() => window.scrollTo(0,0)} className="text-slate-400 hover:text-primary transition-colors">Get In Touch</Link>
              </li>
            </ul>
          </div>

          {/* Box 3: Hours of Operation */}
          <div>
            <h4 className="font-display text-lg text-slate-800 dark:text-white uppercase tracking-wider mb-6 pb-2 border-b border-slate-200 dark:border-primary/10">
              Booking Hours
            </h4>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex justify-between">
                <span>Timings:</span>
                <span className="text-primary font-mono font-medium">{settings.openFrom} - {settings.openTo}</span>
              </li>
              <li className="flex justify-between">
                <span>Weekends:</span>
                <span className="text-primary font-mono font-medium">Open Daily</span>
              </li>
              <li className="flex justify-between">
                <span>Holiday Slots:</span>
                <span className="text-primary font-mono font-medium">Open 24/7 Booking</span>
              </li>
              <li className="pt-2 text-xs text-primary flex items-center gap-1.5 font-mono">
                <Shield className="w-4 h-4" /> Safe Ground Infrastructure
              </li>
            </ul>
          </div>

          {/* Box 4: Address Details */}
          <div>
            <h4 className="font-display text-lg text-slate-800 dark:text-white uppercase tracking-wider mb-6 pb-2 border-b border-slate-200 dark:border-primary/10">
              Our Headquarters
            </h4>
            <ul className="space-y-4 text-sm text-slate-400">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                <span>{settings.address}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-primary flex-shrink-0" />
                <span className="font-mono">{settings.phone}</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-primary flex-shrink-0" />
                <span className="font-mono">{settings.email}</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Divider & Copyright */}
        <div className="border-t border-primary/10 pt-8 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {currentYear} {settings.turfName} Pvt. Ltd. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-primary transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-primary transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-primary transition-colors">Sitemap</a>
          </div>
          <p className="font-mono">Made in Chennai, IN</p>
        </div>
      </div>
    </footer>
  );
}
