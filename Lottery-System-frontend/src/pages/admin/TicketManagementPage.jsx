import { useState, useEffect } from 'react';
import {
  Search, Download, RefreshCw, Eye, Trash2,
  Ticket, CheckCircle, XCircle, Clock, AlertCircle,
} from 'lucide-react';
import TicketService from '../../services/ticket.service';

/* ── status config ─────────────────────────────────────── */
const STATUS = {
  active: { label: 'Active', bg: 'rgba(99,102,241,0.12)',  color: '#6366F1', icon: Clock        },
  won:    { label: 'Won',    bg: 'rgba(16,185,129,0.12)',  color: '#059669', icon: CheckCircle  },
  lost:   { label: 'Lost',   bg: 'rgba(100,116,139,0.12)', color: '#475569', icon: XCircle      },
};

/* ── KPI card data ─────────────────────────────────────── */
const KPI_DEFS = [
  { key: 'total',  label: 'Total Tickets', grad: 'linear-gradient(135deg,#6366F1,#4F46E5)', glow: 'rgba(99,102,241,0.22)'  },
  { key: 'active', label: 'Active',        grad: 'linear-gradient(135deg,#F59E0B,#D97706)', glow: 'rgba(245,158,11,0.22)'  },
  { key: 'won',    label: 'Won',           grad: 'linear-gradient(135deg,#10B981,#059669)', glow: 'rgba(16,185,129,0.22)'  },
  { key: 'lost',   label: 'Lost',          grad: 'linear-gradient(135deg,#64748B,#475569)', glow: 'rgba(100,116,139,0.22)' },
];

const COLS = ['Ticket #', 'User', 'Draw', 'Price', 'Status', 'Actions'];

