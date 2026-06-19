import { useState } from 'react';
import { Save, Globe, Bell, Shield, Palette, CheckCircle } from 'lucide-react';

const TABS = [
  { icon: Globe,   label: 'General',       id: 'general'       },
  { icon: Bell,    label: 'Notifications', id: 'notifications' },
  { icon: Shield,  label: 'Security',      id: 'security'      },
  { icon: Palette, label: 'Appearance',    id: 'appearance'    },
];

/* ── shared field styles ── */
const labelStyle = {
  display:'block', fontSize:11, fontWeight:700, textTransform:'uppercase',
  letterSpacing:'0.07em', color:'#94A3B8', marginBottom:6,
};
const inputStyle = {
  width:'100%', padding:'11px 14px', borderRadius:12, border:'1.5px solid #E2E8F0',
  background:'#F8FAFC', fontSize:13.5, color:'#0F172A', outline:'none',
  fontFamily:'inherit', boxSizing:'border-box', transition:'border-color .15s, box-shadow .15s',
};
const selectStyle = { ...inputStyle, cursor:'pointer', appearance:'none',
  backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2394A3B8' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E")`,
  backgroundRepeat:'no-repeat', backgroundPosition:'right 12px center', paddingRight:36 };

const SectionTitle = ({ children }) => (
  <div style={{ marginBottom:20 }}>
    <p style={{ fontSize:10, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.08em',
      color:'#94A3B8', marginBottom:4 }}>Configuration</p>
    <h3 style={{ fontSize:16, fontWeight:800, color:'#0F172A', letterSpacing:'-0.02em',
      fontFamily:"'Space Grotesk',sans-serif" }}>{children}</h3>
  </div>
);

/* ── panel content per tab ── */
const GeneralPanel = ({ saved, onSave }) => (
  <div style={{ display:'flex', flexDirection:'column', gap:18 }}>
    <SectionTitle>General Settings</SectionTitle>
    {[
      { label:'Site Name',    type:'text',   value:'LotteryHub', placeholder:'Site name' },
      { label:'Support Email',type:'email',  value:'support@lotteryhub.et', placeholder:'Email' },
      { label:'Contact Phone',type:'tel',    value:'+251 911 000 000', placeholder:'Phone' },
    ].map(f => (
      <div key={f.label}>
        <label style={labelStyle}>{f.label}</label>
        <input type={f.type} defaultValue={f.value} placeholder={f.placeholder} style={inputStyle}
          onFocus={e=>{ e.target.style.borderColor='#6366F1'; e.target.style.boxShadow='0 0 0 3px rgba(99,102,241,.1)'; e.target.style.background='#fff'; }}
          onBlur={e=> { e.target.style.borderColor='#E2E8F0'; e.target.style.boxShadow='none'; e.target.style.background='#F8FAFC'; }}/>
      </div>
    ))}
    <div>
      <label style={labelStyle}>Timezone</label>
      <select defaultValue="Africa/Addis_Ababa" style={selectStyle}>
        <option value="UTC">UTC (GMT)</option>
        <option value="America/New_York">America/New_York</option>
        <option value="Europe/London">Europe/London</option>
        <option value="Africa/Addis_Ababa">Africa/Addis_Ababa</option>
      </select>
    </div>
    <div>
      <label style={labelStyle}>Currency</label>
      <select defaultValue="ETB" style={selectStyle}>
        <option value="ETB">ETB — Ethiopian Birr</option>
        <option value="USD">USD — US Dollar</option>
      </select>
    </div>
    <SaveBtn saved={saved} onSave={onSave}/>
  </div>
);

