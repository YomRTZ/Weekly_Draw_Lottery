import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Home, Ticket, ShoppingCart, Trophy, User, Menu, X, Wallet, Sparkles } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';

const navItems = [
  { path: '/',             icon: Home,         label: 'Home'        },
  { path: '/buy-tickets',  icon: Ticket,       label: 'Buy Tickets' },
  { path: '/my-tickets',   icon: ShoppingCart, label: 'My Tickets'  },
  { path: '/draw-results', icon: Trophy,       label: 'Results'     },
];

const UserHeader = () => {
  const [open,     setOpen]     = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user } = useAuth();
  const location = useLocation();

  const isHeroPage = location.pathname === '/';

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  const headerBg = isHeroPage && !scrolled
    ? 'bg-transparent'
    : 'bg-white/95 backdrop-blur-md border-b border-slate-100/80 shadow-sm';

  const logoTextColor  = isHeroPage && !scrolled ? 'text-white'      : 'text-slate-900';
  const navLinkDefault = isHeroPage && !scrolled ? 'text-indigo-200 hover:text-white hover:bg-white/10' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50';
  const navLinkActive  = isHeroPage && !scrolled ? 'bg-white/15 text-white' : 'bg-indigo-50 text-indigo-600';
  const mobileToggle   = isHeroPage && !scrolled ? 'text-white hover:bg-white/10' : 'text-slate-600 hover:bg-slate-100';

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${headerBg}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[64px] flex items-center justify-between">

        {/* ── Logo ── */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center transition-all group-hover:scale-105"
            style={{ background: 'linear-gradient(135deg,#6366F1,#4F46E5)', boxShadow: '0 4px 12px rgba(99,102,241,0.5)' }}
          >
            <Sparkles className="w-4.5 h-4.5 text-white w-[18px] h-[18px]" />
          </div>
          <span className={`text-[15.5px] font-black tracking-tight transition-colors ${logoTextColor}`}>
            LotteryHub
          </span>
        </Link>

        {/* ── Desktop Nav ── */}
        <nav className="hidden md:flex items-center gap-0.5">
          {navItems.map(({ path, icon: Icon, label }) => (
            <NavLink key={path} to={path} end={path === '/'}
              className={({ isActive }) =>
                `flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[13.5px] font-semibold transition-all duration-150 ${
                  isActive ? navLinkActive : navLinkDefault
                }`
              }
            >
              <Icon className="w-[14px] h-[14px]" />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* ── Right actions ── */}
        <div className="hidden md:flex items-center gap-2">
          {user ? (
            <>
              <Link to="/profile" title="Wallet balance"
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[13px] font-semibold transition-all ${
                  isHeroPage && !scrolled
                    ? 'bg-white/10 text-white hover:bg-white/20 border border-white/20'
                    : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'
                }`}>
                <Wallet className="w-[14px] h-[14px]" />
                {(user.walletBalance ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2 })} ETB
              </Link>
              <Link to="/profile"
                className="btn-accent text-[13px] py-2 px-4 rounded-xl">
                <User className="w-[14px] h-[14px]" /> Profile
              </Link>
            </>
          ) : (
            <Link to="/login" className="btn-accent text-[13px] py-2 px-5 rounded-xl">
              Sign In
            </Link>
          )}
        </div>

        {/* ── Mobile toggle ── */}
        <button onClick={() => setOpen(!open)}
          className={`md:hidden w-9 h-9 flex items-center justify-center rounded-xl transition-colors ${mobileToggle}`}
          aria-label="Menu">
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* ── Mobile drawer ── */}
      {open && (
        <div className="md:hidden bg-white border-t border-slate-100 animate-fadeIn shadow-xl">
          <div className="max-w-7xl mx-auto px-4 pb-5 pt-3 space-y-1">
            {navItems.map(({ path, icon: Icon, label }) => (
              <Link key={path} to={path} onClick={() => setOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-[14px] text-slate-600 font-semibold hover:bg-indigo-50 hover:text-indigo-600 transition-colors">
                <Icon className="w-4 h-4" /> {label}
              </Link>
            ))}
            <div className="h-px bg-slate-100 my-2" />
            {user ? (
              <>
                <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-indigo-50 text-indigo-600 text-[13px] font-bold">
                  <Wallet className="w-4 h-4" />
                  {(user.walletBalance ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2 })} ETB
                </div>
                <Link to="/profile" onClick={() => setOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-[14px] text-slate-600 font-semibold hover:bg-slate-50">
                  <User className="w-4 h-4" /> Profile
                </Link>
              </>
            ) : (
              <Link to="/login" onClick={() => setOpen(false)}
                className="btn-accent w-full justify-center py-3 rounded-xl text-[14px]">
                Sign In
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default UserHeader;
