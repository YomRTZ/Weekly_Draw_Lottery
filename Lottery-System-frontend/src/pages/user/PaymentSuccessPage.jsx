import { useEffect, useState, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, Loader2, Wallet, Ticket, Home, Sparkles } from 'lucide-react';
import PaymentService from '../../services/payment.service';
import UserService from '../../services/user.service';
import { useAuth } from '../../context/AuthContext';

const PaymentSuccessPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { updateWalletBalance } = useAuth();

  const [phase,        setPhase]        = useState('verifying');
  const [amount,       setAmount]       = useState(null);
  const [newBalance,   setNewBalance]   = useState(null);
  const [txRef,        setTxRef]        = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;

    const ref =
      searchParams.get('tx_ref') ||
      searchParams.get('txRef')  ||
      searchParams.get('trx_ref') ||
      searchParams.get('reference');

    setTxRef(ref);

    if (!ref) {
      setErrorMessage(`Transaction reference not found in the URL. Full URL: ${window.location.href}`);
      setPhase('error');
      return;
    }

    const verify = async () => {
      try {
        const verifyResp = await PaymentService.verifyPayment(ref);
        if (verifyResp.success) {
          setAmount(verifyResp.data?.amount ?? null);
          const walletResp = await UserService.getWalletBalance();
          const balance = walletResp.success
            ? (walletResp.data ?? 0)
            : (verifyResp.data?.newBalance ?? 0);
          setNewBalance(balance);
          updateWalletBalance(balance);
          setPhase('success');
        } else {
          setErrorMessage(verifyResp.message || 'Payment could not be verified.');
          setPhase('failed');
        }
      } catch (err) {
        setErrorMessage(err.message || 'An unexpected error occurred.');
        setPhase('error');
      }
    };
    verify();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md animate-scaleIn">

        {/* Verifying */}
        {phase === 'verifying' && (
          <div className="bg-white rounded-3xl border border-slate-100 p-10 text-center shadow-xl">
            <div className="w-20 h-20 rounded-3xl bg-indigo-50 flex items-center justify-center mx-auto mb-6">
              <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
            </div>
            <h2 className="text-xl font-black text-slate-900 mb-2">Verifying Payment</h2>
            <p className="text-[14px] text-slate-500">Please wait while we confirm your transaction…</p>
            <p className="text-[12px] text-slate-400 mt-2 font-medium">Do not close this tab.</p>
          </div>
        )}

        {/* Success */}
        {phase === 'success' && (
          <div className="overflow-hidden rounded-3xl shadow-2xl shadow-indigo-500/10">
            {/* Header gradient */}
            <div
              className="px-7 py-10 text-center relative noise"
              style={{ background: 'linear-gradient(135deg,#312E81,#6366F1,#A855F7)' }}
            >
              <div className="orb orb-blue w-40 h-40 -top-10 -right-10 opacity-40" />
              <div className="relative z-10">
                <div className="w-20 h-20 rounded-3xl bg-white/20 flex items-center justify-center mx-auto mb-4 border border-white/30 backdrop-blur-sm">
                  <CheckCircle className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-2xl font-black text-white">Payment Successful!</h2>
                <p className="text-indigo-200 text-[13.5px] mt-1">Your wallet has been credited.</p>
              </div>
            </div>

            <div className="bg-white p-6 space-y-4">
              {/* Tiles */}
              {(amount !== null || newBalance !== null) && (
                <div className="grid grid-cols-2 gap-3">
                  {amount !== null && (
                    <div className="rounded-2xl p-4 text-center border"
                      style={{ background: 'linear-gradient(135deg,#EEF2FF,#F5F3FF)', borderColor: '#C7D2FE' }}>
                      <p className="eyebrow mb-2">Amount Added</p>
                      <p className="text-2xl font-black tracking-tight text-slate-900">
                        {Number(amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5 font-medium">ETB</p>
                    </div>
                  )}
                  {newBalance !== null && (
                    <div className="rounded-2xl p-4 text-center border"
                      style={{ background: 'linear-gradient(135deg,#FFFBEB,#FEF3C7)', borderColor: '#FDE68A' }}>
                      <p className="eyebrow mb-2 flex items-center justify-center gap-1">
                        <Wallet className="w-3 h-3" /> New Balance
                      </p>
                      <p className="text-2xl font-black tracking-tight prize-value">
                        {Number(newBalance).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5 font-medium">ETB</p>
                    </div>
                  )}
                </div>
              )}

              {txRef && (
                <div className="bg-slate-50 border border-slate-100 rounded-2xl px-4 py-3 flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-500">Tx Ref</span>
                  <span className="text-xs font-mono text-slate-600 truncate">{txRef}</span>
                </div>
              )}

              <div className="flex gap-3">
                <button onClick={() => navigate('/buy-tickets')} className="btn-accent flex-1 justify-center py-3 rounded-2xl">
                  <Ticket className="w-4 h-4" /> Buy Tickets
                </button>
                <button onClick={() => navigate('/profile')} className="btn-ghost flex-1 justify-center py-3 rounded-2xl">
                  <Wallet className="w-4 h-4" /> My Wallet
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Failed / Error */}
        {(phase === 'failed' || phase === 'error') && (
          <div className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-xl">
            <div className="px-7 py-10 text-center" style={{ background: 'linear-gradient(135deg,#FEF2F2,#FFF5F5)' }}>
              <div className="w-20 h-20 rounded-3xl bg-red-100 flex items-center justify-center mx-auto mb-4">
                <XCircle className="w-10 h-10 text-red-500" />
              </div>
              <h2 className="text-2xl font-black text-slate-900">
                {phase === 'failed' ? 'Payment Failed' : 'Something Went Wrong'}
              </h2>
              <p className="text-[13.5px] text-slate-500 mt-1.5 break-all">{errorMessage}</p>
            </div>

            <div className="p-6 space-y-4">
              <div className="bg-amber-50 border border-amber-100 rounded-2xl px-4 py-3">
                <p className="text-xs font-bold text-amber-700 mb-1">Debug — Current URL:</p>
                <p className="text-xs text-amber-600 break-all font-mono">{window.location.href}</p>
              </div>

              <div className="flex gap-3">
                <button onClick={() => navigate('/profile')} className="btn-accent flex-1 justify-center py-3 rounded-2xl">
                  <Wallet className="w-4 h-4" /> Check Wallet
                </button>
                <button onClick={() => navigate('/')} className="btn-ghost flex-1 justify-center py-3 rounded-2xl">
                  <Home className="w-4 h-4" /> Home
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default PaymentSuccessPage;
