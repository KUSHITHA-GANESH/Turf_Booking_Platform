import { motion } from 'motion/react';

export default function Loader() {
  return (
    <div id="loading-screen" className="fixed inset-0 bg-[#0A0F0D] z-50 flex flex-col items-center justify-center font-sans">
      <div className="text-center">
        {/* Animated outer ring */}
        <div className="relative w-24 h-24 mx-auto mb-6 flex items-center justify-center">
          <motion.div
            className="absolute inset-0 border-4 border-dashed border-primary rounded-full"
            animate={{ rotate: 360 }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
          />
          {/* Inner pulse */}
          <motion.div
            className="absolute w-16 h-16 bg-[#111916] rounded-full flex items-center justify-center border border-primary/20"
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          >
            <div className="text-primary font-display text-2xl font-bold">TZ</div>
          </motion.div>
        </div>

        {/* Brand Text */}
        <h2 className="text-3xl font-display font-bold tracking-widest text-[#E8F5E9]">
          TURF<span className="text-primary">ZONE</span>
        </h2>
        <p className="text-xs text-slate-500 font-sans mt-2 tracking-widest uppercase">
          Initializing Arena...
        </p>
      </div>
    </div>
  );
}
