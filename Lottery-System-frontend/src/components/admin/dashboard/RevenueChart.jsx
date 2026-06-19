import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp } from 'lucide-react';

const fmt = v => v >= 1000 ? `${(v / 1000).toFixed(1)}k` : `${v}`;

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12,
      boxShadow: '0 8px 24px rgba(15,23,42,0.12)', padding: '10px 14px', fontSize: 13 }}>
      <p style={{ fontWeight: 700, color: '#334155', marginBottom: 6 }}>{label}</p>
      {payload.map(e => (
        <p key={e.name} style={{ color: e.name === 'revenue' ? '#6366F1' : '#A5B4FC', fontWeight: 600, marginBottom: 2 }}>
          {e.name === 'revenue'
            ? `Revenue: ${Number(e.value).toLocaleString()} ETB`
            : `Tickets: ${Number(e.value).toLocaleString()}`}
        </p>
      ))}
    </div>
  );
};

const RevenueChart = ({ data, loading }) => {
  const chartData = Array.isArray(data) && data.length > 0 ? data : [];

  return (
    <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #F1F5F9',
      padding: 24, boxShadow: '0 2px 8px rgba(15,23,42,0.05)', height: '100%' }}>

      {/* header */}
      <div style={{ marginBottom: 20 }}>
        <p style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em',
          color: '#94A3B8', marginBottom: 4 }}>Analytics</p>
        <h3 style={{ fontSize: 15, fontWeight: 800, color: '#0F172A', letterSpacing: '-0.02em',
          fontFamily: "'Space Grotesk',sans-serif" }}>Weekly Revenue</h3>
      </div>

      {loading ? (
        <div style={{ height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: 32, height: 32, border: '3px solid #E0E7FF', borderTopColor: '#6366F1',
            borderRadius: '50%' }} className="animate-spin" />
        </div>
      ) : chartData.length === 0 ? (
        <div style={{ height: 220, display: 'flex', flexDirection: 'column', alignItems: 'center',
          justifyContent: 'center', color: '#94A3B8', gap: 12 }}>
          <div style={{ width: 48, height: 48, borderRadius: 14, background: '#F8FAFC',
            border: '1px solid #F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <TrendingUp size={22} color="#CBD5E1" />
          </div>
          <p style={{ fontSize: 13, fontWeight: 500 }}>No revenue data yet</p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={chartData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
            <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
            <YAxis yAxisId="revenue" tickFormatter={fmt} tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} width={42} />
            <YAxis yAxisId="tickets" orientation="right" tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} width={32} />
            <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(99,102,241,0.04)' }} />
            <Bar yAxisId="revenue" dataKey="revenue" fill="#6366F1" radius={[4,4,0,0]} maxBarSize={36} />
            <Bar yAxisId="tickets" dataKey="tickets" fill="#C7D2FE" radius={[4,4,0,0]} maxBarSize={36} />
          </BarChart>
        </ResponsiveContainer>
      )}

      {/* legend */}
      {!loading && chartData.length > 0 && (
        <div style={{ display: 'flex', gap: 16, marginTop: 12 }}>
          {[['#6366F1','Revenue'],['#C7D2FE','Tickets']].map(([c, l]) => (
            <span key={l} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#64748B', fontWeight: 500 }}>
              <span style={{ width: 10, height: 10, borderRadius: 3, background: c, display: 'inline-block' }} />
              {l}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export default RevenueChart;
