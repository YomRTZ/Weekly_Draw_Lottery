import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Trophy, Ticket, Users, BarChart3, Play, Sparkles, AlertCircle } from 'lucide-react';
import KPICards from '../../components/admin/dashboard/KPICards';
import RevenueChart from '../../components/admin/dashboard/RevenueChart';
import TicketDistributionChart from '../../components/admin/dashboard/TicketDistributionChart';
import { useDraw } from '../../context/DrawContext';
import AdminService from '../../services/admin.service';

const QUICK = [
  { to: '/admin/draws',   icon: Trophy,    label: 'Draws',   grad: 'linear-gradient(135deg,#6366F1,#4F46E5)', glow: 'rgba(99,102,241,0.3)'  },
  { to: '/admin/tickets', icon: Ticket,    label: 'Tickets', grad: 'linear-gradient(135deg,#A855F7,#7C3AED)', glow: 'rgba(168,85,247,0.3)' },
  { to: '/admin/users',   icon: Users,     label: 'Users',   grad: 'linear-gradient(135deg,#10B981,#059669)', glow: 'rgba(16,185,129,0.3)' },
  { to: '/admin/reports', icon: BarChart3, label: 'Reports', grad: 'linear-gradient(135deg,#F59E0B,#D97706)', glow: 'rgba(245,158,11,0.3)'  },
];

/* ── status badge ── */
const StatusBadge = ({ status }) => {
  const active = status === 'ACTIVE' || status === 'live';
  const done   = status === 'COMPLETED' || status === 'completed';
  const bg  = active ? 'rgba(239,68,68,0.12)' : done ? 'rgba(16,185,129,0.12)' : 'rgba(99,102,241,0.12)';
  const col = active ? '#DC2626' : done ? '#059669' : '#6366F1';
  return (
    <span style={{ fontSize: 11, fontWeight: 800, padding: '3px 10px', borderRadius: 99,
      background: bg, color: col, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
      {status}
    </span>
  );
};

/* ── mini stat tile ── */
const StatTile = ({ label, value, badge, status }) => (
  <div style={{ background: '#F8FAFC', border: '1px solid #F1F5F9', borderRadius: 12,
    padding: '12px 16px', textAlign: 'center' }}>
    <p style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em',
      color: '#94A3B8', marginBottom: 6 }}>{label}</p>
    {badge
      ? <StatusBadge status={status} />
      : <p style={{ fontSize: 16, fontWeight: 900, color: '#0F172A', lineHeight: 1,
          fontFamily: "'Space Grotesk',sans-serif" }}>{value}</p>}
  </div>
);

