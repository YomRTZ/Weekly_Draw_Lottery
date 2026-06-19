import { useEffect, useState } from 'react';
import {
  Trophy, Search, Plus, Play, Eye, Edit2, Trash2,
  Calendar, Users, X, CheckCircle, AlertTriangle,
  Hash, Ticket, DollarSign, AlertCircle,
} from 'lucide-react';
import { useDraw } from '../../context/DrawContext';
import { formatDate } from '../../utils/helpers';

/* ── helpers ─────────────────────────────────────────────── */
const overlay = {
  position:'fixed', inset:0, zIndex:50,
  display:'flex', alignItems:'center', justifyContent:'center',
  padding:16, background:'rgba(15,23,42,0.55)', backdropFilter:'blur(4px)',
};
const modalBox = {
  background:'#fff', borderRadius:20, width:'100%', maxWidth:440,
  overflow:'hidden', boxShadow:'0 24px 48px rgba(15,23,42,0.18)',
  animation:'scaleIn .2s cubic-bezier(.16,1,.3,1) both',
};
const statusStyle = (s) => {
  if (s === 'ACTIVE')    return { bg:'rgba(239,68,68,0.12)',   color:'#DC2626' };
  if (s === 'COMPLETED') return { bg:'rgba(16,185,129,0.12)',  color:'#059669' };
  return                        { bg:'rgba(99,102,241,0.12)',  color:'#6366F1' };
};

