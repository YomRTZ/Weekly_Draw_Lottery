import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard, Trophy, Ticket, Users,
  BarChart3, Settings, LogOut, X, Sparkles,
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';

const NAV = [
  { path: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard'       },
  { path: '/admin/draws',     icon: Trophy,          label: 'Draw Management' },
  { path: '/admin/tickets',   icon: Ticket,          label: 'Tickets'         },
  { path: '/admin/users',     icon: Users,           label: 'Users'           },
  { path: '/admin/reports',   icon: BarChart3,       label: 'Reports'         },
  { path: '/admin/settings',  icon: Settings,        label: 'Settings'        },
];

const Sidebar = ({ isOpen, isMobile, onToggle }) => {
  const { logout, user } = useAuth();

  const sidebarStyle = {
    position: isMobile ? 'fixed' : 'relative',
    top: 0, left: 0, bottom: 0,
    width: 224,
    minWidth: 224,
    flexShrink: 0,
    background: '#fff',
    borderRight: '1px solid #F1F5F9',
    display: 'flex',
    flexDirection: 'column',
    zIndex: 30,
    transition: 'transform 0.3s ease',
    transform: isOpen ? 'translateX(0)' : 'translateX(-100%)',
    boxShadow: isMobile && isOpen ? '0 0 40px rgba(15,23,42,0.18)' : 'none',
    height: '100%',
  };

  if (!isMobile) {
    sidebarStyle.position = 'relative';
    sidebarStyle.transform = 'none';
    sidebarStyle.display = isOpen ? 'flex' : 'none';
  }

  return (
    <aside style={sidebarStyle}>

      {/* ── Brand ── */}
      <div style={{ height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 20px', borderBottom: '1px solid #F1F5F9', flexShrink: 0 }}>
        <Link to="/admin/dashboard" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          <div style={{ width: 32, height: 32, borderRadius: 10, display: 'flex', alignItems: 'center',
            justifyContent: 'center', background: 'linear-gradient(135deg,#6366F1,#4F46E5)',
            boxShadow: '0 4px 12px rgba(99,102,241,0.4)', flexShrink: 0 }}>
            <Sparkles size={16} color="#fff" />
          </div>
          <span style={{ fontSize: 14.5, fontWeight: 900, color: '#0F172A', letterSpacing: '-0.02em',
            fontFamily: "'Space Grotesk',sans-serif" }}>
            Lottery Admin
          </span>
        </Link>
        {isMobile && (
          <button onClick={onToggle} style={{ width: 28, height: 28, borderRadius: 8, border: '1px solid #E2E8F0',
            background: '#F8FAFC', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
            <X size={14} color="#64748B" />
          </button>
        )}
      </div>

      {/* ── Navigation ── */}
      <nav style={{ flex: 1, overflowY: 'auto', padding: '16px 12px' }}>
        <p style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em',
          color: '#94A3B8', padding: '0 12px', marginBottom: 10 }}>
          Navigation
        </p>
        {NAV.map(({ path, icon: Icon, label }) => (
          <NavLink key={path} to={path} style={{ textDecoration: 'none', display: 'block', marginBottom: 2 }}>
            {({ isActive }) => (
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 10,
                padding: '10px 12px', borderRadius: 12, fontSize: 13.5, fontWeight: 600,
                color: isActive ? '#6366F1' : '#64748B',
                background: isActive ? 'linear-gradient(135deg,rgba(99,102,241,0.1),rgba(168,85,247,0.06))' : 'transparent',
                transition: 'all 0.15s',
                cursor: 'pointer',
              }}>
                {isActive && (
                  <div style={{ position: 'absolute', left: 0, top: '50%', transform: 'translateY(-50%)',
                    width: 3, height: 22, borderRadius: '0 2px 2px 0',
                    background: 'linear-gradient(to bottom,#6366F1,#A855F7)' }} />
                )}
                <div style={{ width: 28, height: 28, borderRadius: 8, display: 'flex', alignItems: 'center',
                  justifyContent: 'center', flexShrink: 0,
                  background: isActive ? 'linear-gradient(135deg,#6366F1,#4F46E5)' : '#F1F5F9',
                  boxShadow: isActive ? '0 2px 8px rgba(99,102,241,0.35)' : 'none',
                  transition: 'all 0.15s' }}>
                  <Icon size={14} color={isActive ? '#fff' : '#64748B'} />
                </div>
                <span>{label}</span>
              </div>
            )}
          </NavLink>
        ))}
      </nav>

      {/* ── User footer ── */}
      <div style={{ borderTop: '1px solid #F1F5F9', padding: 12, flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', marginBottom: 4 }}>
          <div style={{ width: 32, height: 32, borderRadius: 10, display: 'flex', alignItems: 'center',
            justifyContent: 'center', color: '#fff', fontWeight: 900, fontSize: 13, flexShrink: 0,
            background: 'linear-gradient(135deg,#6366F1,#A855F7)',
            boxShadow: '0 2px 8px rgba(99,102,241,0.3)' }}>
            {user?.name?.charAt(0)?.toUpperCase() || 'A'}
          </div>
          <div style={{ minWidth: 0 }}>
            <p style={{ fontSize: 13, fontWeight: 700, color: '#0F172A', overflow: 'hidden',
              textOverflow: 'ellipsis', whiteSpace: 'nowrap', lineHeight: 1.2 }}>
              {user?.name || 'Admin'}
            </p>
            <p style={{ fontSize: 11, color: '#94A3B8', textTransform: 'capitalize', lineHeight: 1.2, marginTop: 2 }}>
              {user?.role?.toLowerCase() || 'admin'}
            </p>
          </div>
        </div>
        <button onClick={logout} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 8,
          padding: '8px 12px', borderRadius: 10, fontSize: 13, fontWeight: 500,
          color: '#64748B', background: 'none', border: 'none', cursor: 'pointer',
          transition: 'all 0.15s', fontFamily: 'inherit' }}
          onMouseEnter={e => { e.currentTarget.style.background = '#FEF2F2'; e.currentTarget.style.color = '#DC2626'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = '#64748B'; }}
        >
          <LogOut size={15} />
          <span>Sign out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