/* ── page ── */
const AdminDashboard = () => {
  const { currentDraw, fetchCurrentDraw, triggerDraw } = useDraw();

  const [loading,         setLoading]         = useState(true);
  const [kpiData,         setKpiData]         = useState(null);
  const [chartData,       setChartData]       = useState([]);
  const [distData,        setDistData]        = useState([]);
  const [error,           setError]           = useState(null);
  const [runLoading,      setRunLoading]      = useState(false);
  const [winnerLoading,   setWinnerLoading]   = useState(false);
  const [actionError,     setActionError]     = useState(null);
  const [runResult,       setRunResult]       = useState(null);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true); setError(null);
        const [, stats] = await Promise.all([fetchCurrentDraw(), AdminService.getLotteryStats()]);
        if (stats.success && stats.data) {
          const s = stats.data;
          setKpiData({
            totalUsers:          s.totalUsers          || 0,
            weeklyTicketsSold:   s.weeklyTicketsSold   || 0,
            weeklyRevenue:       s.weeklyRevenue        || 0,
            currentPrizePool:    s.currentPrizePool     || 0,
            winnersFromLastDraw: s.winnersFromLastDraw  || 0,
            payoutFromLastDraw:  s.payoutFromLastDraw   || 0,
          });
          setChartData(Array.isArray(s.weeklyRevenueChart)  ? s.weeklyRevenueChart  : []);
          setDistData(Array.isArray(s.ticketDistribution)   ? s.ticketDistribution  : []);
        }
      } catch (e) {
        setError(e.message || 'Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    })();
  }, [fetchCurrentDraw]);

  const runAction = async (setLd) => {
    try {
      setActionError(null); setRunResult(null); setLd(true);
      const id = currentDraw?._id || currentDraw?.id;
      const res = await triggerDraw(id);
      setRunResult(res);
    } catch (e) {
      setActionError(e?.message || 'Action failed.');
    } finally {
      setLd(false);
    }
  };

  /* ── button styles ── */
  const btnPrimary = (disabled) => ({
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
    flex: 1, padding: '11px 0', borderRadius: 12, fontSize: 13.5, fontWeight: 700,
    background: disabled ? '#E2E8F0' : 'linear-gradient(135deg,#6366F1,#4F46E5)',
    color: disabled ? '#94A3B8' : '#fff', border: 'none', cursor: disabled ? 'not-allowed' : 'pointer',
    boxShadow: disabled ? 'none' : '0 4px 14px rgba(99,102,241,0.35)',
    fontFamily: 'inherit', transition: 'all 0.18s',
  });

  const btnSecondary = (disabled) => ({
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
    flex: 1, padding: '11px 0', borderRadius: 12, fontSize: 13.5, fontWeight: 700,
    background: '#fff', color: '#64748B', border: '1.5px solid #E2E8F0',
    cursor: disabled ? 'not-allowed' : 'pointer', fontFamily: 'inherit',
    transition: 'all 0.18s', opacity: disabled ? 0.5 : 1,
  });

  const spinnerWhite = (
    <span style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,.3)',
      borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block' }} className="animate-spin" />
  );
  const spinnerGray = (
    <span style={{ width: 16, height: 16, border: '2px solid #E2E8F0',
      borderTopColor: '#6366F1', borderRadius: '50%', display: 'inline-block' }} className="animate-spin" />
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

      {/* ── Page header ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 900, color: '#0F172A', letterSpacing: '-0.04em',
            fontFamily: "'Space Grotesk',sans-serif", marginBottom: 2 }}>
            Dashboard
          </h1>
          <p style={{ fontSize: 13.5, color: '#64748B' }}>Real-time lottery system analytics</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 16px',
          background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12,
          boxShadow: '0 1px 4px rgba(15,23,42,0.06)' }}>
          <Sparkles size={14} color="#6366F1" />
          <span style={{ fontSize: 13, fontWeight: 600, color: '#334155' }}>Live</span>
        </div>
      </div>

      {/* ── Error ── */}
      {error && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px',
          background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 12,
          fontSize: 13, color: '#DC2626' }}>
          <AlertCircle size={15} />
          {error}
        </div>
      )}

      {/* ── KPI cards ── */}
      <KPICards data={kpiData} loading={loading} />

      {/* ── Charts row ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20 }}>
        <div style={{ gridColumn: 'span 2' }}>
          <RevenueChart data={chartData} loading={loading} />
        </div>
        <div>
          <TicketDistributionChart data={distData} loading={loading} />
        </div>
      </div>

      {/* ── Live draw + quick nav ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20 }}>

        {/* Live draw card */}
        <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #F1F5F9',
          padding: 24, boxShadow: '0 2px 8px rgba(15,23,42,0.05)' }}>

          {/* card header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg,#6366F1,#4F46E5)',
              boxShadow: '0 4px 12px rgba(99,102,241,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Trophy size={16} color="#fff" />
            </div>
            <div>
              <h3 style={{ fontSize: 14, fontWeight: 800, color: '#0F172A', fontFamily: "'Space Grotesk',sans-serif" }}>
                Live Draw
              </h3>
              {currentDraw && (
                <span style={{ fontSize: 10, fontWeight: 800, padding: '2px 8px', borderRadius: 99,
                  background: 'rgba(239,68,68,0.12)', color: '#DC2626', textTransform: 'uppercase',
                  letterSpacing: '0.05em' }} className="animate-pulse">
                  ● Active
                </span>
              )}
            </div>
          </div>

          {currentDraw ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* stats grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10 }}>
                <StatTile label="Draw #"     value={currentDraw.id ?? currentDraw._id} />
                <StatTile label="Prize Pool" value={`${(currentDraw.prizePool ?? 0).toLocaleString()} ETB`} />
                <StatTile label="Tickets"    value={currentDraw.tickets ?? currentDraw.totalTicketNumber ?? 0} />
                <StatTile label="Status"     badge status={currentDraw.status} />
              </div>

              {/* action buttons */}
              <div style={{ display: 'flex', gap: 12 }}>
                <button disabled={runLoading} onClick={() => runAction(setRunLoading)} style={btnPrimary(runLoading)}>
                  {runLoading ? spinnerWhite : <><Play size={14} /> Run Draw</>}
                </button>
                <button disabled={winnerLoading} onClick={() => runAction(setWinnerLoading)} style={btnSecondary(winnerLoading)}>
                  {winnerLoading ? spinnerGray : 'Choose Winner'}
                </button>
              </div>

              {actionError && (
                <p style={{ fontSize: 13, color: '#DC2626', fontWeight: 500 }}>{actionError}</p>
              )}

              {runResult?.success && runResult?.data && (
                <div style={{ padding: '14px 16px', background: '#EEF2FF', border: '1px solid #C7D2FE',
                  borderRadius: 12, fontSize: 13 }}>
                  <p style={{ fontWeight: 700, color: '#4338CA', marginBottom: 6 }}>Draw Result</p>
                  <p style={{ color: '#334155' }}>
                    Winning Ticket: <strong>{runResult.data.winningTicket || runResult.data.winningTicketNumber || 'N/A'}</strong>
                  </p>
                  <p style={{ color: '#334155' }}>
                    Prize Pool: <strong>{runResult.data.prizePool || 'N/A'}</strong>
                  </p>
                </div>
              )}

              <Link to="/admin/draws" style={{ fontSize: 13, fontWeight: 600, color: '#6366F1',
                textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                Open Draws page →
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              padding: '40px 0', background: '#F8FAFC', borderRadius: 12, border: '1px solid #F1F5F9' }}>
              <Trophy size={32} color="#CBD5E1" style={{ marginBottom: 10 }} />
              <p style={{ fontSize: 13, fontWeight: 500, color: '#94A3B8' }}>No active draw running</p>
              <Link to="/admin/draws" style={{ marginTop: 12, fontSize: 12, fontWeight: 700,
                color: '#6366F1', textDecoration: 'none' }}>
                Create a draw →
              </Link>
            </div>
          )}
        </div>

        {/* Quick navigation */}
        <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #F1F5F9',
          padding: 24, boxShadow: '0 2px 8px rgba(15,23,42,0.05)' }}>

          <h3 style={{ fontSize: 14, fontWeight: 800, color: '#0F172A',
            fontFamily: "'Space Grotesk',sans-serif", marginBottom: 16 }}>
            Quick Navigation
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {QUICK.map(q => (
              <Link key={q.to} to={q.to} style={{ textDecoration: 'none',
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10,
                padding: '16px 12px', background: '#F8FAFC', border: '1px solid #F1F5F9',
                borderRadius: 14, textAlign: 'center', transition: 'all 0.18s', cursor: 'pointer' }}
                onMouseEnter={e => { e.currentTarget.style.background = '#EEF2FF'; e.currentTarget.style.borderColor = '#C7D2FE'; e.currentTarget.style.transform = 'translateY(-3px)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = '#F8FAFC'; e.currentTarget.style.borderColor = '#F1F5F9'; e.currentTarget.style.transform = 'translateY(0)'; }}
              >
                <div style={{ width: 38, height: 38, borderRadius: 11, background: q.grad,
                  boxShadow: `0 4px 12px ${q.glow}`, display: 'flex', alignItems: 'center',
                  justifyContent: 'center' }}>
                  <q.icon size={16} color="#fff" />
                </div>
                <span style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>{q.label}</span>
              </Link>
            ))}
          </div>

          <p style={{ fontSize: 11, color: '#94A3B8', marginTop: 16, lineHeight: 1.6 }}>
            Only one active draw can run at a time. Complete it before creating a new one.
          </p>
        </div>
      </div>

    </div>
  );
};

export default AdminDashboard;
