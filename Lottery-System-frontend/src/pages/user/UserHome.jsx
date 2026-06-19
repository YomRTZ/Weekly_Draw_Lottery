import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, Trophy, Users, Ticket,
  Zap, Shield, TrendingUp, Sparkles,
} from 'lucide-react';
import { useDraw } from '../../context/DrawContext';

/* ─── data ──────────────────────────────────────────────── */
const PACKAGES = [
  { name: 'Starter', tickets: 5,  price: 50,  color: '#6366F1', lightBg: '#EEF2FF' },
  { name: 'Popular', tickets: 10, price: 100, color: '#A855F7', lightBg: '#F5F3FF', hot: true },
  { name: 'Premium', tickets: 25, price: 250, color: '#EC4899', lightBg: '#FDF4FF' },
  { name: 'Mega',    tickets: 50, price: 500, color: '#F59E0B', lightBg: '#FFFBEB' },
];

const FEATURES = [
  { icon: Zap,        title: 'Instant Tickets', body: 'Issued immediately after purchase — no waiting.',   color: '#6366F1', lightBg: '#EEF2FF' },
  { icon: Shield,     title: 'Secure & Fair',   body: 'Cryptographically verified random draw each week.', color: '#A855F7', lightBg: '#F5F3FF' },
  { icon: TrendingUp, title: 'Weekly Payouts',  body: 'Winners paid out every Saturday, no delays.',      color: '#10B981', lightBg: '#F0FDF4' },
];

const BALLS = [
  { n: 7,  size: 80,  left: '28%', top: '8%',  delay: 0,   dur: 3.2, grad: 'linear-gradient(135deg,#6366F1,#4338CA)', glow: 'rgba(99,102,241,.55)'   },
  { n: 23, size: 96,  left: '52%', top: '28%', delay: 0.6, dur: 3.6, grad: 'linear-gradient(135deg,#A855F7,#7C3AED)', glow: 'rgba(168,85,247,.55)'   },
  { n: 41, size: 68,  left: '70%', top: '4%',  delay: 1.1, dur: 4.0, grad: 'linear-gradient(135deg,#EC4899,#DB2777)', glow: 'rgba(236,72,153,.55)'   },
  { n: 15, size: 60,  left: '8%',  top: '52%', delay: 0.4, dur: 3.4, grad: 'linear-gradient(135deg,#F59E0B,#D97706)', glow: 'rgba(245,158,11,.55)'   },
  { n: 8,  size: 74,  left: '44%', top: '62%', delay: 0.9, dur: 3.8, grad: 'linear-gradient(135deg,#10B981,#059669)', glow: 'rgba(16,185,129,.55)'   },
];

const TICKER = [
  'Weekly draws every Saturday','Instant ticket delivery','Secure & transparent',
  "Ethiopia's #1 platform",'1,200+ happy winners','No hidden fees','Instant wallet payments',
];

/* ─── tiny components ───────────────────────────────────── */
const Ball = ({ n, size, grad, glow, left, top, delay, dur }) => (
  <div
    className="lottery-ball animate-float"
    style={{ position:'absolute', left, top, width:size, height:size,
      background:grad, fontSize:size*0.32, color:'#fff',
      boxShadow:`0 8px 28px ${glow}`,
      animationDelay:`${delay}s`, animationDuration:`${dur}s` }}
  >{n}</div>
);

const TickerStrip = () => {
  const items = [...TICKER, ...TICKER];
  return (
    <div style={{ background:'#0F0C29', borderTop:'1px solid rgba(99,102,241,.25)', borderBottom:'1px solid rgba(99,102,241,.25)', overflow:'hidden', padding:'10px 0' }}>
      <div className="ticker-track animate-ticker" style={{ display:'flex', gap:'3rem', whiteSpace:'nowrap', willChange:'transform' }}>
        {items.map((t, i) => (
          <span key={i} style={{ display:'inline-flex', alignItems:'center', gap:10, fontSize:11, fontWeight:700, color:'rgba(165,180,252,.85)', textTransform:'uppercase', letterSpacing:'0.1em', flexShrink:0 }}>
            <span style={{ width:6, height:6, borderRadius:'50%', background:'#6366F1', flexShrink:0 }} />
            {t}
          </span>
        ))}
      </div>
    </div>
  );
};

