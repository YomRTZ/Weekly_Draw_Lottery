import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Phone, Calendar, Edit2, Save, X, Wallet, Plus, LogOut, Ticket, Trophy, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import UserService from '../../services/user.service';
import PaymentService from '../../services/payment.service';

const ProfilePage = () => {
  const navigate = useNavigate();
  const { user: authUser, logout, updateWalletBalance } = useAuth();

  const [edit,          setEdit]          = useState(false);
  const [loading,       setLoading]       = useState(true);
  const [error,         setError]         = useState(null);
  const [walletLoading, setWalletLoading] = useState(false);
  const [showModal,     setShowModal]     = useState(false);
  const [creditAmount,  setCreditAmount]  = useState('');
  const [walletBalance, setWalletBalance] = useState(0);
  const [profile, setProfile] = useState({
    name:     authUser?.name  || 'User',
    email:    authUser?.email || '',
    phone:    '',
    joined:   new Date().toISOString().split('T')[0],
    tickets:  0,
    winnings: 0,
  });

  useEffect(() => {
    (async () => {
      try {
        setError(null);
        const [profileRes, walletRes] = await Promise.all([
          UserService.getProfile(),
          UserService.getWalletBalance(),
        ]);
        if (profileRes.success && profileRes.data) {
          const d = profileRes.data;
          setProfile({
            name:     d.name     || authUser?.name  || 'User',
            email:    d.email    || authUser?.email || '',
            phone:    d.phone    || '',
            joined:   d.createdAt ? d.createdAt.split('T')[0] : new Date().toISOString().split('T')[0],
            tickets:  d.ticketsBought  || 0,
            winnings: d.totalWinnings  || 0,
          });
        }
        if (walletRes.success) {
          const bal = walletRes.data || 0;
          setWalletBalance(bal);
          updateWalletBalance(bal);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    })();
  }, [authUser]);

  const handleCreditWallet = async () => {
    if (!creditAmount || parseFloat(creditAmount) <= 0) {
      setError('Please enter a valid amount.'); return;
    }
    try {
      setWalletLoading(true); setError(null);
      const res = await PaymentService.createPayment(creditAmount);
      if (!res.success || !res.data?.checkout_url) {
        setError(res.message || 'Failed to initiate payment.'); return;
      }
      setShowModal(false); setCreditAmount('');
      window.location.replace(res.data.checkout_url);
    } catch (err) {
      setError(err.message || 'An error occurred.');
    } finally {
      setWalletLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      const res = await UserService.updateProfile(profile);
      if (res.success) { setEdit(false); setError(null); }
      else setError(res.message || 'Failed to update profile.');
    } catch (err) {
      setError(err.message || 'An error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const Field = ({ label, icon: Icon, value, editable, field }) => (
    <div>
      <label className="eyebrow block mb-1.5">{label}</label>
      <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-all ${
        edit && editable ? 'bg-white border-indigo-200 shadow-[0_0_0_3px_rgba(99,102,241,0.1)]' : 'bg-slate-50 border-slate-100'
      }`}>
        <Icon className="w-4 h-4 text-slate-400 flex-shrink-0" />
        {edit && editable ? (
          <input
            value={value}
            onChange={(e) => setProfile({ ...profile, [field]: e.target.value })}
            className="flex-1 bg-transparent outline-none text-sm text-slate-800 font-semibold"
          />
        ) : (
          <span className="text-sm text-slate-700 font-semibold">{value || '—'}</span>
        )}
      </div>
    </div>
  );

  const initials = profile.name.charAt(0).toUpperCase();

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 min-h-screen">

      {loading ? (
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="skeleton h-16 rounded-3xl" />
          ))}
        </div>
      ) : (
        <>
          {/* Profile card */}
          <div className="bg-white rounded-3xl border border-slate-100 overflow-hidden mb-4 shadow-sm animate-fadeUp">

            {/* Cover gradient */}
            <div className="h-32 relative" style={{ background: 'linear-gradient(135deg,#312E81,#6366F1,#A855F7)' }}>
              <div className="absolute inset-0 opacity-[0.08]"
                style={{
                  backgroundImage: 'linear-gradient(rgba(255,255,255,0.7) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.7) 1px, transparent 1px)',
                  backgroundSize: '30px 30px',
                }}
              />
            </div>

            {/* Avatar overlapping cover */}
            <div className="px-6 -mt-14 flex items-end gap-4 pb-2">
              <div
                className="w-24 h-24 rounded-3xl flex items-center justify-center text-white text-3xl font-black flex-shrink-0 border-4 border-white"
                style={{
                  background: 'linear-gradient(135deg,#6366F1,#A855F7)',
                  boxShadow: '0 8px 24px rgba(99,102,241,0.4)',
                }}
              >
                {initials}
              </div>
              <div className="pb-3">
                <h2 className="text-[1.125rem] font-black tracking-tight text-slate-900">{profile.name}</h2>
                <p className="text-[11.5px] text-slate-400 mt-0.5 font-semibold uppercase tracking-wide">
                  Member since {profile.joined}
                </p>
              </div>
            </div>

            {/* Fields section */}
            <div className="px-6 pb-6">
              <div className="flex items-center justify-between mb-5">
                <p className="text-[12.5px] font-bold text-slate-600 uppercase tracking-widest">Profile Information</p>
                <div className="flex items-center gap-1">
                  <button
                    onClick={async () => { await logout(); navigate('/login'); }}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" /> Logout
                  </button>
                  <button
                    onClick={() => setEdit(!edit)}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors"
                  >
                    {edit ? <><X className="w-3.5 h-3.5" /> Cancel</> : <><Edit2 className="w-3.5 h-3.5" /> Edit</>}
                  </button>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-3">
                <Field label="Full Name" icon={User}     value={profile.name}  editable field="name" />
                <Field label="Email"     icon={Mail}     value={profile.email} editable={false} />
                <Field label="Phone"     icon={Phone}    value={profile.phone} editable field="phone" />
                <Field label="Joined"    icon={Calendar} value={profile.joined} editable={false} />
              </div>

              {error && (
                <div className="mt-4 p-3 bg-red-50 border border-red-100 rounded-2xl text-sm text-red-600">{error}</div>
              )}

              {edit && (
                <div className="mt-4 flex justify-end gap-2">
                  <button onClick={() => setEdit(false)} className="btn-ghost px-5 rounded-xl">
                    <X className="w-4 h-4" /> Cancel
                  </button>
                  <button onClick={handleSave} className="btn-accent px-5 rounded-xl">
                    <Save className="w-4 h-4" /> Save
                  </button>
                </div>
              )}

              {/* Stats tiles */}
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-2xl p-4 text-center border" style={{ background: 'linear-gradient(135deg,#EEF2FF,#F5F3FF)', borderColor: '#C7D2FE' }}>
                  <div className="flex items-center justify-center gap-1.5 mb-2">
                    <Ticket className="w-3.5 h-3.5 text-indigo-500" />
                    <p className="eyebrow">Tickets Bought</p>
                  </div>
                  <p className="text-2xl font-black tracking-tight text-slate-900">{profile.tickets}</p>
                </div>
                <div className="rounded-2xl p-4 text-center border" style={{ background: 'linear-gradient(135deg,#FFFBEB,#FEF3C7)', borderColor: '#FDE68A' }}>
                  <div className="flex items-center justify-center gap-1.5 mb-2">
                    <Trophy className="w-3.5 h-3.5 text-amber-500" />
                    <p className="eyebrow">Total Winnings</p>
                  </div>
                  <p className="text-2xl font-black tracking-tight prize-value">{profile.winnings.toLocaleString()} ETB</p>
                </div>
              </div>
            </div>
          </div>

          {/* Wallet card */}
          <div
            className="rounded-3xl p-5 text-white relative overflow-hidden animate-fadeUp noise"
            style={{ background: 'linear-gradient(135deg,#312E81,#6366F1,#A855F7)', boxShadow: '0 8px 30px rgba(99,102,241,0.35)', animationDelay: '0.15s' }}
          >
            <div className="orb orb-blue w-40 h-40 -top-10 -right-10 opacity-40" />
            <div className="relative z-10 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-white/20">
                  <Wallet className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-[11px] text-indigo-200 font-bold uppercase tracking-widest mb-0.5">Wallet Balance</p>
                  <p className="text-2xl font-black tracking-tight">
                    {walletBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })} ETB
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowModal(true)}
                className="flex items-center gap-1.5 px-5 py-2.5 bg-white text-indigo-700 rounded-2xl text-sm font-bold hover:bg-indigo-50 transition-all hover:-translate-y-0.5 shadow-xl"
              >
                <Plus className="w-4 h-4" /> Add Funds
              </button>
            </div>
          </div>
        </>
      )}

      {/* Add Funds modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 animate-fadeIn backdrop-blur-sm">
          <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl animate-scaleIn">
            {/* Modal header */}
            <div className="px-6 py-5 flex items-center justify-between border-b border-slate-100" style={{ background: 'linear-gradient(135deg,#EEF2FF,#F5F3FF)' }}>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <h3 className="text-base font-bold text-slate-900">Add Funds</h3>
              </div>
              <button
                onClick={() => { setShowModal(false); setCreditAmount(''); setError(null); }}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-500 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6">
              <label className="block text-[13px] font-bold text-slate-700 mb-2">Amount (ETB)</label>
              <input
                type="number"
                value={creditAmount}
                onChange={(e) => setCreditAmount(e.target.value)}
                placeholder="e.g. 500"
                className="input mb-4 rounded-xl"
              />

              {/* Quick amounts */}
              <div className="flex gap-2 mb-4">
                {[100, 500, 1000, 2000].map((amt) => (
                  <button
                    key={amt}
                    onClick={() => setCreditAmount(String(amt))}
                    className={`flex-1 py-1.5 rounded-xl text-[12px] font-bold transition-all ${
                      creditAmount === String(amt)
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-50 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 border border-slate-200'
                    }`}
                  >
                    {amt}
                  </button>
                ))}
              </div>

              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-100 rounded-xl text-sm text-red-600">{error}</div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => { setShowModal(false); setCreditAmount(''); setError(null); }}
                  disabled={walletLoading}
                  className="btn-ghost flex-1 justify-center rounded-xl"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreditWallet}
                  disabled={walletLoading}
                  className="btn-accent flex-1 justify-center rounded-xl"
                >
                  {walletLoading ? (
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    'Add Funds'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfilePage;