const NotifPanel = ({ saved, onSave }) => (
  <div style={{ display:'flex', flexDirection:'column', gap:18 }}>
    <SectionTitle>Notification Settings</SectionTitle>
    {[
      { label:'Email Notifications',  desc:'Send email alerts for draw results and winner announcements', on:true  },
      { label:'SMS Notifications',    desc:'Send SMS alerts to winners immediately after draw',           on:false },
      { label:'Admin Alerts',         desc:'Notify admins when a new user registers or a large payment is made', on:true },
      { label:'Weekly Summary',       desc:'Send a weekly summary report to admin email every Monday',   on:true  },
    ].map(item => (
      <div key={item.label} style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between',
        gap:16, padding:'16px 18px', background:'#F8FAFC', border:'1px solid #F1F5F9', borderRadius:14 }}>
        <div>
          <p style={{ fontSize:13.5, fontWeight:700, color:'#0F172A', marginBottom:3 }}>{item.label}</p>
          <p style={{ fontSize:12.5, color:'#64748B', lineHeight:1.55 }}>{item.desc}</p>
        </div>
        <div onClick={e => {
          const el = e.currentTarget;
          const isOn = el.dataset.on === 'true';
          el.dataset.on = String(!isOn);
          el.style.background = !isOn ? 'linear-gradient(135deg,#6366F1,#4F46E5)' : '#E2E8F0';
          el.querySelector('span').style.transform = !isOn ? 'translateX(20px)' : 'translateX(0)';
        }} data-on={String(item.on)}
          style={{ width:44, height:24, borderRadius:12, flexShrink:0, cursor:'pointer', position:'relative',
            transition:'background .2s',
            background: item.on ? 'linear-gradient(135deg,#6366F1,#4F46E5)' : '#E2E8F0' }}>
          <span style={{ position:'absolute', top:3, left:3, width:18, height:18, borderRadius:'50%',
            background:'#fff', boxShadow:'0 1px 4px rgba(0,0,0,0.2)', transition:'transform .2s',
            transform: item.on ? 'translateX(20px)' : 'translateX(0)' }}/>
        </div>
      </div>
    ))}
    <SaveBtn saved={saved} onSave={onSave}/>
  </div>
);

const SecurityPanel = ({ saved, onSave }) => (
  <div style={{ display:'flex', flexDirection:'column', gap:18 }}>
    <SectionTitle>Security Settings</SectionTitle>
    <div style={{ padding:'16px 18px', background:'#EEF2FF', border:'1px solid #C7D2FE',
      borderRadius:14, display:'flex', alignItems:'flex-start', gap:12 }}>
      <Shield size={18} color="#6366F1" style={{ flexShrink:0, marginTop:1 }}/>
      <div>
        <p style={{ fontSize:13, fontWeight:700, color:'#4338CA', marginBottom:2 }}>OTP Authentication Active</p>
        <p style={{ fontSize:12.5, color:'#6366F1', lineHeight:1.55 }}>
          All users sign in with a one-time code sent to their email. No passwords are stored.
        </p>
      </div>
    </div>
    {[
      { label:'OTP Expiry (minutes)',  type:'number', value:'10',  placeholder:'Minutes' },
      { label:'Max Login Attempts',    type:'number', value:'5',   placeholder:'Attempts' },
      { label:'Session Timeout (hrs)', type:'number', value:'24',  placeholder:'Hours' },
    ].map(f => (
      <div key={f.label}>
        <label style={labelStyle}>{f.label}</label>
        <input type={f.type} defaultValue={f.value} placeholder={f.placeholder} style={inputStyle}
          onFocus={e=>{ e.target.style.borderColor='#6366F1'; e.target.style.boxShadow='0 0 0 3px rgba(99,102,241,.1)'; e.target.style.background='#fff'; }}
          onBlur={e=> { e.target.style.borderColor='#E2E8F0'; e.target.style.boxShadow='none'; e.target.style.background='#F8FAFC'; }}/>
      </div>
    ))}
    <SaveBtn saved={saved} onSave={onSave}/>
  </div>
);

const AppearancePanel = ({ saved, onSave }) => (
  <div style={{ display:'flex', flexDirection:'column', gap:18 }}>
    <SectionTitle>Appearance</SectionTitle>
    <div>
      <label style={labelStyle}>Brand Color</label>
      <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
        {[
          { hex:'#6366F1', label:'Indigo'  },
          { hex:'#A855F7', label:'Purple'  },
          { hex:'#EC4899', label:'Pink'    },
          { hex:'#10B981', label:'Emerald' },
          { hex:'#F59E0B', label:'Amber'   },
          { hex:'#3B82F6', label:'Blue'    },
        ].map((c,i) => (
          <div key={c.hex} onClick={e => {
            document.querySelectorAll('[data-swatch]').forEach(el => el.style.boxShadow='none');
            e.currentTarget.style.boxShadow=`0 0 0 3px ${c.hex}44, 0 0 0 5px ${c.hex}`;
          }} data-swatch="true"
            style={{ width:36, height:36, borderRadius:10, background:c.hex, cursor:'pointer',
              transition:'box-shadow .15s',
              boxShadow: i===0 ? `0 0 0 3px ${c.hex}44, 0 0 0 5px ${c.hex}` : 'none' }}
            title={c.label}/>
        ))}
      </div>
    </div>
    <div>
      <label style={labelStyle}>Logo Text</label>
      <input type="text" defaultValue="LotteryHub" style={inputStyle}
        onFocus={e=>{ e.target.style.borderColor='#6366F1'; e.target.style.boxShadow='0 0 0 3px rgba(99,102,241,.1)'; e.target.style.background='#fff'; }}
        onBlur={e=> { e.target.style.borderColor='#E2E8F0'; e.target.style.boxShadow='none'; e.target.style.background='#F8FAFC'; }}/>
    </div>
    <div>
      <label style={labelStyle}>Language</label>
      <select defaultValue="en" style={selectStyle}>
        <option value="en">English</option>
        <option value="am">Amharic (አማርኛ)</option>
      </select>
    </div>
    <SaveBtn saved={saved} onSave={onSave}/>
  </div>
);

