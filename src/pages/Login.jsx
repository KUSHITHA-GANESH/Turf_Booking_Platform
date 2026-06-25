import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { motion } from "motion/react";
import { FiEye, FiEyeOff } from "react-icons/fi";

// Google Font import (handled in index.html or via @import in CSS)

export default function Login() {
  const { login, user, loading, loginLoading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [shake, setShake] = useState(false);
  const [showPwd, setShowPwd] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const cred = await login(email, password);
      // Retrieve the role from the context user state, or from a Firestore doc fetch if not set.
      let role = 'user';
      if (cred?.user?.role) {
        role = cred.user.role;
      } else {
        // Fallback: Fetch user document from Firestore directly to get role
        try {
          const { db } = await import("../firebase/firebase");
          const { doc, getDoc } = await import("firebase/firestore");
          const userDoc = await getDoc(doc(db, "users", cred.user.uid));
          if (userDoc.exists()) {
            role = userDoc.data().role || 'user';
          }
        } catch (e) {
          console.error("Error reading role during login redirect:", e);
        }
      }
      
      if (role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/home');
      }
    } catch (err) {
      setError('Invalid credentials');
      setShake(true);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-[#0A0F0D] via-[#111916] to-[#00C853] font-sans px-4 select-none">
      <motion.div
        animate={shake ? { x: [-12, 12, -12, 12, -6, 6, -2, 2, 0] } : {}}
        transition={{ duration: 0.45 }}
        onAnimationComplete={() => setShake(false)}
        className="w-full max-w-sm glass-panel rounded-3xl p-10 shadow-2xl text-center"
      >
        <h1 className="font-display text-4xl tracking-wider text-[#E8F5E9] uppercase mb-6">
          Sign In
        </h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2 text-left">
            <label className="block text-[10px] font-mono font-bold uppercase tracking-[2px] text-[#6B7C72] mb-1">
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
            <label className="block text-[10px] font-mono font-bold uppercase tracking-[2px] text-[#6B7C72] mb-1">
              Password
            </label>
            <div className="relative">
              <input
                type={showPwd ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full text-center bg-[#0A0F0D] border border-primary/10 hover:border-primary/20 focus:border-primary outline-none text-[#E8F5E9] font-display text-sm px-4 py-3 rounded-xl transition-all pr-10"
                required
              />
              <button
                type="button"
                onClick={() => setShowPwd(!showPwd)}
                className="absolute inset-y-0 right-2 flex items-center text-[#6B7C72] hover:text-[#E8F5E9]"
                aria-label={showPwd ? "Hide password" : "Show password"}
              >
                {showPwd ? <FiEyeOff size={18} /> : <FiEye size={18} />}
              </button>
            </div>
          </div>
          {error && (
            <span className="text-[#FF3B30] font-sans font-medium text-xs block text-center mt-2">
              ⚠ {error}
            </span>
          )}
          <button
            type="submit"
            disabled={loginLoading}
            className="w-full py-4 bg-primary text-black font-semibold rounded-xl uppercase tracking-wider text-xs hover:bg-[#00E562] active:scale-95 transition-all shadow-lg shadow-primary/10 hover:shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loginLoading ? (
              <svg
                className="animate-spin h-5 w-5 mx-auto text-black"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                ></path>
              </svg>
            ) : (
              "Sign In"
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