/* ── Confirm create dialog ───────────────────────────────── */
const ConfirmDialog = ({ onConfirm, onCancel, loading }) => (
  <div style={overlay}>
    <div style={modalBox}>
      <div style={{ background:'linear-gradient(135deg,#6366F1,#4F46E5)', padding:'20px 28px',
        display:'flex', alignItems:'center', gap:12 }}>
        <div style={{ width:38, height:38, borderRadius:12, background:'rgba(255,255,255,.2)',
          display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
          <Trophy size={18} color="#fff" />
        </div>
        <h2 style={{ fontSize:16, fontWeight:800, color:'#fff', fontFamily:"'Space Grotesk',sans-serif" }}>
          Create New Draw?
        </h2>
      </div>
      <div style={{ padding:'24px 28px' }}>
        <p style={{ fontSize:13.5, color:'#64748B', lineHeight:1.65, marginBottom:16 }}>
          This will open a new weekly lottery draw. Players can purchase tickets immediately.
        </p>
        <div style={{ display:'flex', alignItems:'flex-start', gap:10, padding:'12px 14px',
          background:'#FFFBEB', border:'1px solid #FDE68A', borderRadius:12, marginBottom:20 }}>
          <AlertTriangle size={15} color="#D97706" style={{ flexShrink:0, marginTop:1 }} />
          <p style={{ fontSize:12, color:'#92400E', lineHeight:1.6 }}>
            Only one active draw can exist at a time. Run the current draw before creating a new one.
          </p>
        </div>
        <div style={{ display:'flex', gap:10 }}>
          <button onClick={onCancel} disabled={loading}
            style={{ flex:1, padding:'11px 0', borderRadius:12, fontSize:13.5, fontWeight:600,
              background:'#fff', color:'#64748B', border:'1.5px solid #E2E8F0', cursor:'pointer', fontFamily:'inherit' }}>
            Cancel
          </button>
          <button onClick={onConfirm} disabled={loading}
            style={{ flex:1, padding:'11px 0', borderRadius:12, fontSize:13.5, fontWeight:700,
              background:'linear-gradient(135deg,#6366F1,#4F46E5)', color:'#fff',
              border:'none', cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.7 : 1, fontFamily:'inherit',
              display:'flex', alignItems:'center', justifyContent:'center', gap:8,
              boxShadow:'0 4px 14px rgba(99,102,241,0.35)' }}>
            {loading
              ? <span style={{ width:16, height:16, border:'2px solid rgba(255,255,255,.3)',
                  borderTopColor:'#fff', borderRadius:'50%' }} className="animate-spin" />
              : <><Plus size={15}/> Create Draw</>}
          </button>
        </div>
      </div>
    </div>
  </div>
);

/* ── Draw created success dialog ────────────────────────── */
const CreatedDialog = ({ draw, onClose }) => {
  const week    = draw?.weekNumber ?? draw?.week_number ?? '—';
  const prize   = draw?.prizePool  ?? draw?.prize_pool  ?? 0;
  const start   = draw?.startDate  ?? draw?.start_date;
  const end     = draw?.endDate    ?? draw?.end_date;
  const tickets = draw?.totalTicketNumber ?? 0;
  const id      = draw?._id ?? draw?.id ?? '—';

  return (
    <div style={overlay}>
      <div style={modalBox}>
        {/* gradient header */}
        <div style={{ background:'linear-gradient(135deg,#6366F1,#4F46E5)', padding:'32px 28px 48px',
          textAlign:'center', position:'relative' }}>
          <button onClick={onClose}
            style={{ position:'absolute', top:14, right:14, width:30, height:30, borderRadius:8,
              background:'rgba(255,255,255,.2)', border:'none', cursor:'pointer',
              display:'flex', alignItems:'center', justifyContent:'center' }}>
            <X size={15} color="#fff" />
          </button>
          <div style={{ width:56, height:56, borderRadius:18, background:'rgba(255,255,255,.2)',
            display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 12px' }}>
            <CheckCircle size={28} color="#fff" />
          </div>
          <h2 style={{ fontSize:20, fontWeight:900, color:'#fff', fontFamily:"'Space Grotesk',sans-serif", marginBottom:4 }}>
            Draw Created!
          </h2>
          <p style={{ fontSize:13, color:'rgba(199,210,254,.85)' }}>New weekly lottery draw is now live</p>
        </div>

        {/* floating stats card */}
        <div style={{ margin:'-24px 20px 0', position:'relative', zIndex:1 }}>
          <div style={{ background:'#fff', borderRadius:16, border:'1px solid #F1F5F9',
            display:'grid', gridTemplateColumns:'1fr 1fr',
            boxShadow:'0 4px 16px rgba(15,23,42,0.1)', overflow:'hidden' }}>
            {[
              { label:'Week',      icon:Hash,       value:week,                                         valColor:'#0F172A' },
              { label:'Prize Pool',icon:DollarSign, value:`${Number(prize).toLocaleString()} ETB`,      valColor:'#6366F1' },
              { label:'Tickets',   icon:Ticket,     value:tickets,                                      valColor:'#0F172A' },
              { label:'Status',    icon:Trophy,     value:null,                                         valColor:'' },
            ].map((item, i) => (
              <div key={i} style={{ padding:'14px 16px', textAlign:'center',
                borderRight: i % 2 === 0 ? '1px solid #F1F5F9' : 'none',
                borderBottom: i < 2 ? '1px solid #F1F5F9' : 'none' }}>
                <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:4,
                  fontSize:10, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.08em',
                  color:'#94A3B8', marginBottom:6 }}>
                  <item.icon size={11} /> {item.label}
                </div>
                {item.value !== null
                  ? <p style={{ fontSize:18, fontWeight:900, color:item.valColor,
                      fontFamily:"'Space Grotesk',sans-serif", lineHeight:1 }}>{item.value}</p>
                  : <span style={{ fontSize:11, fontWeight:800, padding:'3px 10px', borderRadius:99,
                      background:'rgba(239,68,68,0.12)', color:'#DC2626', textTransform:'uppercase' }}>
                      Active
                    </span>}
              </div>
            ))}
          </div>
        </div>

        <div style={{ padding:'16px 20px 20px' }}>
          {(start || end) && (
            <div style={{ display:'flex', alignItems:'center', gap:8, padding:'10px 14px',
              background:'#F8FAFC', border:'1px solid #F1F5F9', borderRadius:12, marginBottom:12,
              fontSize:12, color:'#64748B' }}>
              <Calendar size={13} color="#94A3B8" />
              {start ? formatDate(start) : '—'} → {end ? formatDate(end) : '—'}
            </div>
          )}
          <p style={{ fontSize:11, color:'#94A3B8', marginBottom:14 }}>
            Draw ID: <span style={{ fontFamily:'monospace' }}>{String(id)}</span>
          </p>
          <button onClick={onClose}
            style={{ width:'100%', padding:'12px 0', borderRadius:12, fontSize:14, fontWeight:700,
              background:'linear-gradient(135deg,#6366F1,#4F46E5)', color:'#fff', border:'none',
              cursor:'pointer', fontFamily:'inherit', boxShadow:'0 4px 14px rgba(99,102,241,0.35)' }}>
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};

/* ── Main page ───────────────────────────────────────────── */
const DrawManagementPage = () => {
  const { draws, currentDraw, fetchDraws, fetchCurrentDraw, createDraw, triggerDraw } = useDraw();

  const [search,       setSearch]       = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState(null);
  const [showConfirm,  setShowConfirm]  = useState(false);
  const [confirmLoad,  setConfirmLoad]  = useState(false);
  const [createdDraw,  setCreatedDraw]  = useState(null);
  const [runningId,    setRunningId]    = useState(null);

  useEffect(() => {
    (async () => {
      try { setLoading(true); setError(null); await Promise.all([fetchDraws(), fetchCurrentDraw()]); }
      catch (e) { setError(e.message); }
      finally { setLoading(false); }
    })();
  }, [fetchDraws, fetchCurrentDraw]);

  const handleCreate = async () => {
    try {
      setConfirmLoad(true); setError(null);
      const res = await createDraw();
      if (!res?.success) throw new Error(res?.error || 'Failed to create draw');
      setShowConfirm(false);
      setCreatedDraw(res.data || {});
      await fetchCurrentDraw();
    } catch (e) {
      setError(e.message || 'Failed to create draw');
      setShowConfirm(false);
    } finally { setConfirmLoad(false); }
  };

  const handleRunDraw = async (drawId) => {
    try {
      setRunningId(drawId); setError(null);
      const res = await triggerDraw(drawId);
      if (!res?.success) throw new Error(res?.error || 'Failed to run draw');
      await Promise.all([fetchCurrentDraw(), fetchDraws()]);
    } catch (e) {
      setError(e.message || 'Failed to run draw');
    } finally { setRunningId(null); }
  };

  const drawList    = Array.isArray(draws) ? draws : [];
  const hasActive   = drawList.some(d => d.status === 'ACTIVE');
  const filtered    = drawList.filter(d => {
    const matchQ = String(d.id ?? '').includes(search) || String(d.weekNumber ?? '').includes(search);
    const matchS = filterStatus === 'all' || d.status === filterStatus;
    return matchQ && matchS;
  });

  /* shared button styles */
  const btnCreate = {
    display:'inline-flex', alignItems:'center', gap:8, padding:'10px 20px',
    borderRadius:12, fontSize:13.5, fontWeight:700, border:'none',
    background: (loading || hasActive) ? '#E2E8F0' : 'linear-gradient(135deg,#6366F1,#4F46E5)',
    color: (loading || hasActive) ? '#94A3B8' : '#fff',
    cursor: (loading || hasActive) ? 'not-allowed' : 'pointer',
    boxShadow: (loading || hasActive) ? 'none' : '0 4px 14px rgba(99,102,241,0.35)',
    fontFamily:'inherit', transition:'all .18s',
  };

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:24 }}>
      {showConfirm && <ConfirmDialog loading={confirmLoad} onConfirm={handleCreate} onCancel={() => setShowConfirm(false)} />}
      {createdDraw !== null && <CreatedDialog draw={createdDraw} onClose={() => setCreatedDraw(null)} />}

      {/* ── Page header ── */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:12 }}>
        <div>
          <h1 style={{ fontSize:22, fontWeight:900, color:'#0F172A', letterSpacing:'-0.04em',
            fontFamily:"'Space Grotesk',sans-serif", marginBottom:2 }}>
            Draw Management
          </h1>
          <p style={{ fontSize:13.5, color:'#64748B' }}>Manage weekly lottery draws</p>
        </div>
        <button onClick={() => setShowConfirm(true)} disabled={loading || hasActive}
          title={hasActive ? 'Active draw exists — run it first' : 'Create a new weekly draw'}
          style={btnCreate}>
          <Plus size={15}/> Create Draw
        </button>
      </div>

      {/* ── Error banner ── */}
      {error && (
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:12,
          padding:'12px 16px', background:'#FEF2F2', border:'1px solid #FECACA',
          borderRadius:12, fontSize:13, color:'#DC2626' }}>
          <span style={{ display:'flex', alignItems:'center', gap:8 }}>
            <AlertCircle size={14}/> {error}
          </span>
          <button onClick={() => setError(null)}
            style={{ background:'none', border:'none', cursor:'pointer', color:'#DC2626', padding:0 }}>
            <X size={14}/>
          </button>
        </div>
      )}

      {/* ── Filters ── */}
      <div style={{ display:'flex', flexWrap:'wrap', gap:12, alignItems:'center' }}>
        <div style={{ flex:1, minWidth:220, position:'relative' }}>
          <Search size={15} color="#94A3B8"
            style={{ position:'absolute', left:13, top:'50%', transform:'translateY(-50%)', pointerEvents:'none' }} />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by draw ID or week…"
            style={{ width:'100%', padding:'10px 14px 10px 38px', borderRadius:12,
              border:'1.5px solid #E2E8F0', background:'#fff', fontSize:13.5, color:'#0F172A',
              outline:'none', fontFamily:'inherit', boxSizing:'border-box' }}
            onFocus={e => { e.target.style.borderColor='#6366F1'; e.target.style.boxShadow='0 0 0 3px rgba(99,102,241,.1)'; }}
            onBlur={e  => { e.target.style.borderColor='#E2E8F0'; e.target.style.boxShadow='none'; }}
          />
        </div>
        <div style={{ display:'flex', background:'#F1F5F9', padding:4, borderRadius:12, gap:2 }}>
          {['all','ACTIVE','COMPLETED'].map(s => (
            <button key={s} onClick={() => setFilterStatus(s)}
              style={{ padding:'7px 14px', borderRadius:9, fontSize:13, fontWeight:600,
                border:'none', cursor:'pointer', fontFamily:'inherit', transition:'all .15s',
                background: filterStatus === s ? '#fff' : 'transparent',
                color: filterStatus === s ? '#6366F1' : '#64748B',
                boxShadow: filterStatus === s ? '0 1px 4px rgba(15,23,42,0.08)' : 'none' }}>
              {s === 'all' ? 'All' : s[0] + s.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      {/* ── Active draw highlight card ── */}
      {currentDraw && (
        <div style={{ background:'#fff', borderRadius:16, padding:24,
          border:'1.5px solid #C7D2FE', borderLeft:'4px solid #6366F1',
          boxShadow:'0 4px 20px rgba(99,102,241,0.12)' }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:12 }}>
            <div>
              <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:6 }}>
                <span style={{ fontSize:11, fontWeight:800, padding:'3px 10px', borderRadius:99,
                  background:'rgba(239,68,68,0.12)', color:'#DC2626', textTransform:'uppercase',
                  letterSpacing:'0.05em' }} className="animate-pulse">
                  ● Live
                </span>
                <h3 style={{ fontSize:15, fontWeight:800, color:'#0F172A',
                  fontFamily:"'Space Grotesk',sans-serif" }}>
                  Week {currentDraw.weekNumber ?? currentDraw.id}
                </h3>
              </div>
              <p style={{ fontSize:12.5, color:'#94A3B8' }}>
                {formatDate(currentDraw.startDate)} → {formatDate(currentDraw.endDate)}
                &nbsp;·&nbsp; Prize: <strong style={{ color:'#6366F1' }}>{Number(currentDraw.prizePool ?? 0).toLocaleString()} ETB</strong>
                &nbsp;·&nbsp; Tickets: <strong style={{ color:'#0F172A' }}>{currentDraw.totalTicketNumber ?? 0}</strong>
              </p>
            </div>
            <button
              disabled={runningId === (currentDraw._id || currentDraw.id)}
              onClick={() => handleRunDraw(currentDraw._id || currentDraw.id)}
              style={{ display:'inline-flex', alignItems:'center', gap:8, padding:'10px 20px',
                borderRadius:12, fontSize:13.5, fontWeight:700, border:'none', fontFamily:'inherit',
                background:'linear-gradient(135deg,#6366F1,#4F46E5)', color:'#fff',
                boxShadow:'0 4px 14px rgba(99,102,241,0.35)', cursor:'pointer', transition:'all .18s' }}>
              {runningId === (currentDraw._id || currentDraw.id)
                ? <><span style={{ width:15, height:15, border:'2px solid rgba(255,255,255,.3)',
                    borderTopColor:'#fff', borderRadius:'50%' }} className="animate-spin" /> Running…</>
                : <><Play size={15}/> Run Draw</>}
            </button>
          </div>
        </div>
      )}

      {/* ── Draw list ── */}
      <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
        {loading && !drawList.length ? (
          [...Array(3)].map((_, i) => (
            <div key={i} style={{ background:'#fff', borderRadius:16, border:'1px solid #F1F5F9',
              padding:24, boxShadow:'0 2px 8px rgba(15,23,42,0.05)' }}>
              <div style={{ display:'flex', gap:12, alignItems:'center' }}>
                <div style={{ width:40, height:40, borderRadius:12, background:'#F1F5F9' }} className="animate-pulse" />
                <div style={{ flex:1, display:'flex', flexDirection:'column', gap:8 }}>
                  <div style={{ height:14, width:'35%', background:'#F1F5F9', borderRadius:6 }} className="animate-pulse" />
                  <div style={{ height:11, width:'25%', background:'#F1F5F9', borderRadius:6 }} className="animate-pulse" />
                </div>
                <div style={{ height:32, width:100, background:'#F1F5F9', borderRadius:10 }} className="animate-pulse" />
              </div>
            </div>
          ))
        ) : filtered.length === 0 ? (
          <div style={{ background:'#fff', borderRadius:16, border:'1px solid #F1F5F9', padding:'60px 0',
            textAlign:'center', boxShadow:'0 2px 8px rgba(15,23,42,0.05)' }}>
            <div style={{ width:56, height:56, borderRadius:16, background:'#F8FAFC',
              border:'1px solid #F1F5F9', display:'flex', alignItems:'center', justifyContent:'center',
              margin:'0 auto 16px' }}>
              <Trophy size={26} color="#CBD5E1" />
            </div>
            <p style={{ fontSize:15, fontWeight:700, color:'#334155', marginBottom:6 }}>No draws found</p>
            <p style={{ fontSize:13.5, color:'#94A3B8' }}>Try adjusting the search or filter.</p>
          </div>
        ) : (
          filtered.map(draw => {
            const isActive  = draw.status === 'ACTIVE';
            const sBadge    = statusStyle(draw.status);
            const isRunning = runningId === (draw._id || draw.id);
            return (
              <div key={draw.id}
                style={{ background:'#fff', borderRadius:16,
                  border: isActive ? '1.5px solid #C7D2FE' : '1px solid #F1F5F9',
                  borderLeft: isActive ? '4px solid #6366F1' : undefined,
                  boxShadow:'0 2px 8px rgba(15,23,42,0.05)',
                  transition:'transform .18s, box-shadow .18s' }}
                onMouseEnter={e => { e.currentTarget.style.transform='translateY(-2px)'; e.currentTarget.style.boxShadow='0 8px 24px rgba(15,23,42,0.10)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform='translateY(0)';    e.currentTarget.style.boxShadow='0 2px 8px rgba(15,23,42,0.05)'; }}
              >
                <div style={{ padding:'16px 20px', display:'flex', flexWrap:'wrap', alignItems:'center',
                  justifyContent:'space-between', gap:12 }}>

                  {/* left: icon + info */}
                  <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                    <div style={{ width:40, height:40, borderRadius:12, flexShrink:0,
                      background: isActive ? 'linear-gradient(135deg,#6366F1,#4F46E5)' : '#F1F5F9',
                      boxShadow: isActive ? '0 4px 12px rgba(99,102,241,0.35)' : 'none',
                      display:'flex', alignItems:'center', justifyContent:'center' }}>
                      <Trophy size={16} color={isActive ? '#fff' : '#94A3B8'} />
                    </div>
                    <div>
                      <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:4 }}>
                        <p style={{ fontSize:14, fontWeight:800, color:'#0F172A',
                          fontFamily:"'Space Grotesk',sans-serif" }}>
                          Draw #{draw.id}
                        </p>
                        {isActive && (
                          <span style={{ fontSize:10, fontWeight:800, padding:'2px 8px', borderRadius:99,
                            background:'rgba(239,68,68,0.12)', color:'#DC2626',
                            textTransform:'uppercase', letterSpacing:'0.05em' }} className="animate-pulse">
                            Live
                          </span>
                        )}
                      </div>
                      <div style={{ display:'flex', gap:14, fontSize:11.5, color:'#94A3B8', fontWeight:500 }}>
                        <span style={{ display:'flex', alignItems:'center', gap:4 }}>
                          <Calendar size={11}/> {formatDate(draw.date ?? draw.startDate)}
                        </span>
                        <span style={{ display:'flex', alignItems:'center', gap:4 }}>
                          <Users size={11}/> {draw.winners ?? draw.winnersCount ?? 0} winners
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* right: stats + status + actions */}
                  <div style={{ display:'flex', flexWrap:'wrap', alignItems:'center', gap:10 }}>
                    <div style={{ padding:'8px 14px', background:'#F8FAFC', border:'1px solid #F1F5F9',
                      borderRadius:10, textAlign:'center', minWidth:90 }}>
                      <p style={{ fontSize:10, fontWeight:700, textTransform:'uppercase',
                        letterSpacing:'0.07em', color:'#94A3B8', marginBottom:3 }}>Prize Pool</p>
                      <p style={{ fontSize:13, fontWeight:800, color:'#0F172A', lineHeight:1 }}>
                        {Number(draw.prizePool ?? 0).toLocaleString()} ETB
                      </p>
                    </div>
                    <div style={{ padding:'8px 14px', background:'#F8FAFC', border:'1px solid #F1F5F9',
                      borderRadius:10, textAlign:'center', minWidth:70 }}>
                      <p style={{ fontSize:10, fontWeight:700, textTransform:'uppercase',
                        letterSpacing:'0.07em', color:'#94A3B8', marginBottom:3 }}>Tickets</p>
                      <p style={{ fontSize:13, fontWeight:800, color:'#0F172A', lineHeight:1 }}>
                        {draw.ticketsSold ?? draw.totalTicketNumber ?? 0}
                      </p>
                    </div>
                    <span style={{ fontSize:11, fontWeight:800, padding:'4px 10px', borderRadius:99,
                      background:sBadge.bg, color:sBadge.color, textTransform:'uppercase', letterSpacing:'0.04em' }}>
                      {draw.status}
                    </span>
                    <div style={{ display:'flex', gap:4 }}>
                      {[
                        { icon:Eye,    hoverBg:'#EEF2FF', color:'#6366F1' },
                        { icon:Edit2,  hoverBg:'#F8FAFC', color:'#64748B' },
                        { icon:Trash2, hoverBg:'#FEF2F2', color:'#DC2626' },
                      ].map(({ icon:Icon, hoverBg, color }, i) => (
                        <button key={i}
                          style={{ width:32, height:32, borderRadius:9, border:'1px solid #F1F5F9',
                            background:'#fff', display:'flex', alignItems:'center', justifyContent:'center',
                            cursor:'pointer', transition:'all .15s' }}
                          onMouseEnter={e => { e.currentTarget.style.background=hoverBg; e.currentTarget.style.borderColor=hoverBg; }}
                          onMouseLeave={e => { e.currentTarget.style.background='#fff';  e.currentTarget.style.borderColor='#F1F5F9'; }}>
                          <Icon size={14} color={color} />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

    </div>
  );
};

export default DrawManagementPage;
