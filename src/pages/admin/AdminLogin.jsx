import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { db, auth } from '../../firebase/firebase';
import { isMockEnabled } from '../../mock/authMock';
import { useAuth } from '../../context/AuthContext';
import { motion } from 'motion/react';

export default function AdminLogin() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const cred = await login(email, password);
      if (isMockEnabled()) {
        // In mock mode, user role is already set in AuthContext
        navigate('/admin/dashboard');
        return;
      }
      // role is fetched in AuthContext listener
      // Set admin role in Firestore for this user
      const userRef = doc(db, 'users', cred.user.uid);
      await setDoc(userRef, { role: 'admin' }, { merge: true });
      // Force token refresh so AuthContext picks up new role
      await auth.currentUser.getIdToken(true);
      navigate('/admin/dashboard');
    } catch (err) {
      setError('Invalid credentials');
      setShake(true);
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
        <h1 className="font-display text-4xl tracking-widest text-[#E8F5E9] uppercase mb-6">
          Admin Login
        </h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2 text-left">
            <label className="block text-[10px] font-mono font-bold uppercase tracking-[2px] text-[#6B7C72]">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full text-center bg-[#0A0F0D] border border-primary/10 hover:border-primary/20 focus:border-primary outline-none text-[#E8F5E9] font-display text-sm px-4 py-3 rounded-xl transition-all"
              required
            />
          </div>
          <div className="space-y-2 text-left">
            <label className="block text-[10px] font-mono font-bold uppercase tracking-[2px] text-[#6B7C72]">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full text-center bg-[#0A0F0D] border border-primary/10 hover:border-primary/20 focus:border-primary outline-none text-[#E8F5E9] font-display text-sm px-4 py-3 rounded-xl transition-all"
              required
            />
          </div>
          {error && (
            <span className="text-[#FF3B30] font-sans font-medium text-xs block text-center mt-2">
              ⚠ {error}
            </span>
          )}
          <button
            type="submit"
            className="w-full py-4 bg-primary text-black font-semibold rounded-xl uppercase tracking-wider text-xs hover:bg-[#00E562] active:scale-95 transition-all shadow-lg shadow-primary/10 hover:shadow-primary/20 cursor-pointer"
          >
            Sign In
          </button>
        </form>
      </motion.div>
    </div>
  );
}
