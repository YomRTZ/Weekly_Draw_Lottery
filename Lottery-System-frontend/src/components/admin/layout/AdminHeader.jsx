import { Menu, Bell } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';

const PAGE_TITLES = {
  '/admin/dashboard': { label: 'Dashboard',        sub: 'Real-time analytics'  },
  '/admin/draws':     { label: 'Draw Management',  sub: 'Manage weekly draws'  },
  '/admin/tickets':   { label: 'Ticket Management',sub: 'All lottery tickets'  },
  '/admin/users':     { label: 'User Management',  sub: 'Platform users'       },
  '/admin/reports':   { label: 'Reports',          sub: 'Analytics & exports'  },
  '/admin/settings':  { label: 'Settings',         sub: 'App configuration'    },
};

const AdminHeader = ({ toggleSidebar }) => {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const page = PAGE_TITLES[pathname] ?? { label: 'Admin', sub: '' };

  return (
    <header style={{ height: 64, display: 'flex', alignItems: 'center', padding: '0 24px',
      background: '#fff', borderBottom: '1px solid #F1F5F9', flexShrink: 0,
      boxShadow: '0 1px 4px rgba(15,23,42,0.04)', gap: 16, zIndex: 10 }}>

      {/* Hamburger */}
      <button onClick={toggleSidebar} aria-label="Toggle sidebar"
        style={{ width: 36, height: 36, borderRadius: 10, border: '1px solid #E2E8F0',
          background: '#F8FAFC', display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', flexShrink: 0, transition: 'background 0.15s' }}
        onMouseEnter={e => e.currentTarget.style.background = '#F1F5F9'}
        onMouseLeave={e => e.currentTarget.style.background = '#F8FAFC'}
      >
        <Menu size={16} color="#64748B" />
      </button>

      {/* Page title */}
      <div style={{ minWidth: 0 }}>
        <p style={{ fontSize: 14, fontWeight: 900, color: '#0F172A', lineHeight: 1.2,
          fontFamily: "'Space Grotesk',sans-serif" }}>
          {page.label}
        </p>
        {page.sub && (
          <p style={{ fontSize: 11, color: '#94A3B8', fontWeight: 500, lineHeight: 1.2, marginTop: 2 }}>
            {page.sub}
          </p>
        )}
      </div>

      <div style={{ flex: 1 }} />

      {/* Right side */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>

        {/* Bell */}
        <button style={{ position: 'relative', width: 36, height: 36, borderRadius: 10,
          border: '1px solid #E2E8F0', background: '#F8FAFC', display: 'flex', alignItems: 'center',
          justifyContent: 'center', cursor: 'pointer', transition: 'background 0.15s' }}
          onMouseEnter={e => e.currentTarget.style.background = '#F1F5F9'}
          onMouseLeave={e => e.currentTarget.style.background = '#F8FAFC'}
        >
          <Bell size={16} color="#64748B" />
          <span style={{ position: 'absolute', top: 8, right: 8, width: 7, height: 7,
            borderRadius: '50%', background: '#EF4444', border: '2px solid #fff' }} />
        </button>

        {/* Avatar */}
        <div style={{ width: 36, height: 36, borderRadius: 10, display: 'flex', alignItems: 'center',
          justifyContent: 'center', color: '#fff', fontSize: 13, fontWeight: 900, cursor: 'pointer',
          background: 'linear-gradient(135deg,#6366F1,#A855F7)',
          boxShadow: '0 2px 8px rgba(99,102,241,0.35)',
          fontFamily: "'Space Grotesk',sans-serif" }}
          title={user?.name}
        >
          {user?.name?.charAt(0)?.toUpperCase() || 'A'}
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;