const TicketManagementPage = () => {
  const [search,       setSearch]       = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [tickets,      setTickets]      = useState([]);
  const [stats,        setStats]        = useState({ total: 0, active: 0, won: 0, lost: 0 });
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState(null);

  const load = async () => {
    try {
      setLoading(true); setError(null);
      const res = await TicketService.getTicketStats();
      if (res?.success && res?.data) {
        setStats({
          total:  res.data.total  ?? 0,
          active: res.data.active ?? 0,
          won:    res.data.won    ?? 0,
          lost:   res.data.lost   ?? 0,
        });
        if (Array.isArray(res.data.tickets)) setTickets(res.data.tickets);
      }
    } catch (e) {
      setError(e.message || 'Failed to load tickets');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const filtered = tickets.filter(t => {
    const matchQ = !search ||
      String(t.number ?? '').toLowerCase().includes(search.toLowerCase()) ||
      String(t.user   ?? '').toLowerCase().includes(search.toLowerCase());
    const matchS = filterStatus === 'all' || t.status === filterStatus;
    return matchQ && matchS;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

      {/* ── Header ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 900, color: '#0F172A', letterSpacing: '-0.04em',
            fontFamily: "'Space Grotesk',sans-serif", marginBottom: 2 }}>
            Ticket Management
          </h1>
          <p style={{ fontSize: 13.5, color: '#64748B' }}>View and manage all lottery tickets</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={load}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '9px 16px',
              borderRadius: 11, fontSize: 13.5, fontWeight: 600, background: '#fff',
              color: '#64748B', border: '1.5px solid #E2E8F0', cursor: 'pointer', fontFamily: 'inherit',
              transition: 'all .15s' }}
            onMouseEnter={e => { e.currentTarget.style.background = '#F8FAFC'; }}
            onMouseLeave={e => { e.currentTarget.style.background = '#fff'; }}
          >
            <RefreshCw size={14} /> Refresh
          </button>
          <button
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '9px 16px',
              borderRadius: 11, fontSize: 13.5, fontWeight: 700, background: '#fff',
              color: '#6366F1', border: '1.5px solid #C7D2FE', cursor: 'pointer', fontFamily: 'inherit',
              transition: 'all .15s' }}
            onMouseEnter={e => { e.currentTarget.style.background = '#EEF2FF'; }}
            onMouseLeave={e => { e.currentTarget.style.background = '#fff'; }}
          >
            <Download size={14} /> Export
          </button>
        </div>
      </div>

      {/* ── Error ── */}
      {error && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px',
          background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 12,
          fontSize: 13, color: '#DC2626' }}>
          <AlertCircle size={14} /> {error}
        </div>
      )}

      {/* ── KPI cards ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: 16 }}>
        {KPI_DEFS.map(k => (
          <div key={k.key} style={{ background: '#fff', borderRadius: 16, border: '1px solid #F1F5F9',
            padding: 20, position: 'relative', overflow: 'hidden',
            boxShadow: '0 2px 8px rgba(15,23,42,0.05)',
            transition: 'transform .2s, box-shadow .2s' }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(15,23,42,0.10)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)';    e.currentTarget.style.boxShadow = '0 2px 8px rgba(15,23,42,0.05)'; }}
          >
            <div style={{ position: 'absolute', top: -16, right: -16, width: 72, height: 72,
              borderRadius: '50%', background: k.grad, opacity: 0.08, filter: 'blur(14px)' }} />
            <div style={{ width: 36, height: 36, borderRadius: 10, background: k.grad,
              boxShadow: `0 4px 12px ${k.glow}`, display: 'flex', alignItems: 'center',
              justifyContent: 'center', marginBottom: 14, position: 'relative' }}>
              <Ticket size={16} color="#fff" />
            </div>
            <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em',
              color: '#94A3B8', marginBottom: 5, position: 'relative' }}>
              {k.label}
            </p>
            {loading
              ? <div style={{ height: 24, width: '60%', background: '#F1F5F9', borderRadius: 6 }} className="animate-pulse" />
              : <p style={{ fontSize: 24, fontWeight: 900, color: '#0F172A', lineHeight: 1,
                  letterSpacing: '-0.04em', fontFamily: "'Space Grotesk',sans-serif", position: 'relative' }}>
                  {stats[k.key].toLocaleString()}
                </p>
            }
          </div>
        ))}
      </div>

      {/* ── Filters ── */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
        <div style={{ flex: 1, minWidth: 220, position: 'relative' }}>
          <Search size={15} color="#94A3B8"
            style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by ticket # or user…"
            style={{ width: '100%', padding: '10px 14px 10px 38px', borderRadius: 12,
              border: '1.5px solid #E2E8F0', background: '#fff', fontSize: 13.5, color: '#0F172A',
              outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' }}
            onFocus={e => { e.target.style.borderColor = '#6366F1'; e.target.style.boxShadow = '0 0 0 3px rgba(99,102,241,.1)'; }}
            onBlur={e  => { e.target.style.borderColor = '#E2E8F0'; e.target.style.boxShadow = 'none'; }}
          />
        </div>
        <div style={{ display: 'flex', background: '#F1F5F9', padding: 4, borderRadius: 12, gap: 2 }}>
          {['all', 'active', 'won', 'lost'].map(s => (
            <button key={s} onClick={() => setFilterStatus(s)}
              style={{ padding: '7px 14px', borderRadius: 9, fontSize: 13, fontWeight: 600,
                border: 'none', cursor: 'pointer', fontFamily: 'inherit', transition: 'all .15s',
                textTransform: 'capitalize',
                background: filterStatus === s ? '#fff'       : 'transparent',
                color:      filterStatus === s ? '#6366F1'    : '#64748B',
                boxShadow:  filterStatus === s ? '0 1px 4px rgba(15,23,42,0.08)' : 'none' }}>
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* ── Table ── */}
      <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #F1F5F9',
        overflow: 'hidden', boxShadow: '0 2px 8px rgba(15,23,42,0.05)' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #F1F5F9' }}>
                {COLS.map(h => (
                  <th key={h} style={{ padding: '13px 20px', textAlign: 'left', fontSize: 10,
                    fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#94A3B8',
                    whiteSpace: 'nowrap' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid #F8FAFC' }}>
                    {COLS.map((_, j) => (
                      <td key={j} style={{ padding: '14px 20px' }}>
                        <div style={{ height: 13, background: '#F1F5F9', borderRadius: 6,
                          width: j === 0 ? '80%' : j === 4 ? 60 : '65%' }} className="animate-pulse" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ padding: '56px 0', textAlign: 'center' }}>
                    <div style={{ width: 52, height: 52, borderRadius: 14, background: '#F8FAFC',
                      border: '1px solid #F1F5F9', display: 'flex', alignItems: 'center',
                      justifyContent: 'center', margin: '0 auto 12px' }}>
                      <Ticket size={22} color="#CBD5E1" />
                    </div>
                    <p style={{ fontSize: 14, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                      No tickets found
                    </p>
                    <p style={{ fontSize: 13, color: '#94A3B8' }}>
                      {search ? 'Try a different search term' : 'No tickets have been purchased yet'}
                    </p>
                  </td>
                </tr>
              ) : (
                filtered.map((ticket, i) => {
                  const st = STATUS[ticket.status] ?? STATUS.active;
                  const Icon = st.icon;
                  return (
                    <tr key={ticket.id ?? i}
                      style={{ borderBottom: '1px solid #F8FAFC', transition: 'background .12s' }}
                      onMouseEnter={e => e.currentTarget.style.background = '#FAFBFF'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      {/* Ticket # */}
                      <td style={{ padding: '13px 20px' }}>
                        <span style={{ fontFamily: "'Space Grotesk',monospace", fontWeight: 800,
                          color: '#0F172A', fontSize: 13, letterSpacing: '-0.01em' }}>
                          {ticket.number}
                        </span>
                      </td>
                      {/* User */}
                      <td style={{ padding: '13px 20px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div style={{ width: 28, height: 28, borderRadius: 8, background: 'linear-gradient(135deg,#6366F1,#A855F7)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: 11, fontWeight: 800, color: '#fff', flexShrink: 0 }}>
                            {(ticket.user ?? '?')[0].toUpperCase()}
                          </div>
                          <span style={{ fontSize: 13, color: '#334155', fontWeight: 500,
                            maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {ticket.user ?? '—'}
                          </span>
                        </div>
                      </td>
                      {/* Draw */}
                      <td style={{ padding: '13px 20px', fontSize: 13, color: '#64748B', fontWeight: 500 }}>
                        #{ticket.draw ?? '—'}
                      </td>
                      {/* Price */}
                      <td style={{ padding: '13px 20px', fontSize: 13, fontWeight: 700, color: '#0F172A' }}>
                        {ticket.price ?? 0} ETB
                      </td>
                      {/* Status */}
                      <td style={{ padding: '13px 20px' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5,
                          fontSize: 11, fontWeight: 800, padding: '4px 10px', borderRadius: 99,
                          background: st.bg, color: st.color, textTransform: 'uppercase',
                          letterSpacing: '0.04em', whiteSpace: 'nowrap' }}>
                          <Icon size={11} />
                          {st.label}
                        </span>
                      </td>
                      {/* Actions */}
                      <td style={{ padding: '13px 20px' }}>
                        <div style={{ display: 'flex', gap: 4 }}>
                          {[
                            { icon: Eye,    hBg: '#EEF2FF', color: '#6366F1' },
                            { icon: Trash2, hBg: '#FEF2F2', color: '#DC2626' },
                          ].map(({ icon: Ic, hBg, color }, j) => (
                            <button key={j}
                              style={{ width: 30, height: 30, borderRadius: 8,
                                border: '1px solid #F1F5F9', background: '#fff',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                cursor: 'pointer', transition: 'all .15s' }}
                              onMouseEnter={e => { e.currentTarget.style.background = hBg; e.currentTarget.style.borderColor = hBg; }}
                              onMouseLeave={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.borderColor = '#F1F5F9'; }}
                            >
                              <Ic size={13} color={color} />
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Table footer */}
        {!loading && filtered.length > 0 && (
          <div style={{ padding: '12px 20px', borderTop: '1px solid #F1F5F9',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            background: '#FAFBFF' }}>
            <p style={{ fontSize: 12.5, color: '#94A3B8', fontWeight: 500 }}>
              Showing <strong style={{ color: '#334155' }}>{filtered.length}</strong> of{' '}
              <strong style={{ color: '#334155' }}>{tickets.length}</strong> tickets
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              {Object.entries(STATUS).map(([key, cfg]) => {
                const count = tickets.filter(t => t.status === key).length;
                return (
                  <span key={key} style={{ display: 'inline-flex', alignItems: 'center', gap: 5,
                    fontSize: 11, fontWeight: 700, padding: '3px 9px', borderRadius: 99,
                    background: cfg.bg, color: cfg.color }}>
                    {cfg.label}: {count}
                  </span>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TicketManagementPage;
