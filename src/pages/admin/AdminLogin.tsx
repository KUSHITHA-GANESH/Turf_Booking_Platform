import { useState, useEffect, useRef, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdmin } from '../../context/AdminContext';
import { motion } from 'motion/react';

export default function AdminLogin() {
  const { isAuthenticated, login } = useAdmin();
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!pin) {
      setError('Please enter the admin PIN.');
      setShake(true);
      return;
    }

    const success = login(pin);
    if (success) {
      setError('');
      navigate('/admin/dashboard', { replace: true });
    } else {
      setError('Incorrect PIN. Try again.');
      setPin('');
      setShake(true);
      if (inputRef.current) {
        inputRef.current.focus();
      }
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#0A0F0D] font-sans px-4 select-none">
      <motion.div
        animate={shake ? { x: [-10, 10, -10, 10, -5, 5, -2, 2, 0] } : {}}
        transition={{ duration: 0.5 }}
        onAnimationComplete={() => setShake(false)}
        className="w-full max-w-[380px] bg-[#111916] border border-primary/10 rounded-3xl p-8 shadow-2xl relative text-center"
      >
        {/* Logo and Badge */}
        <div className="flex flex-col items-center gap-2 mb-8">
          <div className="p-1 px-3 border border-primary/30 rounded-xl bg-primary/10">
            <span className="text-primary font-display text-3xl font-black tracking-wider uppercase">TZ</span>
          </div>
          <h1 className="font-display text-4xl tracking-widest text-[#E8F5E9] uppercase leading-none mt-2">
            TURF<span className="text-primary">ZONE</span>
          </h1>
          <p className="text-xs font-mono uppercase tracking-[3px] text-[#6B7C72] mt-1">Admin Access</p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2 text-left">
            <label className="block text-[10px] font-mono font-bold uppercase tracking-[2px] text-[#6B7C72]">
              ENTER ADMIN PIN
            </label>
            <div className="relative">
              <input
                ref={inputRef}
                type="password"
                maxLength={6}
                value={pin}
                autoFocus
                onChange={(e) => {
                  setPin(e.target.value);
                  setError('');
                }}
                className={`w-full text-center bg-[#0A0F0D] border ${
                  error ? 'border-[#FF3B30]' : 'border-primary/10 hover:border-primary/20 focus:border-primary'
                } outline-none text-[#E8F5E9] font-display text-3px px-4 py-3 rounded-xl transition-all tracking-[8px]`}
                style={{ fontSize: '32px' }}
                placeholder="••••••"
              />
            </div>
            {error && (
              <span className="text-[#FF3B30] font-sans font-medium text-xs block text-center mt-2">
                ⚠ {error}
              </span>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-4 bg-primary text-black font-semibold rounded-xl text-center uppercase tracking-wider text-xs font-bold hover:bg-[#00E562] active:scale-95 transition-all shadow-lg shadow-primary/10 hover:shadow-primary/20 cursor-pointer"
          >
            Enter Dashboard
          </button>
        </form>
      </motion.div>
    </div>
  );
}
