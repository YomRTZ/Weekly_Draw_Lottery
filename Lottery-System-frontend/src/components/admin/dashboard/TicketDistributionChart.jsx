import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { Ticket } from 'lucide-react';

const COLORS = ['#6366F1','#A855F7','#EC4899','#F59E0B','#10B981','#3B82F6'];

const ChartTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const { name, value, payload: p } = payload[0];
  return (
    <div style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12,
      boxShadow: '0 8px 24px rgba(15,23,42,0.12)', padding: '10px 14px', fontSize: 13 }}>
      <p style={{ fontWeight: 700, color: '#334155', marginBottom: 4 }}>{name}</p>
      <p style={{ color: '#64748B' }}>{value.toLocaleString()} tickets</p>
      <p style={{ color: '#94A3B8', fontSize: 11 }}>{p.percentage}% of total</p>
    </div>
  );
};

const TicketDistributionChart = ({ data, loading }) => {
  const chartData = Array.isArray(data) && data.length > 0
    ? data.map(d => ({ name: d.package, value: d.count, percentage: d.percentage }))
    : [];

  return (
    <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #F1F5F9',
      padding: 24, boxShadow: '0 2px 8px rgba(15,23,42,0.05)', height: '100%' }}>

      {/* header */}
      <div style={{ marginBottom: 20 }}>
        <p style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em',
          color: '#94A3B8', marginBottom: 4 }}>Breakdown</p>
        <h3 style={{ fontSize: 15, fontWeight: 800, color: '#0F172A', letterSpacing: '-0.02em',
          fontFamily: "'Space Grotesk',sans-serif" }}>Ticket Distribution</h3>
      </div>

      {loading ? (
        <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: 32, height: 32, border: '3px solid #E0E7FF', borderTopColor: '#6366F1',
            borderRadius: '50%' }} className="animate-spin" />
        </div>
      ) : chartData.length === 0 ? (
        <div style={{ height: 200, display: 'flex', flexDirection: 'column', alignItems: 'center',
          justifyContent: 'center', color: '#94A3B8', gap: 12 }}>
          <div style={{ width: 48, height: 48, borderRadius: 14, background: '#F8FAFC',
            border: '1px solid #F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Ticket size={22} color="#CBD5E1" />
          </div>
          <p style={{ fontSize: 13, fontWeight: 500 }}>No ticket data yet</p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie data={chartData} cx="50%" cy="50%" innerRadius={52} outerRadius={84}
              paddingAngle={3} dataKey="value">
              {chartData.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<ChartTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      )}

      {/* legend */}
      {!loading && chartData.length > 0 && (
        <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
          {chartData.map((item, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#64748B' }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: COLORS[i % COLORS.length], flexShrink: 0 }} />
                {item.name}
              </span>
              <span style={{ fontWeight: 700, color: '#334155' }}>
                {item.value.toLocaleString()} ({item.percentage}%)
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TicketDistributionChart;
