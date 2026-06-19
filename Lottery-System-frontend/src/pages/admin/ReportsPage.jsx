import { useEffect, useState } from 'react';
import { Download, TrendingUp, DollarSign, Users, Ticket, ArrowUpRight } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from 'recharts';
import AdminService from '../../services/admin.service';

const STATS = [
  { key:'revenue', label:'Total Revenue', suffix:' ETB', grad:'linear-gradient(135deg,#6366F1,#4F46E5)', glow:'rgba(99,102,241,0.22)',  icon:DollarSign, change:'+15.3%' },
  { key:'tickets', label:'Total Tickets', suffix:'',     grad:'linear-gradient(135deg,#A855F7,#7C3AED)', glow:'rgba(168,85,247,0.22)', icon:Ticket,     change:'+8.2%'  },
  { key:'users',   label:'Total Users',   suffix:'',     grad:'linear-gradient(135deg,#10B981,#059669)', glow:'rgba(16,185,129,0.22)',  icon:Users,      change:'+12.5%' },
  { key:'payout',  label:'Total Payout',  suffix:' ETB', grad:'linear-gradient(135deg,#F59E0B,#D97706)', glow:'rgba(245,158,11,0.22)',  icon:TrendingUp, change:'+22.3%' },
];

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:'#fff', border:'1px solid #E2E8F0', borderRadius:12,
      boxShadow:'0 8px 24px rgba(15,23,42,0.12)', padding:'10px 14px', fontSize:13 }}>
      <p style={{ fontWeight:700, color:'#334155', marginBottom:6 }}>{label}</p>
      {payload.map(e => (
        <p key={e.name} style={{ color:e.name==='Revenue'?'#6366F1':'#A5B4FC', fontWeight:600, marginBottom:2 }}>
          {e.name}: {Number(e.value).toLocaleString()}{e.name==='Revenue'?' ETB':''}
        </p>
      ))}
    </div>
  );
};