const SaveBtn = ({ saved, onSave }) => (
  <div style={{ paddingTop:4, display:'flex', alignItems:'center', gap:12 }}>
    <button onClick={onSave}
      style={{ display:'inline-flex', alignItems:'center', gap:8, padding:'11px 24px',
        borderRadius:12, fontSize:13.5, fontWeight:700,
        background:'linear-gradient(135deg,#6366F1,#4F46E5)', color:'#fff',
        border:'none', cursor:'pointer', fontFamily:'inherit',
        boxShadow:'0 4px 14px rgba(99,102,241,0.35)', transition:'all .18s' }}
      onMouseEnter={e=>e.currentTarget.style.transform='translateY(-1px)'}
      onMouseLeave={e=>e.currentTarget.style.transform='translateY(0)'}>
      <Save size={15}/> Save Changes
    </button>
    {saved && (
      <span style={{ display:'flex', alignItems:'center', gap:5, fontSize:13, fontWeight:600,
        color:'#059669' }} className="animate-fadeIn">
        <CheckCircle size={14}/> Saved!
      </span>
    )}
  </div>
);

/* ── Main page ── */
const SettingsPage = () => {
  const [active, setActive] = useState('general');
  const [saved,  setSaved]  = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const panels = { general:GeneralPanel, notifications:NotifPanel, security:SecurityPanel, appearance:AppearancePanel };
  const ActivePanel = panels[active];

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:24 }}>

      {/* Header */}
      <div>
        <h1 style={{ fontSize:22, fontWeight:900, color:'#0F172A', letterSpacing:'-0.04em',
          fontFamily:"'Space Grotesk',sans-serif", marginBottom:2 }}>Settings</h1>
        <p style={{ fontSize:13.5, color:'#64748B' }}>Manage application configuration</p>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'200px 1fr', gap:20, alignItems:'start' }}>

        {/* Side nav */}
        <div style={{ background:'#fff', borderRadius:16, border:'1px solid #F1F5F9',
          padding:8, boxShadow:'0 2px 8px rgba(15,23,42,0.05)' }}>
          {TABS.map(tab => {
            const isActive = active === tab.id;
            return (
              <button key={tab.id} onClick={() => setActive(tab.id)}
                style={{ width:'100%', display:'flex', alignItems:'center', gap:10,
                  padding:'10px 14px', borderRadius:10, fontSize:13.5, fontWeight:600,
                  border:'none', cursor:'pointer', fontFamily:'inherit', marginBottom:2,
                  position:'relative', transition:'all .15s',
                  background: isActive ? 'linear-gradient(135deg,rgba(99,102,241,0.1),rgba(168,85,247,0.06))' : 'transparent',
                  color: isActive ? '#6366F1' : '#64748B' }}
                onMouseEnter={e=>{ if(!isActive) e.currentTarget.style.background='#F8FAFC'; }}
                onMouseLeave={e=>{ if(!isActive) e.currentTarget.style.background='transparent'; }}
              >
                {isActive && (
                  <span style={{ position:'absolute', left:0, top:'50%', transform:'translateY(-50%)',
                    width:3, height:22, borderRadius:'0 2px 2px 0',
                    background:'linear-gradient(to bottom,#6366F1,#A855F7)' }}/>
                )}
                <div style={{ width:28, height:28, borderRadius:8, display:'flex', alignItems:'center',
                  justifyContent:'center', flexShrink:0, transition:'all .15s',
                  background: isActive ? 'linear-gradient(135deg,#6366F1,#4F46E5)' : '#F1F5F9',
                  boxShadow: isActive ? '0 2px 8px rgba(99,102,241,0.35)' : 'none' }}>
                  <tab.icon size={14} color={isActive ? '#fff' : '#64748B'}/>
                </div>
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Content panel */}
        <div style={{ background:'#fff', borderRadius:16, border:'1px solid #F1F5F9',
          padding:28, boxShadow:'0 2px 8px rgba(15,23,42,0.05)' }}>
          <ActivePanel saved={saved} onSave={handleSave}/>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
