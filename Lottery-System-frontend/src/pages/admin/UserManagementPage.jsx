import { useState, useEffect, useCallback } from 'react';
import {
  Search, Mail, Calendar, Eye, Trash2, X,
  Users, UserCheck, Shield, TrendingUp,
  ChevronLeft, ChevronRight, Wallet, Ticket,
  AlertTriangle, CheckCircle, Ban, RefreshCw, AlertCircle,
} from 'lucide-react';
import { formatDate } from '../../utils/helpers';
import AdminService from '../../services/admin.service';

/* ── helpers ───────────────────────────────────────────── */
const statusStyle = s => ({
  ACTIVE:    { bg:'rgba(16,185,129,0.12)',  color:'#059669', label:'Active'    },
  SUSPENDED: { bg:'rgba(245,158,11,0.12)',  color:'#D97706', label:'Suspended' },
  INACTIVE:  { bg:'rgba(100,116,139,0.12)', color:'#475569', label:'Inactive'  },
}[s] ?? { bg:'rgba(100,116,139,0.12)', color:'#475569', label: s });

const roleStyle = r => r === 'Admin'
  ? { bg:'rgba(99,102,241,0.12)', color:'#6366F1' }
  : { bg:'rgba(100,116,139,0.12)', color:'#475569' };

const KPI_DEFS = [
  { key:'totalAll',    label:'Total Users',   grad:'linear-gradient(135deg,#6366F1,#4F46E5)', glow:'rgba(99,102,241,0.22)',  icon:Users      },
  { key:'totalActive', label:'Active',         grad:'linear-gradient(135deg,#10B981,#059669)', glow:'rgba(16,185,129,0.22)',  icon:UserCheck  },
  { key:'totalAdmins', label:'Admins',         grad:'linear-gradient(135deg,#A855F7,#7C3AED)', glow:'rgba(168,85,247,0.22)', icon:Shield     },
  { key:'newThisWeek', label:'New This Week',  grad:'linear-gradient(135deg,#F59E0B,#D97706)', glow:'rgba(245,158,11,0.22)',  icon:TrendingUp },
];

const spin = (
  <span style={{ width:15,height:15,border:'2px solid rgba(255,255,255,.3)',
    borderTopColor:'#fff',borderRadius:'50%',display:'inline-block' }} className="animate-spin"/>
);

