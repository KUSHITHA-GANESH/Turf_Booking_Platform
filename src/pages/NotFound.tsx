import { Link } from 'react-router-dom';
import { AlertCircle, Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div id="not-found-container" className="font-sans text-[#E8F5E9] min-h-screen pt-36 pb-20 px-4 flex items-center justify-center bg-[#0A0F0D]">
      <div className="glass-panel p-8 rounded-3xl max-w-md w-full text-center space-y-6">
        <div className="w-16 h-16 bg-rose-500/10 border border-rose-500/20 rounded-full flex items-center justify-center mx-auto text-rose-500">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h1 className="text-4xl font-display uppercase tracking-wide text-white">404 - Page Not Found</h1>
        <p className="text-sm text-slate-400">
          Oops! The page you were looking for doesn't exist or was moved. Let's get you back in play.
        </p>
        <Link
          to="/"
          className="flex items-center justify-center gap-2 w-full py-4 bg-primary text-black font-semibold rounded-xl uppercase tracking-wider text-xs hover:bg-emerald-400 transition-all cursor-pointer shadow-lg"
        >
          <Home className="w-4 h-4" /> Go to Homepage
        </Link>
      </div>
    </div>
  );
}
