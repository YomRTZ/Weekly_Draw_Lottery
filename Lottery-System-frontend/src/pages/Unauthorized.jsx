import { Link } from 'react-router-dom';
import { ShieldOff, Home, ArrowLeft } from 'lucide-react';

const Unauthorized = () => (
  <div className="min-h-screen hero-gradient-subtle flex items-center justify-center p-4">
    <div className="w-full max-w-sm bg-white rounded-3xl border border-slate-100 shadow-2xl shadow-indigo-500/8 p-8 text-center animate-scaleIn">

      <div
        className="w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-6"
        style={{ background: 'linear-gradient(135deg,#EEF2FF,#E0E7FF)', border: '1px solid #C7D2FE' }}
      >
        <ShieldOff className="w-9 h-9 text-indigo-600" />
      </div>

      <h1 className="text-xl font-black text-slate-900 mb-2">Access Denied</h1>
      <p className="text-[14px] text-slate-500 leading-relaxed mb-6">
        You don't have permission to view this page. Contact your administrator if you think this is a mistake.
      </p>

      <div className="p-3.5 rounded-2xl text-xs text-amber-700 text-left mb-6 flex items-start gap-2.5"
        style={{ background: '#FFFBEB', border: '1px solid #FDE68A' }}>
        <ShieldOff className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-amber-500" />
        <span>This area is restricted to authorized personnel only.</span>
      </div>

      <div className="flex gap-3">
        <Link to="/" className="btn-ghost flex-1 justify-center rounded-2xl py-3">
          <Home className="w-4 h-4" /> Home
        </Link>
        <Link to="/login" className="btn-accent flex-1 justify-center rounded-2xl py-3">
          <ArrowLeft className="w-4 h-4" /> Sign In
        </Link>
      </div>
    </div>
  </div>
);

export default Unauthorized;