/* ─── page ──────────────────────────────────────────────── */
export default function UserHome() {
  const { currentDraw, fetchCurrentDraw } = useDraw();
  const [vis, setVis] = useState(false);

  useEffect(() => {
    fetchCurrentDraw();
    const t = setTimeout(() => setVis(true), 60);
    return () => clearTimeout(t);
  }, []);

  const prize  = currentDraw?.prizePool ?? '22,500';
  const pcount = currentDraw?.players   ?? '127';
  const drawId = currentDraw?.id || currentDraw?.weekNumber || '—';

  return (
    <div style={{ overflowX:'hidden' }}>

      {/* ════════════════════════ HERO ════════════════════════ */}
      <section
        className="noise"
        style={{ position:'relative', overflow:'hidden', minHeight:600, display:'flex', alignItems:'center',
          background:'linear-gradient(135deg,#1E1B4B 0%,#312E81 35%,#4C1D95 70%,#1E1B4B 100%)' }}
      >
        {/* orbs */}
        <div className="orb orb-purple animate-orb" style={{ width:480, height:480, top:-120, left:-120, opacity:.6 }} />
        <div className="orb orb-blue   animate-orb" style={{ width:380, height:380, top:30,   right:0,   opacity:.45, animationDelay:'2.5s' }} />
        {/* dot grid */}
        <div style={{ position:'absolute', inset:0, pointerEvents:'none',
          backgroundImage:'radial-gradient(circle,rgba(255,255,255,.1) 1px,transparent 1px)',
          backgroundSize:'36px 36px' }} />

        <div style={{ position:'relative', zIndex:10, maxWidth:1280, margin:'0 auto', padding:'96px 32px', width:'100%' }}>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:56, alignItems:'center' }}>

            {/* left */}
            <div style={{ opacity: vis?1:0, transform: vis?'translateY(0)':'translateY(24px)', transition:'all .7s' }}>
              {/* live pill */}
              <div style={{ display:'inline-flex', alignItems:'center', gap:8, padding:'6px 16px', borderRadius:999,
                background:'rgba(255,255,255,.1)', border:'1px solid rgba(255,255,255,.2)',
                color:'#fff', fontSize:12, fontWeight:700, marginBottom:28, backdropFilter:'blur(8px)' }}>
                <span className="live-dot" />
                Draw #{drawId} · Live Now
              </div>

              <h1 style={{ fontSize:'clamp(2.6rem,5vw,3.8rem)', fontWeight:900, color:'#fff', lineHeight:1.0,
                letterSpacing:'-0.04em', fontFamily:"'Space Grotesk',sans-serif", marginBottom:0 }}>
                Your Ticket<br />
                <span style={{ background:'linear-gradient(135deg,#F59E0B,#F97316)', WebkitBackgroundClip:'text',
                  WebkitTextFillColor:'transparent', backgroundClip:'text' }}>
                  to the Win
                </span>
              </h1>

              <p style={{ marginTop:20, color:'rgba(199,210,254,.9)', fontSize:16, lineHeight:1.7, maxWidth:420 }}>
                Join thousands of players in Ethiopia's most trusted weekly lottery and win life-changing prizes every Saturday.
              </p>

              {/* CTA buttons */}
              <div style={{ marginTop:36, display:'flex', flexWrap:'wrap', gap:12 }}>
                <Link to="/buy-tickets" style={{ display:'inline-flex', alignItems:'center', gap:8,
                  padding:'14px 28px', borderRadius:16, background:'#fff', color:'#4338CA',
                  fontSize:14.5, fontWeight:700, textDecoration:'none',
                  boxShadow:'0 8px 32px rgba(0,0,0,.25)', transition:'all .2s' }}
                  onMouseEnter={e=>{ e.currentTarget.style.background='#EEF2FF'; e.currentTarget.style.transform='translateY(-2px)'; }}
                  onMouseLeave={e=>{ e.currentTarget.style.background='#fff'; e.currentTarget.style.transform='translateY(0)'; }}
                >
                  Buy Tickets <ArrowRight size={16} />
                </Link>
                <Link to="/draw-results" style={{ display:'inline-flex', alignItems:'center', gap:8,
                  padding:'14px 28px', borderRadius:16, background:'rgba(255,255,255,.1)',
                  border:'1.5px solid rgba(255,255,255,.2)', color:'#fff', fontSize:14.5, fontWeight:600,
                  textDecoration:'none', backdropFilter:'blur(8px)', transition:'all .2s' }}
                  onMouseEnter={e=>e.currentTarget.style.background='rgba(255,255,255,.2)'}
                  onMouseLeave={e=>e.currentTarget.style.background='rgba(255,255,255,.1)'}
                >
                  View Results
                </Link>
              </div>

              {/* stat chips */}
              <div style={{ marginTop:36, display:'flex', flexWrap:'wrap', gap:10 }}>
                {[
                  { icon: Trophy, val:`${prize} ETB`, label:'Prize pool'    },
                  { icon: Users,  val:`${pcount}+`,   label:'Players'       },
                  { icon: Ticket, val:'850+',          label:'Total winners' },
                ].map(({ icon:Icon, val, label }) => (
                  <div key={label} style={{ display:'inline-flex', alignItems:'center', gap:10,
                    padding:'10px 16px', borderRadius:14, background:'rgba(255,255,255,.1)',
                    border:'1px solid rgba(255,255,255,.15)', backdropFilter:'blur(6px)' }}>
                    <Icon size={15} color='rgba(199,210,254,.9)' />
                    <div>
                      <div style={{ color:'#fff', fontWeight:900, fontSize:13, lineHeight:1 }}>{val}</div>
                      <div style={{ color:'rgba(165,180,252,.7)', fontSize:11, fontWeight:500, marginTop:2 }}>{label}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* right: floating balls — desktop only */}
            <div className="hidden lg:block" style={{ position:'relative', height:340, opacity:vis?1:0, transition:'opacity .7s .2s' }}>
              {BALLS.map(b => <Ball key={b.n} {...b} />)}
              <div style={{ position:'absolute', top:'50%', left:'50%', transform:'translate(-50%,-50%)',
                width:192, height:192, borderRadius:'50%', background:'rgba(99,102,241,.15)',
                filter:'blur(48px)' }} className="animate-glow" />
            </div>

          </div>
        </div>
      </section>

      {/* ════════════════════ TICKER ═══════════════════════════ */}
      <TickerStrip />

      {/* ═══════════════════ PACKAGES ══════════════════════════ */}
      <section style={{ background:'#fff', padding:'80px 0' }}>
        <div style={{ maxWidth:1280, margin:'0 auto', padding:'0 32px' }}>

          {/* header */}
          <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between', marginBottom:40 }}>
            <div>
              <p style={{ fontSize:11, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.08em', color:'#94A3B8', marginBottom:6 }}>
                Choose your pack
              </p>
              <h2 style={{ fontSize:'clamp(1.5rem,3vw,2rem)', fontWeight:900, color:'#0F172A',
                letterSpacing:'-0.035em', fontFamily:"'Space Grotesk',sans-serif" }}>
                Ticket Packages
              </h2>
            </div>
            <Link to="/buy-tickets" style={{ fontSize:13, fontWeight:700, color:'#6366F1', textDecoration:'none', display:'flex', alignItems:'center', gap:4 }}>
              Buy now →
            </Link>
          </div>

          {/* cards grid */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:20 }}>
            {PACKAGES.map((pkg) => (
              <Link key={pkg.name} to="/buy-tickets" style={{ textDecoration:'none', display:'flex', flexDirection:'column',
                background:'#fff', borderRadius:24,
                border: pkg.hot ? `2px solid ${pkg.color}` : '1.5px solid #E2E8F0',
                boxShadow: pkg.hot ? `0 8px 32px ${pkg.color}30` : '0 2px 12px rgba(15,23,42,.07)',
                overflow:'hidden', position:'relative',
                transition:'transform .2s, box-shadow .2s',
              }}
                onMouseEnter={e=>{ e.currentTarget.style.transform='translateY(-4px)'; e.currentTarget.style.boxShadow=`0 16px 40px ${pkg.color}30`; }}
                onMouseLeave={e=>{ e.currentTarget.style.transform='translateY(0)'; e.currentTarget.style.boxShadow=pkg.hot?`0 8px 32px ${pkg.color}30`:'0 2px 12px rgba(15,23,42,.07)'; }}
              >
                {/* color top bar */}
                <div style={{ height:5, background:`linear-gradient(90deg,${pkg.color},${pkg.color}88)`, flexShrink:0 }} />

                {/* hot badge */}
                {pkg.hot && (
                  <div style={{ position:'absolute', top:16, right:14 }}>
                    <span style={{ display:'inline-flex', alignItems:'center', gap:4,
                      padding:'4px 10px', borderRadius:999, fontSize:10, fontWeight:800,
                      color:'#fff', background:pkg.color, boxShadow:`0 4px 12px ${pkg.color}55`,
                      textTransform:'uppercase', letterSpacing:'0.04em' }}>
                      <Sparkles size={10} /> Popular
                    </span>
                  </div>
                )}

                {/* body */}
                <div style={{ padding:'24px 24px 28px', display:'flex', flexDirection:'column', flex:1 }}>
                  {/* icon */}
                  <div style={{ width:44, height:44, borderRadius:14, background:pkg.lightBg,
                    display:'flex', alignItems:'center', justifyContent:'center', marginBottom:20 }}>
                    <Ticket size={20} color={pkg.color} />
                  </div>

                  {/* name */}
                  <p style={{ fontSize:11, fontWeight:800, textTransform:'uppercase',
                    letterSpacing:'0.1em', color:pkg.color, marginBottom:8 }}>
                    {pkg.name}
                  </p>

                  {/* price */}
                  <p style={{ fontSize:32, fontWeight:900, color:'#0F172A', lineHeight:1,
                    letterSpacing:'-0.04em', fontFamily:"'Space Grotesk',sans-serif" }}>
                    {pkg.price}
                    <span style={{ fontSize:14, fontWeight:600, color:'#94A3B8', marginLeft:4 }}>ETB</span>
                  </p>

                  {/* tickets */}
                  <p style={{ fontSize:13, color:'#64748B', marginTop:8, fontWeight:500,
                    display:'flex', alignItems:'center', gap:5 }}>
                    <Ticket size={12} color={pkg.color} />
                    {pkg.tickets} lottery tickets
                  </p>

                  <div style={{ flex:1, minHeight:16 }} />

                  {/* button */}
                  <div style={{ marginTop:20, padding:'10px 0', borderRadius:12, textAlign:'center',
                    fontSize:13, fontWeight:700,
                    background: pkg.hot ? pkg.color : pkg.lightBg,
                    color:      pkg.hot ? '#fff'    : pkg.color }}>
                    Select Pack →
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════ FEATURES ═════════════════════════ */}
      <section style={{ background:'linear-gradient(160deg,#F0F4FF 0%,#F8F0FF 60%,#FFF0F8 100%)',
        borderTop:'1px solid #E8E0F8', padding:'80px 0' }}>
        <div style={{ maxWidth:1280, margin:'0 auto', padding:'0 32px' }}>

          {/* header */}
          <div style={{ textAlign:'center', marginBottom:48 }}>
            <p style={{ fontSize:11, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.08em', color:'#94A3B8', marginBottom:8 }}>
              Why choose us
            </p>
            <h2 style={{ fontSize:'clamp(1.75rem,3vw,2.25rem)', fontWeight:900, color:'#0F172A',
              letterSpacing:'-0.035em', fontFamily:"'Space Grotesk',sans-serif", marginBottom:12 }}>
              Built for trust
            </h2>
            <p style={{ color:'#64748B', fontSize:15, maxWidth:380, margin:'0 auto', lineHeight:1.65 }}>
              Ethiopia's most transparent and reliable lottery platform.
            </p>
          </div>

          {/* cards */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(260px,1fr))', gap:24 }}>
            {FEATURES.map((f) => (
              <div key={f.title} style={{ background:'#fff', borderRadius:24, padding:32,
                border:'1.5px solid #EBE8F8',
                boxShadow:'0 4px 24px rgba(99,102,241,.07)',
                transition:'transform .2s, box-shadow .2s' }}
                onMouseEnter={e=>{ e.currentTarget.style.transform='translateY(-4px)'; e.currentTarget.style.boxShadow='0 12px 40px rgba(99,102,241,.12)'; }}
                onMouseLeave={e=>{ e.currentTarget.style.transform='translateY(0)';    e.currentTarget.style.boxShadow='0 4px 24px rgba(99,102,241,.07)'; }}
              >
                <div style={{ width:56, height:56, borderRadius:18, background:f.lightBg,
                  display:'flex', alignItems:'center', justifyContent:'center', marginBottom:24 }}>
                  <f.icon size={24} color={f.color} />
                </div>
                <h3 style={{ fontSize:16, fontWeight:800, color:'#0F172A', marginBottom:10,
                  letterSpacing:'-0.02em', fontFamily:"'Space Grotesk',sans-serif" }}>
                  {f.title}
                </h3>
                <p style={{ fontSize:13.5, color:'#64748B', lineHeight:1.65 }}>{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}
