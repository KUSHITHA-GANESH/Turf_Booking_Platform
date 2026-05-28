import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Calendar, CheckCircle2, ShieldAlert, Award, ChevronDown, ChevronRight,
  TrendingUp, Users, Map, Star, MessageSquareQuote, Check
} from 'lucide-react';
import { useBookings } from '../context/BookingContext';
import { useTournaments } from '../context/TournamentContext';

export default function Home() {
  const { bookings } = useBookings();
  const { tournaments } = useTournaments();
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  // Hero Background & Images
  const heroImage = "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=1920&q=80";

  const galleryImages = [
    { src: "https://images.unsplash.com/photo-1518063319789-7217e6706b04?w=600&q=80", tag: "Premium Turf Field" },
    { src: "https://images.unsplash.com/photo-1529900748604-07564a03e7a6?w=600&q=80", tag: "Night Lights" },
    { src: "https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?w=600&q=80", tag: "Match Play" },
    { src: "https://images.unsplash.com/photo-1560272564-c83b66b1ad12?w=600&q=80", tag: "Net Pitch" },
    { src: "https://images.unsplash.com/photo-1518604666860-9ed391f76460?w=600&q=80", tag: "Safe Grass" },
    { src: "https://images.unsplash.com/photo-1606925797300-0b35e9d1794e?w=600&q=80", tag: "Goalpost setup" }
  ];

  const pricingCards = [
    {
      title: "Football Hourly",
      sport: "Football",
      price: "₹600",
      duration: "per hour",
      features: [
        "Floodlights included",
        "Base footballs provided",
        "Suited for 5v5 to 7v7",
        "Free cold drinking water",
        "Professional bibs upon request"
      ],
      popular: false
    },
    {
      title: "Cricket Hourly",
      sport: "Cricket",
      price: "₹700",
      duration: "per hour",
      features: [
        "Professional Astroturf pitch",
        "Advanced net practice panels",
        "Premium bowling machine",
        "Day / Night lighting",
        "Standard leather bats ready"
      ],
      popular: true
    },
    {
      title: "Full Day Booking",
      sport: "Multi-sport",
      price: "₹4,500",
      duration: "12-hour block",
      features: [
        "Continuous 12h bookings",
        "Tournament planning coordination",
        "Complementary energy drink cooler",
        "Dedicated lockers access",
        "Event sound systems setup"
      ],
      popular: false
    }
  ];

  const testimonials = [
    {
      name: "Arun K.",
      sport: "Football Enthusiast",
      review: "Best turf in Chennai! Booking was super smooth and the ground quality is top notch. Absolute delight to play under their night floodlights.",
      rating: 5
    },
    {
      name: "Meena R.",
      sport: "Cricket Captain",
      review: "Loved the instant WhatsApp confirmation. Booked in under 2 minutes! The bowling machine was a game changer for our weekend practice session.",
      rating: 5
    },
    {
      name: "Vijay S.",
      sport: "Weekly Footballer",
      review: "Perfect lighting for evening matches, and the turf cushion stops knee stress completely. The online slot grid saved us so much phone time.",
      rating: 4
    }
  ];

  const faqs = [
    {
      question: "How do I book a timeslot?",
      answer: "Simply click 'Book Now', select your preferred sport filtering (Football, Cricket or both), choose a future date, select an hourly grid cell highlighted in green, fill in your direct details and click confirm. It takes less than 2 minutes!"
    },
    {
      question: "Can I cancel or reschedule my reservation?",
      answer: "Yes. You can cancel your booked slot under 'My Bookings' page. For security validation it prompts for simple confirmation. Once cancelled, your slot immediately reopens as available in the calendar grid and state updates dynamically."
    },
    {
      question: "What physical sports are supported?",
      answer: "We support professional-grade AstroTurf for safe 5-a-side Football, 7-a-side Football, and Net Cricket matches. All necessary boundaries, nets, and markers are premium-certified."
    },
    {
      question: "Is there proper vehicle parking on location?",
      answer: "Yes! TurfZone provides fully monitored free vehicle parking for up to 50 two-wheelers and 10 large standard cars, secured by 24/7 on-site personnel."
    },
    {
      question: "What happens during sudden heavy monsoon rains?",
      answer: "No worries at all! Our arena is engineered with a multi-layered drainage system beneath the turf. Deep water filters down rapidly, leaving the surface non-slippery and perfectly playable within 15 minutes of moderate rainfall."
    }
  ];

  // Auto cycle testimonials
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const toggleFaq = (index: number) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  return (
    <div className="font-sans text-slate-800 dark:text-[#E8F5E9] overflow-x-hidden min-h-screen transition-colors duration-300">
      
      {/* SECTION 1: HERO */}
      <section id="hero" className="relative min-h-screen flex items-center justify-center pt-24 pb-16 px-4 overflow-hidden">
        {/* Background visual - premium looping video with high-definition poster fallback */}
        <div className="absolute inset-0 z-0">
          {/* Static high-definition image layer behind the video for zero-flicker load buffer and fail-safes */}
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-opacity duration-1000"
            style={{ backgroundImage: `url(${heroImage})` }}
          />

          {/* Video player with force-play programmatical mute block bypassing React's mute attribute delays */}
          <video
            ref={(el) => {
              if (el) {
                el.muted = true;
                el.defaultMuted = true;
                el.play().catch((err) => {
                  console.warn("Autoplay prevented or video loading block:", err);
                });
              }
            }}
            autoPlay
            loop
            muted
            playsInline
            className="absolute inset-0 w-full h-full object-cover opacity-80"
            poster={heroImage}
          >
            {/* High-definition, CORS-supported background video stream sources */}
            <source src="https://assets.mixkit.co/videos/preview/mixkit-football-stadium-with-floodlights-at-night-42284-large.mp4" type="video/mp4" />
            <source src="https://assets.mixkit.co/videos/preview/mixkit-stadium-at-night-with-floodlights-42284-large.mp4" type="video/mp4" />
            <source src="https://assets.mixkit.co/videos/preview/mixkit-soccer-ball-being-kicked-on-the-field-24021-large.mp4" type="video/mp4" />
            <source src="https://raw.githubusercontent.com/thefuriousdev/world-cup-stadiums/master/public/videos/stadium-video.mp4" type="video/mp4" />
          </video>
          {/* Subtle gradient dark overlay matching the dark/light dynamic theme transitions */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#0A0F0D]/90 via-[#0A0F0D]/75 to-[#0A0F0D] mix-blend-multiply opacity-95" />
        </div>

        {/* Content container */}
        <div className="relative max-w-5xl mx-auto text-center z-10 px-4 sm:px-6 lg:px-8 flex flex-col items-center">
          
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-4 pt-10"
          >
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-primary text-xs font-mono tracking-widest uppercase">
              ★ Premium Turf Playgrounds
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="text-5xl sm:text-7xl md:text-8xl font-display font-black tracking-tight leading-none text-white select-none translate-y-2 uppercase"
          >
            BOOK YOUR PERFECT <span className="text-primary text-transparent bg-clip-text bg-gradient-to-r from-primary to-emerald-400">TURF</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-6 text-sm sm:text-base md:text-lg text-slate-300 max-w-2xl font-sans font-medium uppercase tracking-wide leading-relaxed"
          >
            No more tedious WhatsApp queries. Check online slots in real-time and book Football or Net Cricket pitches in Chennai instantly.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.45 }}
            className="mt-10 flex flex-col sm:flex-row gap-4 w-full sm:w-auto items-center justify-center"
          >
            <Link
              to="/book"
              className="w-full sm:w-auto px-8 py-4 bg-primary text-black font-semibold rounded-xl text-center uppercase tracking-wider hover:bg-emerald-400 active:scale-95 transition-all outline-none border border-primary/20 shadow-[0_4px_20px_rgba(0,200,83,0.3)] cursor-pointer"
            >
              Book Turf Now
            </Link>
            <a
              href="#pricing"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="w-full sm:w-auto px-8 py-4 bg-[#111916]/80 text-[#E8F5E9] font-semibold rounded-xl text-center border border-primary/20 uppercase tracking-wider hover:border-primary active:scale-95 transition-all outline-none backdrop-blur-md cursor-pointer"
            >
              View Pricing Rates
            </a>
          </motion.div>

          {/* Animated down-arrow */}
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
            className="mt-16 sm:mt-24 text-slate-500 hover:text-primary transition-colors cursor-pointer"
            onClick={() => document.getElementById('stats-marquee')?.scrollIntoView({ behavior: 'smooth' })}
          >
            <ChevronDown className="w-8 h-8 mx-auto" />
          </motion.div>

        </div>
      </section>

      {/* SECTION 2: STATS TICKER */}
      <section id="stats-marquee" className="relative py-5 bg-[#050807] border-y border-primary/10 overflow-hidden select-none">
        <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#050807] to-transparent z-10" />
        <div className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[#050807] to-transparent z-10" />
        
        <div className="animate-marquee font-mono text-xs uppercase tracking-widest text-[#E8F5E9]/80 flex gap-12 items-center whitespace-nowrap">
          <span>⚽ 500+ Matches Played</span>
          <span className="text-primary">•</span>
          <span>🏏 200+ Happy Players</span>
          <span className="text-primary">•</span>
          <span>🏟️ 3 Premium Multi-Sport Turfs</span>
          <span className="text-primary">•</span>
          <span>⭐ 4.9 Average Player Rating</span>
          <span className="text-primary">•</span>
          <span>⚡ Instant Confirmation Receipt</span>
          <span className="text-primary">•</span>
          
          {/* Repeat for seamless loop */}
          <span>⚽ 500+ Matches Played</span>
          <span className="text-primary">•</span>
          <span>🏏 200+ Happy Players</span>
          <span className="text-primary">•</span>
          <span>🏟️ 3 Premium Multi-Sport Turfs</span>
          <span className="text-primary">•</span>
          <span>⭐ 4.9 Average Player Rating</span>
          <span className="text-primary">•</span>
          <span>⚡ Instant Confirmation Receipt</span>
          <span className="text-primary">•</span>
        </div>
      </section>

      {/* SECTION 3: FEATURES GRID */}
      <section id="features" className="py-24 bg-white dark:bg-gradient-to-b dark:from-[#0A0F0D] dark:to-[#111916] relative transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-mono text-primary uppercase tracking-widest font-semibold">Why Choose TurfZone</span>
            <h2 className="text-4xl sm:text-5xl font-display font-bold uppercase tracking-wide mt-2 text-slate-800 dark:text-white">
              Engineered For True Sports Fans
            </h2>
            <div className="w-16 h-1 bg-primary mx-auto mt-4 rounded-full" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* Feature 1 */}
            <motion.div
              whileHover={{ y: -5 }}
              viewport={{ once: true }}
              className="glass-panel p-8 rounded-2xl flex flex-col gap-4 text-left transition-all duration-300"
            >
              <div className="p-3 bg-primary/10 rounded-xl border border-primary/20 w-max text-primary">
                <Calendar className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-display font-medium tracking-wide uppercase">Easy Online Booking</h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                Skip endless WhatsApp back-and-forth messaging. Check exact hourly windows on our clean date-picker slot grids and book instantly.
              </p>
            </motion.div>

            {/* Feature 2 */}
            <motion.div
              whileHover={{ y: -5 }}
              viewport={{ once: true }}
              className="glass-panel p-8 rounded-2xl flex flex-col gap-4 text-left transition-all duration-300"
            >
              <div className="p-3 bg-primary/10 rounded-xl border border-primary/20 w-max text-primary">
                <Award className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-display font-medium tracking-wide uppercase">Verified Premium AstroTurf</h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                High-density FIFA grade AstroTurf cushioning with deep shock absorption structure, reducing muscle pressure and friction injuries.
              </p>
            </motion.div>

            {/* Feature 3 */}
            <motion.div
              whileHover={{ y: -5 }}
              viewport={{ once: true }}
              className="glass-panel p-8 rounded-2xl flex flex-col gap-4 text-left transition-all duration-300"
            >
              <div className="p-3 bg-primary/10 rounded-xl border border-primary/20 w-max text-primary">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-display font-medium tracking-wide uppercase">Instant Confirmed Receipt</h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                Each reservation generates a distinct booking ID and invoice immediately. Download a formal PDF receipt or share directly on WhatsApp in one click.
              </p>
            </motion.div>

          </div>
        </div>
      </section>

      {/* SECTION 4: GALLERY */}
      <section id="gallery" className="py-24 bg-slate-50 dark:bg-[#0A0F0D] transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-mono text-primary uppercase tracking-widest font-semibold">Our Stadium Grounds</span>
            <h2 className="text-4xl sm:text-5xl font-display font-bold uppercase tracking-wide mt-2 text-slate-800 dark:text-white">
              High Definition Arena Gallery
            </h2>
            <div className="w-16 h-1 bg-primary mx-auto mt-4 rounded-full" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {galleryImages.map((img, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, margin: "-100px" }}
                whileHover={{ scale: 1.03 }}
                transition={{ duration: 0.3 }}
                className="group relative h-72 rounded-2xl overflow-hidden shadow-lg border border-primary/10 bg-[#111916]"
              >
                <img
                  src={img.src}
                  alt={img.tag}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                
                {/* Dark Vignette Hover Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent opacity-60 group-hover:opacity-100 transition-opacity" />
                
                <div className="absolute bottom-6 left-6 text-left">
                  <span className="px-2.5 py-1 rounded bg-primary text-black font-mono text-[10px] uppercase font-bold tracking-widest">
                    {img.tag}
                  </span>
                  <h4 className="text-white font-display text-xl uppercase tracking-wider mt-2 group-hover:text-primary transition-colors">
                    TurfZone Grid #{i + 1}
                  </h4>
                </div>
              </motion.div>
            ))}
          </div>

        </div>
      </section>

      {/* SECTION 5: PRICING */}
      <section id="pricing" className="py-24 bg-white dark:bg-[#0A0F0D] transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-mono text-primary uppercase tracking-widest font-semibold">Transparent Rates</span>
            <h2 className="text-4xl sm:text-5xl font-display font-bold uppercase tracking-wide mt-2 text-slate-800 dark:text-white">
              Simple Hourly Packages
            </h2>
            <div className="w-16 h-1 bg-primary mx-auto mt-4 rounded-full" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
            {pricingCards.map((p, index) => (
              <motion.div
                key={index}
                whileHover={{ 
                  y: -12,
                  scale: 1.03,
                  boxShadow: p.popular 
                    ? "0 25px 50px -12px rgba(255, 214, 0, 0.35)" 
                    : "0 25px 50px -12px rgba(0, 200, 83, 0.22)"
                }}
                transition={{ type: "spring", stiffness: 350, damping: 20 }}
                className={`relative rounded-3xl p-8 flex flex-col justify-between text-left border transition-all duration-300 ${
                  p.popular
                    ? 'bg-slate-100 dark:bg-[#15231c] border-accent shadow-[0_10px_40px_rgba(255,214,0,0.15)]'
                    : 'bg-white dark:bg-[#111916] border-slate-200 dark:border-primary/10 shadow-sm dark:shadow-none'
                }`}
              >
                {p.popular && (
                  <span className="absolute -top-4 left-1/2 -translate-x-1/2 bg-accent text-black font-mono font-black text-xs px-4 py-1 rounded-full uppercase tracking-wider">
                    Most Popular
                  </span>
                )}

                <div>
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <span className="text-xs font-mono text-primary/80 uppercase tracking-widest font-bold">
                        {p.sport}
                      </span>
                      <h3 className="text-2xl sm:text-3xl font-display uppercase tracking-wide text-slate-800 dark:text-white mt-1">
                        {p.title}
                      </h3>
                    </div>
                  </div>

                  <div className="flex items-baseline gap-1.5 pb-6 border-b border-primary/10 mb-6">
                    <span className="text-4xl sm:text-5xl font-display font-black text-primary">
                      {p.price}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-widest font-mono">
                      / {p.duration}
                    </span>
                  </div>

                  <ul className="space-y-4 mb-8 text-sm">
                    {p.features.map((feature, fIndex) => (
                      <li key={fIndex} className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
                        <Check className="w-4 h-4 text-primary flex-shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  to="/book"
                  className={`w-full py-4.5 rounded-xl font-bold uppercase tracking-wider text-center text-xs transition-colors cursor-pointer ${
                    p.popular
                       ? 'bg-accent text-black hover:bg-yellow-400 shadow-[0_4px_15px_rgba(255,214,0,0.25)]'
                       : 'bg-primary/10 text-primary border border-primary/30 hover:bg-primary/20'
                  }`}
                >
                  Book This Slot
                </Link>
              </motion.div>
            ))}
          </div>

        </div>
      </section>

      {/* SECTION: UPCOMING TOURNAMENTS */}
      <section id="upcoming-tournaments" className="py-24 bg-slate-50 dark:bg-[#0A0F0D] transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-mono text-primary uppercase tracking-widest font-semibold">Compete & Win</span>
            <h2 className="text-4xl sm:text-5xl font-display font-bold uppercase tracking-wide mt-2 text-slate-800 dark:text-white">
              Upcoming Tournaments
            </h2>
            <div className="w-16 h-1 bg-primary mx-auto mt-4 rounded-full" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch mb-12">
            {tournaments.filter(t => t.status === 'open').slice(0, 3).map((t) => (
              <motion.div
                key={t.id}
                whileHover={{ 
                  y: -12,
                  scale: 1.03,
                  boxShadow: "0 25px 50px -12px rgba(0, 200, 83, 0.22)"
                }}
                transition={{ type: "spring", stiffness: 350, damping: 20 }}
                className="relative rounded-3xl p-8 flex flex-col justify-between text-left border bg-white dark:bg-[#111916] border-slate-200 dark:border-primary/10 shadow-sm dark:shadow-none transition-all duration-300"
              >
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <span className={`text-[10px] uppercase font-mono font-bold px-2.5 py-1 rounded-full border ${
                      t.sport === 'football' 
                        ? 'bg-primary/10 text-primary border-primary/20' 
                        : t.sport === 'cricket' 
                        ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20' 
                        : 'bg-sky-500/10 text-sky-500 border-sky-500/20'
                    }`}>
                      {t.sport}
                    </span>
                    <span className="text-xs font-mono font-bold text-primary uppercase tracking-widest flex items-center gap-1.5 bg-primary/5 px-2.5 py-1 rounded-full">
                      <span className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                      Open
                    </span>
                  </div>

                  <h3 className="text-2xl font-display uppercase tracking-wider text-slate-800 dark:text-white font-black mb-1 line-clamp-1">
                    {t.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-4">
                    Organized by <span className="font-bold text-slate-600 dark:text-slate-300">{t.org}</span>
                  </p>

                  <div className="space-y-3 mb-6 text-sm py-4 border-y border-slate-100 dark:border-primary/5">
                    <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
                      <Calendar className="w-4 h-4 text-primary flex-shrink-0" />
                      <span className="font-medium text-xs sm:text-xs">{t.date}</span>
                    </div>
                    <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
                      <Users className="w-4 h-4 text-primary flex-shrink-0" />
                      <span className="font-medium text-xs sm:text-xs">{t.format}</span>
                    </div>
                  </div>

                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6 line-clamp-2">
                    {t.description}
                  </p>
                </div>

                <div className="flex justify-between items-end gap-3 mt-4">
                  <div className="flex flex-col text-left">
                    <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">Prize Pool</span>
                    <span className="text-2xl font-display font-black text-yellow-500 tracking-wide">{t.prize}</span>
                  </div>
                  <Link
                    to="/tournaments"
                    className="px-5 py-2.5 bg-primary text-black font-semibold text-xs rounded-xl uppercase tracking-wider hover:bg-emerald-400 active:scale-95 transition-all cursor-pointer"
                  >
                    Register
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="flex justify-center mt-10">
            <Link
              to="/tournaments"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center gap-2 group px-8 py-3.5 bg-white dark:bg-[#111916] text-slate-800 dark:text-[#E8F5E9] font-bold text-sm rounded-xl uppercase tracking-wider border border-slate-200 dark:border-primary/20 hover:border-primary transition-all cursor-pointer"
            >
              View All Tournaments
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

        </div>
      </section>

      {/* SECTION 6: TESTIMONIALS (AUTO-PLAYING FRAMEWORK) */}
      <section id="testimonials" className="py-24 bg-slate-50 dark:bg-[#0A0F0D] transition-colors duration-300">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          
          <div className="mb-10 text-center flex flex-col items-center">
            <MessageSquareQuote className="w-12 h-12 text-primary/40 mb-4" />
            <span className="text-xs font-mono text-primary uppercase tracking-widest font-semibold">Testimonials</span>
            <h2 className="text-3xl sm:text-4xl font-display font-bold uppercase tracking-wide mt-2 text-slate-800 dark:text-white">
              Word From Chennai Players
            </h2>
          </div>

          <div className="relative min-h-64 flex items-center justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTestimonial}
                initial={{ opacity: 0, x: 25 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -25 }}
                transition={{ duration: 0.35 }}
                className="bg-[#111916]/80 p-8 sm:p-12 rounded-2xl border border-primary/15 relative z-10 w-full"
              >
                <div className="flex justify-center gap-1.5 mb-6 text-accent">
                  {Array.from({ length: testimonials[activeTestimonial].rating }).map((_, rIndex) => (
                    <Star key={rIndex} className="w-5 h-5 fill-current" />
                  ))}
                </div>

                <p className="text-base sm:text-xl text-slate-200 italic leading-relaxed mb-6 font-medium">
                  "{testimonials[activeTestimonial].review}"
                </p>

                <h4 className="font-display text-xl uppercase tracking-wider text-white">
                  {testimonials[activeTestimonial].name}
                </h4>
                <p className="text-xs font-mono text-primary uppercase tracking-widest mt-1">
                  [{testimonials[activeTestimonial].sport}]
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Testimonial Nav dots */}
          <div className="flex justify-center gap-2 mt-8">
            {testimonials.map((_, i) => (
              <button
                key={i}
                onClick={() => setActiveTestimonial(i)}
                className={`w-3 h-3 rounded-full transition-all focus:outline-none ${
                  activeTestimonial === i ? 'bg-primary scale-125' : 'bg-primary/20 hover:bg-primary/40'
                }`}
                aria-label={`Show testimonial #${i + 1}`}
              />
            ))}
          </div>

        </div>
      </section>

      {/* SECTION 7: FAQ ACCORDION */}
      <section id="faq" className="py-24 bg-white dark:bg-gradient-to-b dark:from-[#0A0F0D] dark:to-[#050807] transition-colors duration-300">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center mb-16">
            <span className="text-xs font-mono text-primary uppercase tracking-widest font-semibold">Got Questions?</span>
            <h2 className="text-3xl sm:text-4xl font-display font-bold uppercase tracking-wide mt-2 text-slate-800 dark:text-white">
              Frequently Asked Questions
            </h2>
            <div className="w-16 h-1 bg-primary mx-auto mt-4 rounded-full" />
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => {
              const isOpen = activeFaq === index;
              return (
                <div
                  key={index}
                  className="bg-white dark:bg-[#111916] border border-slate-200 dark:border-primary/10 rounded-xl overflow-hidden shadow-md"
                >
                  <button
                    onClick={() => toggleFaq(index)}
                    className="w-full p-6 text-left flex justify-between items-center gap-4 hover:bg-slate-50 dark:hover:bg-[#15201c] transition-colors focus:outline-none focus:ring-1 focus:ring-primary/20"
                  >
                    <span className="font-semibold text-slate-800 dark:text-slate-200 pr-4">
                      {faq.question}
                    </span>
                    <span className="text-primary flex-shrink-0">
                      {isOpen ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: "easeInOut" }}
                      >
                        <div className="p-6 pt-0 border-t border-slate-200 dark:border-primary/5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed text-left">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

        </div>
      </section>

    </div>
  );
}