const ReportsPage = () => {
  const [values,   setValues]   = useState({ revenue:0, tickets:0, users:0, payout:0 });
  const [chart,    setChart]    = useState([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const res = await AdminService.getLotteryStats();
        if (res.success && res.data) {
          const d = res.data;
          setValues({ revenue:d.totalRevenue||0, tickets:d.totalTickets||0,
                      users:d.totalUsers||0,     payout:d.totalPayout||0 });
          if (Array.isArray(d.weeklyRevenueChart) && d.weeklyRevenueChart.length) {
            setChart(d.weeklyRevenueChart.map(w => ({
              week:w.week, Revenue:w.revenue??0, Tickets:w.tickets??0,
            })));
          }
        }
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    })();
  }, []);

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:24 }}>

      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:12 }}>
        <div>
          <h1 style={{ fontSize:22, fontWeight:900, color:'#0F172A', letterSpacing:'-0.04em',
            fontFamily:"'Space Grotesk',sans-serif", marginBottom:2 }}>Reports</h1>
          <p style={{ fontSize:13.5, color:'#64748B' }}>Comprehensive platform analytics</p>
        </div>
        <button style={{ display:'inline-flex', alignItems:'center', gap:7, padding:'10px 18px',
          borderRadius:12, fontSize:13.5, fontWeight:700,
          background:'linear-gradient(135deg,#6366F1,#4F46E5)', color:'#fff',
          border:'none', cursor:'pointer', fontFamily:'inherit',
          boxShadow:'0 4px 14px rgba(99,102,241,0.35)', transition:'all .18s' }}
          onMouseEnter={e=>{ e.currentTarget.style.transform='translateY(-1px)'; }}
          onMouseLeave={e=>{ e.currentTarget.style.transform='translateY(0)'; }}>
          <Download size={15}/> Export Report
        </button>
      </div>

      {/* KPI cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))', gap:16 }}>
        {STATS.map(s => {
          const Icon = s.icon;
          return (
            <div key={s.key} style={{ background:'#fff', borderRadius:16, border:'1px solid #F1F5F9',
              padding:20, position:'relative', overflow:'hidden',
              boxShadow:'0 2px 8px rgba(15,23,42,0.05)', transition:'transform .2s, box-shadow .2s' }}
              onMouseEnter={e=>{ e.currentTarget.style.transform='translateY(-3px)'; e.currentTarget.style.boxShadow='0 8px 24px rgba(15,23,42,0.10)'; }}
              onMouseLeave={e=>{ e.currentTarget.style.transform='translateY(0)';    e.currentTarget.style.boxShadow='0 2px 8px rgba(15,23,42,0.05)'; }}>
              {/* bg blob */}
              <div style={{ position:'absolute', top:-16, right:-16, width:72, height:72,
                borderRadius:'50%', background:s.grad, opacity:.08, filter:'blur(14px)' }}/>
              {/* icon */}
              <div style={{ width:36, height:36, borderRadius:10, background:s.grad,
                boxShadow:`0 4px 12px ${s.glow}`, display:'flex', alignItems:'center',
                justifyContent:'center', marginBottom:14, position:'relative' }}>
                <Icon size={16} color="#fff"/>
              </div>
              <p style={{ fontSize:11, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.07em',
                color:'#94A3B8', marginBottom:5, position:'relative' }}>{s.label}</p>
              {loading
                ? <div style={{ height:24, width:'65%', background:'#F1F5F9', borderRadius:6 }} className="animate-pulse"/>
                : <p style={{ fontSize:22, fontWeight:900, color:'#0F172A', lineHeight:1,
                    letterSpacing:'-0.04em', fontFamily:"'Space Grotesk',sans-serif",
                    position:'relative', marginBottom:8 }}>
                    {values[s.key].toLocaleString()}{s.suffix}
                  </p>}
              <div style={{ display:'flex', alignItems:'center', gap:4, position:'relative' }}>
                <ArrowUpRight size={12} color="#059669"/>
                <span style={{ fontSize:11, fontWeight:700, color:'#059669' }}>{s.change}</span>
                <span style={{ fontSize:11, color:'#94A3B8', fontWeight:500 }}>vs last month</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Chart */}
      <div style={{ background:'#fff', borderRadius:16, border:'1px solid #F1F5F9',
        padding:24, boxShadow:'0 2px 8px rgba(15,23,42,0.05)' }}>
        <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between',
          marginBottom:20, flexWrap:'wrap', gap:12 }}>
          <div>
            <p style={{ fontSize:10, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.08em',
              color:'#94A3B8', marginBottom:4 }}>Overview</p>
            <h3 style={{ fontSize:16, fontWeight:800, color:'#0F172A', letterSpacing:'-0.02em',
              fontFamily:"'Space Grotesk',sans-serif" }}>Weekly Trends</h3>
          </div>
          {/* legend */}
          <div style={{ display:'flex', gap:16 }}>
            {[['#6366F1','Revenue'],['#C7D2FE','Tickets']].map(([c,l])=>(
              <span key={l} style={{ display:'flex', alignItems:'center', gap:6, fontSize:12, color:'#64748B', fontWeight:600 }}>
                <span style={{ width:10, height:10, borderRadius:3, background:c, display:'inline-block' }}/>
                {l}
              </span>
            ))}
          </div>
        </div>

        {loading ? (
          <div style={{ height:260, display:'flex', alignItems:'center', justifyContent:'center' }}>
            <div style={{ width:32, height:32, border:'3px solid #E0E7FF', borderTopColor:'#6366F1',
              borderRadius:'50%' }} className="animate-spin"/>
          </div>
        ) : chart.length === 0 ? (
          <div style={{ height:260, display:'flex', flexDirection:'column', alignItems:'center',
            justifyContent:'center', gap:12, color:'#94A3B8' }}>
            <div style={{ width:52, height:52, borderRadius:14, background:'#F8FAFC',
              border:'1px solid #F1F5F9', display:'flex', alignItems:'center', justifyContent:'center' }}>
              <TrendingUp size={24} color="#CBD5E1"/>
            </div>
            <p style={{ fontSize:14, fontWeight:600 }}>No report data yet</p>
            <p style={{ fontSize:12, color:'#CBD5E1' }}>Stats appear once draws are completed</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={chart} margin={{ top:4, right:4, left:0, bottom:0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false}/>
              <XAxis dataKey="week" tick={{ fontSize:11, fill:'#94A3B8' }} axisLine={false} tickLine={false}/>
              <YAxis tick={{ fontSize:10, fill:'#94A3B8' }} axisLine={false} tickLine={false} width={48}
                tickFormatter={v => v>=1000?`${(v/1000).toFixed(1)}k`:v}/>
              <Tooltip content={<ChartTooltip/>} cursor={{ fill:'rgba(99,102,241,0.04)' }}/>
              <Bar dataKey="Revenue" fill="#6366F1" radius={[5,5,0,0]} maxBarSize={40}/>
              <Bar dataKey="Tickets" fill="#C7D2FE" radius={[5,5,0,0]} maxBarSize={40}/>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};

export default ReportsPage;
