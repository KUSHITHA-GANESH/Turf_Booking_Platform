import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, AlertTriangle, AlertCircle, X } from 'lucide-react';
import { useBookings } from '../context/BookingContext';

export default function Toast() {
  const { toast, clearToast } = useBookings();

  if (!toast) return null;

  const styleMap = {
    success: {
      bg: 'bg-emerald-950/90 border-emerald-500/30 text-emerald-200',
      icon: <CheckCircle2 className="w-5 h-5 text-emerald-400" />,
      barColor: 'bg-emerald-500'
    },
    info: {
      bg: 'bg-blue-950/90 border-blue-500/30 text-blue-200',
      icon: <AlertTriangle className="w-5 h-5 text-blue-400" />,
      barColor: 'bg-blue-500'
    },
    error: {
      bg: 'bg-rose-950/90 border-rose-500/30 text-rose-200',
      icon: <AlertCircle className="w-5 h-5 text-rose-400" />,
      barColor: 'bg-rose-500'
    }
  };

  const activeStyle = styleMap[toast.type];

  return (
    <div id="toast-wrapper" className="fixed top-24 right-4 z-50 pointer-events-none max-w-sm w-full font-sans">
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          className={`pointer-events-auto flex flex-col rounded-xl border p-4 shadow-xl backdrop-blur-md ${activeStyle.bg}`}
        >
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 mt-0.5">
              {activeStyle.icon}
            </div>
            <div className="flex-grow">
              <p className="text-sm font-medium pr-6 leading-relaxed">
                {toast.message}
              </p>
            </div>
            <button
              onClick={clearToast}
              className="flex-shrink-0 hover:opacity-80 transition-opacity"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          {/* Animated line indicator of time-out */}
          <motion.div
            initial={{ width: '100%' }}
            animate={{ width: '0%' }}
            transition={{ duration: 4, ease: 'linear' }}
            className={`h-0.5 mt-3 rounded-full ${activeStyle.barColor}`}
          />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
