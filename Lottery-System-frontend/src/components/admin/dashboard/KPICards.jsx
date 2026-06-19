import { Users, Ticket, DollarSign, Trophy, Award, Banknote } from 'lucide-react';

const CARDS = [
  { key: 'totalUsers',          label: 'Registered Users',  icon: Users,      format: v => v.toLocaleString(),           desc: 'Total accounts',   grad: 'linear-gradient(135deg,#6366F1,#4F46E5)', glow: 'rgba(99,102,241,0.22)',  trend: '+12%',  tColor: '#6366F1' },
  { key: 'weeklyTicketsSold',   label: 'Tickets Sold',       icon: Ticket,     format: v => v.toLocaleString(),           desc: 'This week',        grad: 'linear-gradient(135deg,#A855F7,#7C3AED)', glow: 'rgba(168,85,247,0.22)', trend: '+8%',   tColor: '#A855F7' },
  { key: 'weeklyRevenue',       label: 'Weekly Revenue',     icon: DollarSign, format: v => `${v.toLocaleString()} ETB`, desc: 'This week',        grad: 'linear-gradient(135deg,#EC4899,#DB2777)', glow: 'rgba(236,72,153,0.22)', trend: '+15%',  tColor: '#EC4899' },
  { key: 'currentPrizePool',    label: 'Prize Pool',         icon: Trophy,     format: v => `${v.toLocaleString()} ETB`, desc: 'Active draw',      grad: 'linear-gradient(135deg,#F59E0B,#D97706)', glow: 'rgba(245,158,11,0.22)', trend: 'Live',  tColor: '#D97706' },
  { key: 'winnersFromLastDraw', label: 'Last Draw Winners',  icon: Award,      format: v => v.toLocaleString(),           desc: 'Most recent draw', grad: 'linear-gradient(135deg,#10B981,#059669)', glow: 'rgba(16,185,129,0.22)', trend: 'Final', tColor: '#059669' },
  { key: 'payoutFromLastDraw',  label: 'Last Draw Payout',   icon: Banknote,   format: v => `${v.toLocaleString()} ETB`, desc: 'Most recent draw', grad: 'linear-gradient(135deg,#3B82F6,#2563EB)', glow: 'rgba(59,130,246,0.22)', trend: 'Paid',  tColor: '#2563EB' },
];

const KPICards = ({ data, loading }) => {
  const safe = data || {};

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: 16 }}>
      {CARDS.map((c, i) => {
        const Icon = c.icon;
        const val  = safe[c.key] ?? 0;

        if (loading) {
          return (
            <div key={i} style={{ background: '#fff', borderRadius: 16, border: '1px solid #F1F5F9',
              padding: 20, boxShadow: '0 2px 8px rgba(15,23,42,0.05)' }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: '#F1F5F9', marginBottom: 16 }} className="animate-pulse" />
              <div style={{ height: 10, width: '60%', background: '#F1F5F9', borderRadius: 6, marginBottom: 10 }} className="animate-pulse" />
              <div style={{ height: 22, width: '75%', background: '#F1F5F9', borderRadius: 6 }} className="animate-pulse" />
            </div>
          );
        }

        return (
          <div key={c.key} style={{ background: '#fff', borderRadius: 16, border: '1px solid #F1F5F9',
            padding: 20, position: 'relative', overflow: 'hidden',
            boxShadow: '0 2px 8px rgba(15,23,42,0.05)',
            transition: 'transform 0.2s, box-shadow 0.2s' }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(15,23,42,0.10)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)';    e.currentTarget.style.boxShadow = '0 2px 8px rgba(15,23,42,0.05)'; }}
          >
            {/* bg blob */}
            <div style={{ position: 'absolute', top: -20, right: -20, width: 80, height: 80,
              borderRadius: '50%', background: c.grad, opacity: 0.08, filter: 'blur(16px)' }} />

            {/* icon */}
            <div style={{ width: 36, height: 36, borderRadius: 10, background: c.grad,
              boxShadow: `0 4px 12px ${c.glow}`, display: 'flex', alignItems: 'center',
              justifyContent: 'center', marginBottom: 16, position: 'relative' }}>
              <Icon size={16} color="#fff" />
            </div>

            {/* label */}
            <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em',
              color: '#94A3B8', marginBottom: 6, position: 'relative' }}>
              {c.label}
            </p>

            {/* value */}
            <p style={{ fontSize: 22, fontWeight: 900, color: '#0F172A', lineHeight: 1,
              letterSpacing: '-0.04em', fontFamily: "'Space Grotesk',sans-serif",
              position: 'relative', marginBottom: 8 }}>
              {c.format(val)}
            </p>

            {/* desc + trend */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative' }}>
              <span style={{ fontSize: 11, color: '#94A3B8', fontWeight: 500 }}>{c.desc}</span>
              <span style={{ fontSize: 10, fontWeight: 800, padding: '2px 7px', borderRadius: 99,
                background: c.glow, color: c.tColor }}>
                {c.trend}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default KPICards;
