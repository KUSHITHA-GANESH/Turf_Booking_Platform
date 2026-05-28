import React, { useState } from 'react';
import { motion } from 'motion/react';
import { MapPin, Phone, Mail, Clock, Send, MessageSquare, ShieldCheck, ExternalLink } from 'lucide-react';
import { useBookings } from '../context/BookingContext';

export default function Contact() {
  const { showToast } = useBookings();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: { [key: string]: string } = {};

    if (!name.trim()) newErrors.name = "Your Name is required.";
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) newErrors.email = "Please input a valid email.";

    if (!message.trim()) newErrors.message = "Message cannot be empty.";

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      showToast("Please fill in all contact form fields correctly.", "error");
      return;
    }

    // Submit mock success
    showToast("Message sent! We'll reply shortly.", "success");
    setName('');
    setEmail('');
    setMessage('');
  };

  const mapIframeUrl = "https://maps.google.com/maps?q=Jawaharlal+Nehru+Stadium+Chennai&output=embed";

  return (
    <div id="contact-stage" className="font-sans text-slate-800 dark:text-[#E8F5E9] min-h-screen pt-28 pb-20 px-4 bg-slate-50 dark:bg-gradient-to-b dark:from-[#0A0F0D] dark:via-[#111916] dark:to-[#0A0F0D] transition-colors duration-300">
      <div className="max-w-6xl mx-auto">
        
        {/* Page Head */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-mono text-primary uppercase tracking-widest font-bold">Get In Touch</span>
          <h1 className="text-4xl sm:text-5xl font-display font-medium uppercase tracking-wide mt-1 text-slate-800 dark:text-white">
            Contact TurfZone
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 font-sans mt-2">
            Have a question about tournament bookings, block reservations, or equipment rentals? Drop us a prompt line.
          </p>
          <div className="w-16 h-1 bg-primary mx-auto mt-4 rounded-full" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          
          {/* COLUMN 1: Contact Form Panel */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="glass-panel p-8 rounded-3xl space-y-6"
          >
            <div className="text-left">
              <h2 className="text-2xl font-display uppercase tracking-wide text-slate-800 dark:text-white mb-2">Send Us A Message</h2>
              <p className="text-xs text-slate-400 font-sans leading-relaxed">
                Complete and submit this form, and our on-site manager will get back to your email within 4-6 hours.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              
              {/* Full Name */}
              <div className="text-left">
                <label htmlFor="contact-name" className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                  Your Full Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  placeholder="Arjun Kumar"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-white dark:bg-[#0A0F0D] border border-slate-200 dark:border-primary/10 hover:border-primary/20 focus:border-primary outline-none text-slate-800 dark:text-slate-200 text-sm px-4 py-3 rounded-xl transition-all font-sans"
                />
                {errors.name && (
                  <span className="text-rose-400 text-xs mt-1 block font-sans font-medium">
                    ⚠ {errors.name}
                  </span>
                )}
              </div>

              {/* Email */}
              <div className="text-left">
                <label htmlFor="contact-email" className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  placeholder="arjun@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white dark:bg-[#0A0F0D] border border-slate-200 dark:border-primary/10 hover:border-primary/20 focus:border-primary outline-none text-slate-800 dark:text-slate-200 text-sm px-4 py-3 rounded-xl transition-all font-sans"
                />
                {errors.email && (
                  <span className="text-rose-400 text-xs mt-1 block font-sans font-medium">
                    ⚠ {errors.email}
                  </span>
                )}
              </div>

              {/* Message */}
              <div className="text-left">
                <label htmlFor="contact-msg" className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                  Your Message or Query
                </label>
                <textarea
                  id="contact-msg"
                  rows={4}
                  placeholder="Enter detailed inquiries here (e.g. Booking of corporate ground tournaments, gear hires)..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full bg-white dark:bg-[#0A0F0D] border border-slate-200 dark:border-primary/10 hover:border-primary/20 focus:border-primary outline-none text-slate-800 dark:text-slate-200 text-sm p-4 rounded-xl transition-all font-sans resize-none"
                />
                {errors.message && (
                  <span className="text-rose-400 text-xs mt-1 block font-sans font-medium">
                    ⚠ {errors.message}
                  </span>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 py-4 bg-primary text-black font-semibold rounded-xl uppercase tracking-wider text-xs transition-all active:scale-95 cursor-pointer shadow-lg hover:bg-emerald-400 outline-none hover:shadow-[0_4px_15px_rgba(0,200,83,0.3)]"
              >
                <Send className="w-4 h-4" /> Send Message
              </button>

            </form>
          </motion.div>

          {/* COLUMN 2: Arena stats, addresses, and frame maps */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-8"
          >
            {/* Address specifics */}
            <div className="glass-panel p-8 rounded-3xl space-y-6 text-left">
              <h3 className="text-xl font-display uppercase tracking-wide text-slate-800 dark:text-white border-b border-primary/10 pb-2">
                Arena Contacts & Hours
              </h3>

              <div className="space-y-4 text-xs font-mono text-slate-300">
                <div className="flex gap-4 items-start">
                  <MapPin className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="text-[11px] text-slate-500 uppercase tracking-wider">Ground Address</h4>
                    <span className="text-sm font-sans font-medium text-slate-700 dark:text-white leading-relaxed block mt-0.5">
                      Jawaharlal Nehru Stadium Complex, Sydenhams Road, Periamet, Chennai, IN 600003
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex gap-4 items-start">
                    <Phone className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="text-[11px] text-slate-500 uppercase tracking-wider">Inquiries Helpline</h4>
                      <span className="text-sm text-slate-700 dark:text-white block mt-0.5">+91 98765 43210</span>
                    </div>
                  </div>

                  <div className="flex gap-4 items-start">
                    <Mail className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="text-[11px] text-slate-500 uppercase tracking-wider">Corporate Support Email</h4>
                      <span className="text-sm text-slate-700 dark:text-white block mt-0.5">bookings@turfzone.com</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-4 items-start">
                  <Clock className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="text-[11px] text-slate-500 uppercase tracking-wider">Gate Booking Hours</h4>
                    <span className="text-sm font-sans font-medium text-slate-700 dark:text-white block mt-0.5">
                      Open daily from 06:00 AM to 11:00 PM <span className="text-[#6B7C72]">(Weekends until Midnight)</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Instant WhatsApp support bubble link */}
              <div className="pt-2 border-t border-primary/5">
                <a
                  href="https://wa.me/919876543210?text=Hi!%20I%20want%20to%20chat%20with%20TurfZone%20Chennai%20Arena%20admins."
                  target="_blank"
                  rel="noopener noreferrer"
                  referrerPolicy="no-referrer"
                  className="flex items-center justify-center gap-2 w-full py-4.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer select-none"
                >
                  <MessageSquare className="w-4 h-4" /> Chat With Us On WhatsApp
                </a>
              </div>
            </div>

            {/* Embedded maps iframe */}
            <div className="glass-panel p-2 rounded-2xl overflow-hidden shadow-2xl relative border border-primary/10">
              <iframe
                title="TurfZone Chennai Grounds Location Map"
                src={mapIframeUrl}
                width="100%"
                height="320"
                style={{ border: 0, borderRadius: '0.75rem' }}
                allowFullScreen
                loading="lazy"
              />
              <div className="absolute bottom-5 right-5">
                <a
                  href="https://maps.google.com/?q=Jawaharlal+Nehru+Stadium+Chennai"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 bg-[#111916]/90 border border-primary/20 text-[#E8F5E9] text-xs font-mono font-medium px-3 py-1.5 rounded-lg backdrop-blur-sm shadow hover:border-primary transition-colors"
                >
                  Open in GMaps <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

          </motion.div>

        </div>

      </div>
    </div>
  );
}
