import { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Mail, Shield, CheckCircle, AlertCircle,
  Send, ArrowLeft, Clock, Sparkles, X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';

/* ─── feedback banner ───────────────────────────────────── */
const Feedback = ({ msg, type }) => {
  if (!msg) return null;
  const isErr = type === 'error';
  return (
    <div style={{
      display:'flex', alignItems:'center', gap:10,
      padding:'12px 16px', borderRadius:12, fontSize:13, fontWeight:500,
      background: isErr ? '#FEF2F2' : '#EEF2FF',
      color:      isErr ? '#DC2626' : '#4338CA',
      border:     `1px solid ${isErr ? '#FECACA' : '#C7D2FE'}`,
    }}>
      {isErr
        ? <AlertCircle size={15} style={{ flexShrink:0 }} />
        : <CheckCircle size={15} style={{ flexShrink:0 }} />}
      {msg}
    </div>
  );
};

/* ─── ball decoration ───────────────────────────────────── */
const BALL_DATA = [
  { n:7,  g:'linear-gradient(135deg,#6366F1,#4338CA)', d:0   },
  { n:23, g:'linear-gradient(135deg,#A855F7,#7C3AED)', d:0.4 },
  { n:41, g:'linear-gradient(135deg,#EC4899,#DB2777)', d:0.8 },
  { n:15, g:'linear-gradient(135deg,#F59E0B,#D97706)', d:1.2 },
  { n:8,  g:'linear-gradient(135deg,#10B981,#059669)', d:1.6 },
];

/* ─── main component ────────────────────────────────────── */
const OTPLogin = () => {
  const [email,   setEmail]   = useState('');
  const [otp,     setOtp]     = useState(['','','','','','']);
  const [step,    setStep]    = useState('email');
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');
  const [success, setSuccess] = useState('');
  const [timer,   setTimer]   = useState(0);
  const inputs   = useRef([]);
  const navigate = useNavigate();
  const { sendOtp, verifyOtp, resendOtp } = useAuth();

  useEffect(() => { if (step === 'otp') inputs.current[0]?.focus(); }, [step]);
  useEffect(() => {
    if (timer <= 0) return;
    const id = setInterval(() => setTimer(t => t - 1), 1000);
    return () => clearInterval(id);
  }, [timer]);

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess(''); setLoading(true);
    const res = await sendOtp(email);
    if (res.success) { setSuccess('Code sent — check your inbox.'); setStep('otp'); setTimer(60); }
    else setError(res.message || 'Failed to send code.');
    setLoading(false);
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    const code = otp.join('');
    if (code.length !== 6) { setError('Please enter all 6 digits.'); return; }
    setError(''); setSuccess(''); setLoading(true);
    const res = await verifyOtp(email, code);
    if (res.success) {
      setSuccess('Verified! Redirecting…');
      setTimeout(() => {
        const u = res.user || JSON.parse(localStorage.getItem('user') || '{}');
        navigate(u?.role === 'Admin' ? '/admin/dashboard' : '/');
      }, 700);
    } else {
      setError(res.message || 'Invalid code. Please try again.');
      setOtp(['','','','','','']);
      inputs.current[0]?.focus();
    }
    setLoading(false);
  };

  const handleChange = (i, v) => {
    if (!/^\d*$/.test(v)) return;
    const next = [...otp]; next[i] = v.slice(0, 1); setOtp(next);
    if (v && i < 5) inputs.current[i + 1]?.focus();
  };

  const handleKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !otp[i] && i > 0) inputs.current[i - 1]?.focus();
  };

  const handleResend = async () => {
    if (timer > 0) return;
    setError(''); setSuccess(''); setLoading(true);
    const res = await resendOtp(email);
    if (res.success) {
      setSuccess('New code sent.');
      setTimer(60);
      setOtp(['','','','','','']);
      inputs.current[0]?.focus();
    } else setError(res.message || 'Failed to resend.');
    setLoading(false);
  };

  /* ── shared input style ── */
  const inputStyle = {
    display:'block', width:'100%',
    padding:'12px 16px 12px 44px',
    background:'#F8FAFC', border:'1.5px solid #E2E8F0',
    borderRadius:12, fontSize:14, color:'#0F172A',
    outline:'none', fontFamily:'inherit', transition:'border-color .15s, box-shadow .15s',
  };

  /* ── shared primary button style ── */
  const btnPrimary = {
    display:'flex', alignItems:'center', justifyContent:'center', gap:8,
    width:'100%', padding:'14px 0', borderRadius:12,
    background:'linear-gradient(135deg,#6366F1,#4F46E5)',
    color:'#fff', fontSize:14, fontWeight:700,
    border:'none', cursor: loading ? 'not-allowed' : 'pointer',
    opacity: loading ? 0.7 : 1,
    fontFamily:'inherit', transition:'all .18s',
    boxShadow:'0 4px 16px rgba(99,102,241,0.35)',
  };

  return (
    <div style={{ minHeight:'100vh', display:'flex', overflow:'hidden', fontFamily:"'Inter',system-ui,sans-serif" }}>

      {/* ══════════════════════════════════
          LEFT PANEL — branding (desktop)
      ══════════════════════════════════ */}
      <div style={{
        width:'45%', flexShrink:0,
        background:'linear-gradient(135deg,#1E1B4B 0%,#312E81 40%,#4C1D95 100%)',
        display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
        padding:64, position:'relative', overflow:'hidden',
      }} className="hidden lg:flex">

        {/* orb blobs */}
        <div className="orb orb-purple animate-orb"
          style={{ width:360, height:360, top:-80, left:-80, opacity:.65 }} />
        <div className="orb orb-blue animate-orb"
          style={{ width:280, height:280, bottom:40, right:20, opacity:.5, animationDelay:'3s' }} />
        <div className="orb orb-gold"
          style={{ width:200, height:200, top:'35%', right:0, opacity:.35 }} />

        {/* dot grid */}
        <div style={{ position:'absolute', inset:0, pointerEvents:'none',
          backgroundImage:'radial-gradient(circle,rgba(255,255,255,.08) 1px,transparent 1px)',
          backgroundSize:'32px 32px' }} />

        <div style={{ position:'relative', zIndex:10, textAlign:'center', maxWidth:320 }}>

          {/* logo mark */}
          <div style={{
            width:72, height:72, borderRadius:22,
            background:'rgba(255,255,255,.12)',
            backdropFilter:'blur(12px)',
            border:'1.5px solid rgba(255,255,255,.22)',
            boxShadow:'0 8px 32px rgba(99,102,241,.3)',
            display:'flex', alignItems:'center', justifyContent:'center',
            margin:'0 auto 24px',
          }}>
            <Sparkles size={32} color="#fff" />
          </div>

          <h1 style={{ fontSize:36, fontWeight:900, color:'#fff', letterSpacing:'-0.04em',
            fontFamily:"'Space Grotesk',sans-serif", marginBottom:12 }}>
            LotteryHub
          </h1>
          <p style={{ color:'rgba(199,210,254,.85)', fontSize:15, lineHeight:1.65 }}>
            Ethiopia's most trusted weekly lottery. Win life-changing prizes every Saturday.
          </p>

          {/* floating balls row */}
          <div style={{ display:'flex', justifyContent:'center', gap:12, marginTop:40 }}>
            {BALL_DATA.map(({ n, g, d }) => (
              <div key={n} className="lottery-ball animate-float" style={{
                width:48, height:48, fontSize:14,
                background:g, color:'#fff',
                boxShadow:'0 6px 20px rgba(0,0,0,.35)',
                animationDelay:`${d}s`, animationDuration:'2.8s',
              }}>{n}</div>
            ))}
          </div>

          {/* stats row */}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:12, marginTop:36 }}>
            {[['1,200+','Players'],['850+','Winners'],['100%','Secure']].map(([val, lbl]) => (
              <div key={lbl} style={{
                background:'rgba(255,255,255,.1)', backdropFilter:'blur(8px)',
                border:'1px solid rgba(255,255,255,.15)', borderRadius:14, padding:'12px 8px',
              }}>
                <p style={{ fontSize:18, fontWeight:900, color:'#fff', lineHeight:1,
                  fontFamily:"'Space Grotesk',sans-serif" }}>{val}</p>
                <p style={{ fontSize:11, color:'rgba(165,180,252,.8)', marginTop:4, fontWeight:600 }}>{lbl}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════
          RIGHT PANEL — form
      ══════════════════════════════════ */}
      <div style={{
        flex:1, background:'#F8FAFC',
        display:'flex', alignItems:'center', justifyContent:'center',
        padding:24, position:'relative',
      }}>

        {/* ✕ Close button — top right */}
        <Link to="/" style={{
          position:'absolute', top:20, right:20,
          width:38, height:38, borderRadius:10,
          background:'#fff', border:'1.5px solid #E2E8F0',
          display:'flex', alignItems:'center', justifyContent:'center',
          color:'#64748B', textDecoration:'none',
          boxShadow:'0 1px 4px rgba(15,23,42,.06)',
          transition:'all .15s', zIndex:10,
        }}
          onMouseEnter={e=>{ e.currentTarget.style.background='#F1F5F9'; e.currentTarget.style.borderColor='#CBD5E1'; }}
          onMouseLeave={e=>{ e.currentTarget.style.background='#fff';    e.currentTarget.style.borderColor='#E2E8F0'; }}
          title="Back to home"
        >
          <X size={17} />
        </Link>

        <div style={{ width:'100%', maxWidth:400 }} className="animate-fadeUp">

          {/* mobile logo */}
          <div style={{ textAlign:'center', marginBottom:32, display:'block' }} className="lg:hidden">
            <div style={{
              width:56, height:56, borderRadius:18, margin:'0 auto 12px',
              background:'linear-gradient(135deg,#6366F1,#4F46E5)',
              boxShadow:'0 8px 20px rgba(99,102,241,.4)',
              display:'flex', alignItems:'center', justifyContent:'center',
            }}>
              <Sparkles size={24} color="#fff" />
            </div>
            <h1 style={{ fontSize:22, fontWeight:900, color:'#0F172A',
              fontFamily:"'Space Grotesk',sans-serif" }}>LotteryHub</h1>
          </div>

          {/* heading */}
          <div style={{ marginBottom:28 }}>
            <h2 style={{ fontSize:26, fontWeight:900, color:'#0F172A', letterSpacing:'-0.04em',
              fontFamily:"'Space Grotesk',sans-serif", marginBottom:6 }}>
              {step === 'email' ? 'Welcome back' : 'Check your email'}
            </h2>
            <p style={{ fontSize:14, color:'#64748B', lineHeight:1.6 }}>
              {step === 'email'
                ? 'Sign in with your email — no password needed.'
                : `We sent a 6-digit code to ${email}`}
            </p>
          </div>

          {/* card */}
          <div style={{
            background:'#fff', borderRadius:20, padding:28,
            border:'1.5px solid #E8EDF4',
            boxShadow:'0 4px 24px rgba(15,23,42,.08)',
          }}>

            {/* ── EMAIL STEP ── */}
            {step === 'email' && (
              <form onSubmit={handleEmailSubmit} style={{ display:'flex', flexDirection:'column', gap:16 }}>
                <div>
                  <label style={{ display:'block', fontSize:13, fontWeight:600, color:'#334155', marginBottom:6 }}>
                    Email address
                  </label>
                  <div style={{ position:'relative' }}>
                    <Mail size={16} color="#94A3B8" style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', pointerEvents:'none' }} />
                    <input
                      type="email" value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      required disabled={loading}
                      style={inputStyle}
                      onFocus={e => { e.target.style.borderColor='#6366F1'; e.target.style.boxShadow='0 0 0 3px rgba(99,102,241,.12)'; e.target.style.background='#fff'; }}
                      onBlur={e =>  { e.target.style.borderColor='#E2E8F0'; e.target.style.boxShadow='none'; }}
                    />
                  </div>
                </div>

                <Feedback msg={error}   type="error"   />
                <Feedback msg={success} type="success" />

                <button type="submit" disabled={loading} style={btnPrimary}
                  onMouseEnter={e => { if (!loading) e.currentTarget.style.transform='translateY(-1px)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform='translateY(0)'; }}
                >
                  {loading
                    ? <span style={{ width:16, height:16, border:'2px solid rgba(255,255,255,.3)', borderTopColor:'#fff', borderRadius:'50%' }} className="animate-spin" />
                    : <><Send size={15} /> Send code</>}
                </button>
              </form>
            )}

            {/* ── OTP STEP ── */}
            {step === 'otp' && (
              <form onSubmit={handleOtpSubmit} style={{ display:'flex', flexDirection:'column', gap:18 }}>

                <p style={{ textAlign:'center', fontSize:13, fontWeight:600, color:'#334155', marginBottom:4 }}>
                  Enter the 6-digit code
                </p>

                {/* OTP boxes */}
                <div style={{ display:'flex', justifyContent:'center', gap:10 }}>
                  {otp.map((d, i) => (
                    <input
                      key={i}
                      ref={el => inputs.current[i] = el}
                      type="text" inputMode="numeric" maxLength="1" value={d}
                      onChange={e => handleChange(i, e.target.value)}
                      onKeyDown={e => handleKeyDown(i, e)}
                      disabled={loading}
                      onFocus={e => { e.target.select(); e.target.style.borderColor='#6366F1'; e.target.style.boxShadow='0 0 0 3px rgba(99,102,241,.15)'; e.target.style.background='#fff'; }}
                      onBlur={e =>  { e.target.style.borderColor='#E2E8F0'; e.target.style.boxShadow='none'; }}
                      style={{
                        width:48, height:56, textAlign:'center',
                        fontSize:22, fontWeight:900, color:'#0F172A',
                        background:'#F8FAFC', border:'2px solid #E2E8F0',
                        borderRadius:14, outline:'none', fontFamily:"'Space Grotesk',sans-serif",
                        transition:'border-color .15s, box-shadow .15s',
                      }}
                    />
                  ))}
                </div>

                {/* change email / resend row */}
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                  <button type="button" disabled={loading}
                    onClick={() => { setStep('email'); setError(''); setSuccess(''); }}
                    style={{ display:'flex', alignItems:'center', gap:5, fontSize:13, fontWeight:600,
                      color:'#94A3B8', background:'none', border:'none', cursor:'pointer', padding:0,
                      fontFamily:'inherit' }}>
                    <ArrowLeft size={14} /> Change email
                  </button>
                  <button type="button" disabled={timer > 0 || loading} onClick={handleResend}
                    style={{ fontSize:13, fontWeight:700, background:'none', border:'none',
                      cursor: timer > 0 ? 'not-allowed' : 'pointer', padding:0, fontFamily:'inherit',
                      color: timer > 0 ? '#94A3B8' : '#6366F1' }}>
                    {timer > 0
                      ? <span style={{ display:'flex', alignItems:'center', gap:4 }}><Clock size={13} /> {timer}s</span>
                      : 'Resend code'}
                  </button>
                </div>

                <Feedback msg={error}   type="error"   />
                <Feedback msg={success} type="success" />

                <button type="submit" disabled={loading} style={btnPrimary}
                  onMouseEnter={e => { if (!loading) e.currentTarget.style.transform='translateY(-1px)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform='translateY(0)'; }}
                >
                  {loading
                    ? <span style={{ width:16, height:16, border:'2px solid rgba(255,255,255,.3)', borderTopColor:'#fff', borderRadius:'50%' }} className="animate-spin" />
                    : <><Shield size={15} /> Verify & Sign In</>}
                </button>
              </form>
            )}
          </div>

          {/* footer note */}
          <p style={{ textAlign:'center', fontSize:12, color:'#94A3B8', marginTop:20, fontWeight:500 }}>
            Secure passwordless login · Your data is safe
          </p>
        </div>
      </div>
    </div>
  );
};

export default OTPLogin;