/* ── User detail drawer ────────────────────────────────── */
const UserDrawer = ({ user, onClose, onStatusChange, actionLoading }) => {
  if (!user) return null;
  const st = statusStyle(user.status);
  const rl = roleStyle(user.role);

  return (
    <div style={{ position:'fixed',inset:0,zIndex:50,display:'flex',justifyContent:'flex-end' }} className="animate-fadeIn">
      <div onClick={onClose} style={{ position:'absolute',inset:0,background:'rgba(15,23,42,0.45)',backdropFilter:'blur(4px)' }}/>
      <div style={{ position:'relative',width:'100%',maxWidth:360,background:'#fff',
        height:'100%',overflowY:'auto',display:'flex',flexDirection:'column',
        boxShadow:'-8px 0 40px rgba(15,23,42,0.18)' }} className="animate-slideIn">

        {/* gradient header */}
        <div style={{ background:'linear-gradient(135deg,#6366F1,#4F46E5)',padding:'32px 24px 48px',position:'relative' }}>
          <button onClick={onClose} style={{ position:'absolute',top:14,right:14,width:30,height:30,
            borderRadius:8,background:'rgba(255,255,255,.2)',border:'none',cursor:'pointer',
            display:'flex',alignItems:'center',justifyContent:'center' }}>
            <X size={15} color="#fff"/>
          </button>
          <div style={{ display:'flex',alignItems:'center',gap:14 }}>
            <div style={{ width:52,height:52,borderRadius:16,background:'rgba(255,255,255,.2)',
              display:'flex',alignItems:'center',justifyContent:'center',
              fontSize:20,fontWeight:900,color:'#fff',fontFamily:"'Space Grotesk',sans-serif",flexShrink:0 }}>
              {(user.email||'?')[0].toUpperCase()}
            </div>
            <div style={{ minWidth:0 }}>
              <p style={{ color:'#fff',fontWeight:700,fontSize:14,overflow:'hidden',
                textOverflow:'ellipsis',whiteSpace:'nowrap',maxWidth:220 }}>{user.email}</p>
              <div style={{ display:'flex',gap:6,marginTop:6 }}>
                <span style={{ fontSize:10,fontWeight:800,padding:'2px 8px',borderRadius:99,
                  background:'rgba(255,255,255,.2)',color:'#fff',textTransform:'uppercase',
                  letterSpacing:'0.05em' }}>{user.role}</span>
                <span style={{ fontSize:10,fontWeight:800,padding:'2px 8px',borderRadius:99,
                  background:st.bg,color:st.color,textTransform:'uppercase',
                  letterSpacing:'0.05em' }}>{st.label}</span>
              </div>
            </div>
          </div>
        </div>

        {/* floating stats */}
        <div style={{ margin:'-22px 16px 0',position:'relative',zIndex:1 }}>
          <div style={{ background:'#fff',borderRadius:16,border:'1px solid #F1F5F9',
            display:'grid',gridTemplateColumns:'1fr 1fr',
            boxShadow:'0 4px 16px rgba(15,23,42,0.10)',overflow:'hidden' }}>
            {[
              { label:'Wallet Balance', val:`${Number(user.walletBalance??0).toLocaleString()} ETB`, color:'#6366F1', icon:Wallet },
              { label:'Tickets',        val:user.ticketCount??0,                                       color:'#0F172A', icon:Ticket },
            ].map((item,i)=>(
              <div key={i} style={{ padding:'14px 16px',textAlign:'center',
                borderRight: i===0?'1px solid #F1F5F9':'none' }}>
                <div style={{ display:'flex',alignItems:'center',justifyContent:'center',gap:4,
                  fontSize:10,fontWeight:700,textTransform:'uppercase',letterSpacing:'0.07em',
                  color:'#94A3B8',marginBottom:6 }}>
                  <item.icon size={11}/> {item.label}
                </div>
                <p style={{ fontSize:17,fontWeight:900,color:item.color,lineHeight:1,
                  fontFamily:"'Space Grotesk',sans-serif" }}>{item.val}</p>
              </div>
            ))}
          </div>
        </div>

        {/* detail rows */}
        <div style={{ padding:'20px 16px',flex:1,display:'flex',flexDirection:'column',gap:8 }}>
          {[
            { icon:Mail,        text:user.email },
            { icon:Calendar,    text:`Joined ${formatDate(user.createdAt)}` },
            { icon:CheckCircle, text:`Email ${user.emailVerified?'verified':'not verified'}` },
            { icon:TrendingUp,  text:`${user.loginCount??0} total logins` },
            ...(user.lastLogin ? [{ icon:RefreshCw, text:`Last login ${formatDate(user.lastLogin)}` }] : []),
          ].map(({ icon:Icon, text },i)=>(
            <div key={i} style={{ display:'flex',alignItems:'center',gap:10,
              padding:'10px 14px',background:'#F8FAFC',border:'1px solid #F1F5F9',
              borderRadius:12,fontSize:13,color:'#334155',fontWeight:500 }}>
              <Icon size={14} color="#94A3B8" style={{ flexShrink:0 }}/>
              <span style={{ overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap' }}>{text}</span>
            </div>
          ))}
        </div>

        {/* action button */}
        {user.role !== 'Admin' && (
          <div style={{ padding:'16px',borderTop:'1px solid #F1F5F9' }}>
            {user.status === 'ACTIVE' ? (
              <button onClick={() => onStatusChange(user.id,'SUSPENDED')} disabled={actionLoading}
                style={{ width:'100%',padding:'11px 0',borderRadius:12,fontSize:13.5,fontWeight:700,
                  background:'#FFFBEB',border:'1px solid #FDE68A',color:'#D97706',cursor:'pointer',
                  fontFamily:'inherit',display:'flex',alignItems:'center',justifyContent:'center',gap:8,
                  opacity:actionLoading?.5:1,transition:'all .15s' }}
                onMouseEnter={e=>{ if(!actionLoading) e.currentTarget.style.background='#FEF3C7'; }}
                onMouseLeave={e=>e.currentTarget.style.background='#FFFBEB'}>
                {actionLoading ? spin : <><Ban size={14}/> Suspend User</>}
              </button>
            ) : (
              <button onClick={() => onStatusChange(user.id,'ACTIVE')} disabled={actionLoading}
                style={{ width:'100%',padding:'11px 0',borderRadius:12,fontSize:13.5,fontWeight:700,
                  background:'linear-gradient(135deg,#6366F1,#4F46E5)',color:'#fff',border:'none',
                  cursor:'pointer',fontFamily:'inherit',display:'flex',alignItems:'center',
                  justifyContent:'center',gap:8,opacity:actionLoading?.5:1,
                  boxShadow:'0 4px 14px rgba(99,102,241,0.35)',transition:'all .15s' }}>
                {actionLoading ? spin : <><CheckCircle size={14}/> Activate User</>}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

/* ── Delete confirm dialog ─────────────────────────────── */
const DeleteDialog = ({ user, onConfirm, onCancel, loading }) => (
  <div style={{ position:'fixed',inset:0,zIndex:50,display:'flex',alignItems:'center',
    justifyContent:'center',padding:16,background:'rgba(15,23,42,0.55)',backdropFilter:'blur(4px)' }}
    className="animate-fadeIn">
    <div style={{ background:'#fff',borderRadius:20,width:'100%',maxWidth:400,overflow:'hidden',
      boxShadow:'0 24px 48px rgba(15,23,42,0.18)' }} className="animate-scaleIn">
      <div style={{ background:'linear-gradient(135deg,#EF4444,#DC2626)',padding:'18px 24px',
        display:'flex',alignItems:'center',gap:12 }}>
        <div style={{ width:36,height:36,borderRadius:10,background:'rgba(255,255,255,.2)',
          display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0 }}>
          <Trash2 size={16} color="#fff"/>
        </div>
        <h3 style={{ fontSize:16,fontWeight:800,color:'#fff',fontFamily:"'Space Grotesk',sans-serif" }}>
          Delete User?
        </h3>
      </div>
      <div style={{ padding:'24px' }}>
        <p style={{ fontSize:13.5,color:'#64748B',textAlign:'center',lineHeight:1.6,marginBottom:16 }}>
          Permanently delete <strong style={{ color:'#0F172A' }}>{user?.email}</strong>. This cannot be undone.
        </p>
        <div style={{ display:'flex',alignItems:'flex-start',gap:10,padding:'12px 14px',
          background:'#FEF2F2',border:'1px solid #FECACA',borderRadius:12,marginBottom:20 }}>
          <AlertTriangle size={14} color="#EF4444" style={{ flexShrink:0,marginTop:1 }}/>
          <p style={{ fontSize:12,color:'#991B1B',lineHeight:1.6 }}>
            All associated data including wallet balance and tickets will be permanently lost.
          </p>
        </div>
        <div style={{ display:'flex',gap:10 }}>
          <button onClick={onCancel} disabled={loading}
            style={{ flex:1,padding:'11px 0',borderRadius:12,fontSize:13.5,fontWeight:600,
              background:'#fff',color:'#64748B',border:'1.5px solid #E2E8F0',
              cursor:'pointer',fontFamily:'inherit' }}>
            Cancel
          </button>
          <button onClick={onConfirm} disabled={loading}
            style={{ flex:1,padding:'11px 0',borderRadius:12,fontSize:13.5,fontWeight:700,
              background:'linear-gradient(135deg,#EF4444,#DC2626)',color:'#fff',border:'none',
              cursor:loading?'not-allowed':'pointer',opacity:loading?.7:1,
              fontFamily:'inherit',display:'flex',alignItems:'center',
              justifyContent:'center',gap:8,boxShadow:'0 4px 14px rgba(239,68,68,0.35)' }}>
            {loading ? spin : <><Trash2 size={14}/> Delete</>}
          </button>
        </div>
      </div>
    </div>
  </div>
);

/* ── Main page ─────────────────────────────────────────── */
const UserManagementPage = () => {
  const [users,        setUsers]        = useState([]);
  const [stats,        setStats]        = useState(null);
  const [pagination,   setPagination]   = useState(null);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState(null);
  const [search,       setSearch]       = useState('');
  const [filterRole,   setFilterRole]   = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [page,         setPage]         = useState(1);
  const [selectedUser, setSelectedUser] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [actionLoad,   setActionLoad]   = useState(false);
  const [toast,        setToast]        = useState(null);

  const showToast = (type, msg) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3500);
  };

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true); setError(null);
      const res = await AdminService.getUsers({ page, limit:12, search, role:filterRole, status:filterStatus });
      if (res.success) {
        setUsers(res.data);
        setPagination(res.pagination);
        if (res.stats) setStats(res.stats);
      } else {
        setError(res.message || 'Failed to load users');
      }
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, [page, search, filterRole, filterStatus]);

  useEffect(() => { loadUsers(); }, [loadUsers]);
  useEffect(() => { setPage(1); }, [search, filterRole, filterStatus]);

  const handleStatusChange = async (userId, newStatus) => {
    try {
      setActionLoad(true);
      const res = await AdminService.updateUserStatus(userId, newStatus);
      if (res.success) {
        showToast('success', res.message || 'Status updated');
        setUsers(prev => prev.map(u => u.id === userId ? { ...u, status:newStatus } : u));
        if (selectedUser?.id === userId) setSelectedUser(prev => ({ ...prev, status:newStatus }));
      } else {
        showToast('error', res.message || 'Failed to update status');
      }
    } finally { setActionLoad(false); }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setActionLoad(true);
      const res = await AdminService.deleteUser(deleteTarget.id);
      if (res.success) {
        showToast('success', 'User deleted');
        setDeleteTarget(null); setSelectedUser(null); loadUsers();
      } else {
        showToast('error', res.message || 'Failed to delete');
        setDeleteTarget(null);
      }
    } finally { setActionLoad(false); }
  };

  const pillBtn = (active) => ({
    padding:'7px 14px', borderRadius:9, fontSize:13, fontWeight:600,
    border:'none', cursor:'pointer', fontFamily:'inherit', transition:'all .15s',
    background: active ? '#fff'    : 'transparent',
    color:      active ? '#6366F1' : '#64748B',
    boxShadow:  active ? '0 1px 4px rgba(15,23,42,0.08)' : 'none',
  });

  return (
    <div style={{ display:'flex',flexDirection:'column',gap:24 }}>

      {/* Toast */}
      {toast && (
        <div style={{ position:'fixed',top:20,right:20,zIndex:60,
          display:'flex',alignItems:'center',gap:10,padding:'12px 18px',
          borderRadius:14,fontSize:13.5,fontWeight:600,color:'#fff',
          background: toast.type==='success' ? 'linear-gradient(135deg,#6366F1,#4F46E5)' : 'linear-gradient(135deg,#EF4444,#DC2626)',
          boxShadow:'0 8px 24px rgba(15,23,42,0.2)' }} className="animate-slideIn">
          {toast.type==='success' ? <CheckCircle size={16}/> : <AlertTriangle size={16}/>}
          {toast.msg}
        </div>
      )}

      {selectedUser && <UserDrawer user={selectedUser} onClose={()=>setSelectedUser(null)} onStatusChange={handleStatusChange} actionLoading={actionLoad}/>}
      {deleteTarget  && <DeleteDialog user={deleteTarget} onConfirm={handleDelete} onCancel={()=>setDeleteTarget(null)} loading={actionLoad}/>}

      {/* Header */}
      <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:12 }}>
        <div>
          <h1 style={{ fontSize:22,fontWeight:900,color:'#0F172A',letterSpacing:'-0.04em',
            fontFamily:"'Space Grotesk',sans-serif",marginBottom:2 }}>User Management</h1>
          <p style={{ fontSize:13.5,color:'#64748B' }}>Manage all platform users</p>
        </div>
        <button onClick={loadUsers}
          style={{ display:'inline-flex',alignItems:'center',gap:6,padding:'9px 16px',
            borderRadius:11,fontSize:13.5,fontWeight:600,background:'#fff',
            color:'#64748B',border:'1.5px solid #E2E8F0',cursor:'pointer',fontFamily:'inherit' }}
          onMouseEnter={e=>e.currentTarget.style.background='#F8FAFC'}
          onMouseLeave={e=>e.currentTarget.style.background='#fff'}>
          <RefreshCw size={14}/> Refresh
        </button>
      </div>

      {/* KPI cards */}
      <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))',gap:16 }}>
        {KPI_DEFS.map(k => (
          <div key={k.key} style={{ background:'#fff',borderRadius:16,border:'1px solid #F1F5F9',
            padding:20,position:'relative',overflow:'hidden',
            boxShadow:'0 2px 8px rgba(15,23,42,0.05)',transition:'transform .2s,box-shadow .2s' }}
            onMouseEnter={e=>{ e.currentTarget.style.transform='translateY(-3px)'; e.currentTarget.style.boxShadow='0 8px 24px rgba(15,23,42,0.1)'; }}
            onMouseLeave={e=>{ e.currentTarget.style.transform='translateY(0)';    e.currentTarget.style.boxShadow='0 2px 8px rgba(15,23,42,0.05)'; }}>
            <div style={{ position:'absolute',top:-16,right:-16,width:72,height:72,
              borderRadius:'50%',background:k.grad,opacity:.08,filter:'blur(14px)' }}/>
            <div style={{ width:36,height:36,borderRadius:10,background:k.grad,
              boxShadow:`0 4px 12px ${k.glow}`,display:'flex',alignItems:'center',
              justifyContent:'center',marginBottom:14,position:'relative' }}>
              <k.icon size={16} color="#fff"/>
            </div>
            <p style={{ fontSize:11,fontWeight:700,textTransform:'uppercase',letterSpacing:'0.07em',
              color:'#94A3B8',marginBottom:5,position:'relative' }}>{k.label}</p>
            {loading && !stats
              ? <div style={{ height:24,width:'60%',background:'#F1F5F9',borderRadius:6 }} className="animate-pulse"/>
              : <p style={{ fontSize:24,fontWeight:900,color:'#0F172A',lineHeight:1,
                  letterSpacing:'-0.04em',fontFamily:"'Space Grotesk',sans-serif",position:'relative' }}>
                  {(stats?.[k.key] ?? 0).toLocaleString()}
                </p>}
          </div>
        ))}
      </div>

      {/* Error */}
      {error && (
        <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',gap:12,
          padding:'12px 16px',background:'#FEF2F2',border:'1px solid #FECACA',borderRadius:12,
          fontSize:13,color:'#DC2626' }}>
          <span style={{ display:'flex',alignItems:'center',gap:8 }}><AlertCircle size={14}/> {error}</span>
          <button onClick={()=>setError(null)} style={{ background:'none',border:'none',cursor:'pointer',color:'#DC2626',padding:0 }}>
            <X size={14}/>
          </button>
        </div>
      )}

      {/* Filters */}
      <div style={{ display:'flex',flexWrap:'wrap',gap:12,alignItems:'center' }}>
        <div style={{ flex:1,minWidth:220,position:'relative' }}>
          <Search size={15} color="#94A3B8" style={{ position:'absolute',left:13,top:'50%',transform:'translateY(-50%)',pointerEvents:'none' }}/>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by email…"
            style={{ width:'100%',padding:'10px 14px 10px 38px',borderRadius:12,
              border:'1.5px solid #E2E8F0',background:'#fff',fontSize:13.5,color:'#0F172A',
              outline:'none',fontFamily:'inherit',boxSizing:'border-box' }}
            onFocus={e=>{ e.target.style.borderColor='#6366F1'; e.target.style.boxShadow='0 0 0 3px rgba(99,102,241,.1)'; }}
            onBlur={e=> { e.target.style.borderColor='#E2E8F0'; e.target.style.boxShadow='none'; }}/>
        </div>
        <div style={{ display:'flex',background:'#F1F5F9',padding:4,borderRadius:12,gap:2 }}>
          {[['','All'],['Customer','Customers'],['Admin','Admins']].map(([val,lbl])=>(
            <button key={val} onClick={()=>setFilterRole(val)} style={pillBtn(filterRole===val)}>{lbl}</button>
          ))}
        </div>
        <div style={{ display:'flex',background:'#F1F5F9',padding:4,borderRadius:12,gap:2 }}>
          {[['','All'],['ACTIVE','Active'],['SUSPENDED','Suspended']].map(([val,lbl])=>(
            <button key={val} onClick={()=>setFilterStatus(val)} style={pillBtn(filterStatus===val)}>{lbl}</button>
          ))}
        </div>
      </div>

      {/* User grid */}
      {loading ? (
        <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))',gap:16 }}>
          {[...Array(6)].map((_,i)=>(
            <div key={i} style={{ background:'#fff',borderRadius:16,border:'1px solid #F1F5F9',padding:20,
              boxShadow:'0 2px 8px rgba(15,23,42,0.05)' }}>
              <div style={{ display:'flex',alignItems:'center',gap:12,marginBottom:16 }}>
                <div style={{ width:44,height:44,borderRadius:14,background:'#F1F5F9',flexShrink:0 }} className="animate-pulse"/>
                <div style={{ flex:1,display:'flex',flexDirection:'column',gap:8 }}>
                  <div style={{ height:13,width:'70%',background:'#F1F5F9',borderRadius:6 }} className="animate-pulse"/>
                  <div style={{ height:10,width:'45%',background:'#F1F5F9',borderRadius:6 }} className="animate-pulse"/>
                </div>
              </div>
              <div style={{ height:10,width:'80%',background:'#F1F5F9',borderRadius:6,marginBottom:8 }} className="animate-pulse"/>
              <div style={{ height:10,width:'60%',background:'#F1F5F9',borderRadius:6 }} className="animate-pulse"/>
            </div>
          ))}
        </div>
      ) : users.length === 0 ? (
        <div style={{ background:'#fff',borderRadius:16,border:'1px solid #F1F5F9',padding:'60px 0',
          textAlign:'center',boxShadow:'0 2px 8px rgba(15,23,42,0.05)' }}>
          <div style={{ width:56,height:56,borderRadius:16,background:'#F8FAFC',border:'1px solid #F1F5F9',
            display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 16px' }}>
            <Users size={26} color="#CBD5E1"/>
          </div>
          <p style={{ fontSize:15,fontWeight:700,color:'#334155',marginBottom:6 }}>No users found</p>
          <p style={{ fontSize:13.5,color:'#94A3B8' }}>Try adjusting your filters</p>
        </div>
      ) : (
        <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))',gap:16 }}>
          {users.map(user => {
            const st = statusStyle(user.status);
            const rl = roleStyle(user.role);
            return (
              <div key={user.id} style={{ background:'#fff',borderRadius:16,border:'1px solid #F1F5F9',
                overflow:'hidden',boxShadow:'0 2px 8px rgba(15,23,42,0.05)',
                transition:'transform .2s,box-shadow .2s' }}
                onMouseEnter={e=>{ e.currentTarget.style.transform='translateY(-3px)'; e.currentTarget.style.boxShadow='0 8px 24px rgba(15,23,42,0.10)'; }}
                onMouseLeave={e=>{ e.currentTarget.style.transform='translateY(0)';    e.currentTarget.style.boxShadow='0 2px 8px rgba(15,23,42,0.05)'; }}>

                {/* card body */}
                <div style={{ padding:'18px 18px 14px' }}>
                  <div style={{ display:'flex',alignItems:'flex-start',justifyContent:'space-between',gap:8 }}>
                    <div style={{ display:'flex',alignItems:'center',gap:12,minWidth:0 }}>
                      {/* avatar */}
                      <div style={{ width:44,height:44,borderRadius:14,flexShrink:0,
                        background:'linear-gradient(135deg,#6366F1,#A855F7)',
                        boxShadow:'0 3px 10px rgba(99,102,241,0.35)',
                        display:'flex',alignItems:'center',justifyContent:'center',
                        fontSize:16,fontWeight:900,color:'#fff',
                        fontFamily:"'Space Grotesk',sans-serif" }}>
                        {(user.email||'?')[0].toUpperCase()}
                      </div>
                      <div style={{ minWidth:0 }}>
                        <p style={{ fontSize:13.5,fontWeight:700,color:'#0F172A',
                          overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',marginBottom:5 }}>
                          {user.email}
                        </p>
                        <div style={{ display:'flex',gap:5 }}>
                          <span style={{ fontSize:10,fontWeight:800,padding:'2px 8px',borderRadius:99,
                            background:rl.bg,color:rl.color,textTransform:'uppercase',letterSpacing:'0.04em' }}>
                            {user.role}
                          </span>
                          <span style={{ fontSize:10,fontWeight:800,padding:'2px 8px',borderRadius:99,
                            background:st.bg,color:st.color,textTransform:'uppercase',letterSpacing:'0.04em' }}>
                            {st.label}
                          </span>
                        </div>
                      </div>
                    </div>
                    {/* action icons */}
                    <div style={{ display:'flex',gap:4,flexShrink:0 }}>
                      <button onClick={()=>setSelectedUser(user)}
                        style={{ width:30,height:30,borderRadius:8,border:'1px solid #F1F5F9',
                          background:'#fff',display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer' }}
                        onMouseEnter={e=>{ e.currentTarget.style.background='#EEF2FF'; e.currentTarget.style.borderColor='#C7D2FE'; }}
                        onMouseLeave={e=>{ e.currentTarget.style.background='#fff';    e.currentTarget.style.borderColor='#F1F5F9'; }}>
                        <Eye size={13} color="#6366F1"/>
                      </button>
                      {user.role !== 'Admin' && (
                        <button onClick={()=>setDeleteTarget(user)}
                          style={{ width:30,height:30,borderRadius:8,border:'1px solid #F1F5F9',
                            background:'#fff',display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer' }}
                          onMouseEnter={e=>{ e.currentTarget.style.background='#FEF2F2'; e.currentTarget.style.borderColor='#FECACA'; }}
                          onMouseLeave={e=>{ e.currentTarget.style.background='#fff';    e.currentTarget.style.borderColor='#F1F5F9'; }}>
                          <Trash2 size={13} color="#DC2626"/>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* meta */}
                  <div style={{ marginTop:12,display:'flex',flexDirection:'column',gap:5 }}>
                    <span style={{ fontSize:11.5,color:'#94A3B8',display:'flex',alignItems:'center',gap:5 }}>
                      <Mail size={11}/> {user.email}
                    </span>
                    <span style={{ fontSize:11.5,color:'#94A3B8',display:'flex',alignItems:'center',gap:5 }}>
                      <Calendar size={11}/> Joined {formatDate(user.createdAt)}
                    </span>
                  </div>
                </div>

                {/* stats footer */}
                <div style={{ background:'#F8FAFC',borderTop:'1px solid #F1F5F9',
                  padding:'10px 18px',display:'flex',alignItems:'center',justifyContent:'space-between' }}>
                  <span style={{ fontSize:12,color:'#64748B',display:'flex',alignItems:'center',gap:5,fontWeight:500 }}>
                    <Ticket size={12}/>
                    <strong style={{ color:'#0F172A' }}>{user.ticketCount??0}</strong> tickets
                  </span>
                  <span style={{ fontSize:12,fontWeight:700,color:'#6366F1',display:'flex',alignItems:'center',gap:5 }}>
                    <Wallet size={12}/>
                    {Number(user.walletBalance??0).toLocaleString()} ETB
                  </span>
                </div>

                {/* suspend/activate button */}
                {user.role !== 'Admin' && (
                  <div style={{ padding:'10px 18px 14px' }}>
                    <button
                      onClick={()=>handleStatusChange(user.id, user.status==='ACTIVE'?'SUSPENDED':'ACTIVE')}
                      disabled={actionLoad}
                      style={{ width:'100%',padding:'8px 0',borderRadius:10,fontSize:12,fontWeight:700,
                        cursor:actionLoad?'not-allowed':'pointer',fontFamily:'inherit',
                        opacity:actionLoad?.6:1,border:'1px solid',transition:'all .15s',
                        background: user.status==='ACTIVE' ? '#FFFBEB' : '#EEF2FF',
                        color:      user.status==='ACTIVE' ? '#D97706' : '#6366F1',
                        borderColor:user.status==='ACTIVE' ? '#FDE68A' : '#C7D2FE' }}>
                      {user.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.pages > 1 && (
        <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',
          background:'#fff',borderRadius:14,border:'1px solid #F1F5F9',
          padding:'12px 20px',boxShadow:'0 2px 8px rgba(15,23,42,0.05)' }}>
          <p style={{ fontSize:13,color:'#94A3B8',fontWeight:500 }}>
            <strong style={{ color:'#334155' }}>
              {(pagination.page-1)*pagination.limit+1}–{Math.min(pagination.page*pagination.limit,pagination.total)}
            </strong>{' '}of <strong style={{ color:'#334155' }}>{pagination.total}</strong>
          </p>
          <div style={{ display:'flex',alignItems:'center',gap:4 }}>
            <button onClick={()=>setPage(p=>Math.max(1,p-1))} disabled={page===1}
              style={{ width:32,height:32,borderRadius:9,border:'1px solid #E2E8F0',background:'#fff',
                display:'flex',alignItems:'center',justifyContent:'center',
                cursor:page===1?'not-allowed':'pointer',opacity:page===1?.4:1 }}>
              <ChevronLeft size={14} color="#64748B"/>
            </button>
            {[...Array(pagination.pages)].map((_,i)=>{
              const p=i+1;
              if(pagination.pages>7 && Math.abs(p-page)>2 && p!==1 && p!==pagination.pages){
                if(p===2||p===pagination.pages-1) return <span key={p} style={{ color:'#94A3B8',padding:'0 4px' }}>…</span>;
                return null;
              }
              return (
                <button key={p} onClick={()=>setPage(p)}
                  style={{ width:32,height:32,borderRadius:9,border:'1px solid',fontSize:13,fontWeight:700,
                    cursor:'pointer',transition:'all .15s',
                    background: p===page ? 'linear-gradient(135deg,#6366F1,#4F46E5)' : '#fff',
                    color:      p===page ? '#fff' : '#64748B',
                    borderColor:p===page ? '#6366F1' : '#E2E8F0',
                    boxShadow:  p===page ? '0 2px 8px rgba(99,102,241,0.35)' : 'none' }}>
                  {p}
                </button>
              );
            })}
            <button onClick={()=>setPage(p=>Math.min(pagination.pages,p+1))} disabled={page===pagination.pages}
              style={{ width:32,height:32,borderRadius:9,border:'1px solid #E2E8F0',background:'#fff',
                display:'flex',alignItems:'center',justifyContent:'center',
                cursor:page===pagination.pages?'not-allowed':'pointer',opacity:page===pagination.pages?.4:1 }}>
              <ChevronRight size={14} color="#64748B"/>
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default UserManagementPage;
