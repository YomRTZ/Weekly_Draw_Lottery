import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Ticket, Check, Shield, Wallet, Minus, Plus, Sparkles, Star } from 'lucide-react';
import TicketService from '../../services/ticket.service';

const TICKET_PRICE = 10;

const packages = [
  { id: 1, name: 'Starter', tickets: 5,  desc: 'Great for beginners',        color: '#6366F1', bg: '#EEF2FF' },
  { id: 2, name: 'Popular', tickets: 10, desc: 'Most players choose this',   color: '#A855F7', bg: '#F5F3FF', highlight: true },
  { id: 3, name: 'Premium', tickets: 25, desc: 'Better odds, more fun',      color: '#EC4899', bg: '#FDF4FF' },
  { id: 4, name: 'Mega',    tickets: 50, desc: 'Maximum chance to win',      color: '#F59E0B', bg: '#FFFBEB' },
];

const msgIncludesInsufficientBalance = (msg) =>
  typeof msg === 'string' && msg.toLowerCase().includes('insufficient balance');

const BuyTicketsPage = () => {
  const navigate  = useNavigate();
  const [selected, setSelected] = useState(null);
  const [qty,      setQty]      = useState(1);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState(null);

  const selectedPkg  = packages.find((p) => p.id === selected);
  const totalTickets = selectedPkg ? selectedPkg.tickets * qty : 0;
  const total        = totalTickets * TICKET_PRICE;

  const handlePurchase = async () => {
    if (!selectedPkg) { setError('Please select a package.'); return; }
    try {
      setLoading(true); setError(null);
      const res = await TicketService.buyTicket({
        packageId: selectedPkg.id,
        quantity:  totalTickets,
        amount:    total,
      });
      if (res.success) {
        alert(`Successfully purchased ${totalTickets} tickets!`);
        setSelected(null); setQty(1);
      } else {
        setError(res.message || 'Failed to purchase tickets.');
      }
    } catch (err) {
      setError(err.message || 'An error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 min-h-screen">

      {/* Header */}
      <div className="mb-8 animate-fadeUp">
        <p className="eyebrow mb-1.5">Weekly Draw</p>
        <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">Buy Tickets</h1>
        <p className="text-[14px] text-slate-500 mt-1">Choose a package and enter this week's draw</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">

        {/* Package cards */}
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {packages.map((pkg, i) => {
            const isSelected = selected === pkg.id;
            return (
              <button
                key={pkg.id}
                onClick={() => { setSelected(pkg.id); setError(null); }}
                className={`text-left bg-white rounded-3xl p-6 transition-all duration-200 relative overflow-hidden animate-fadeUp ${
                  isSelected
                    ? 'shadow-xl ring-2'
                    : 'border border-slate-100 hover:shadow-lg hover:-translate-y-0.5 shadow-sm'
                }`}
                style={{
                  animationDelay: `${i * 0.08}s`,
                  ...(isSelected ? { ringColor: pkg.color, boxShadow: `0 8px 30px ${pkg.color}28, 0 0 0 2px ${pkg.color}` } : {}),
                }}
              >
                {/* Color bar top */}
                <div
                  className="absolute top-0 left-0 right-0 h-1 rounded-t-3xl transition-all"
                  style={{ background: isSelected ? pkg.color : '#E2E8F0' }}
                />

                {pkg.highlight && !isSelected && (
                  <span
                    className="absolute top-3 right-3 px-2 py-0.5 rounded-full text-[9.5px] font-bold flex items-center gap-1"
                    style={{ background: `${pkg.color}18`, color: pkg.color }}
                  >
                    <Star className="w-2.5 h-2.5" /> Popular
                  </span>
                )}

                {isSelected && (
                  <div
                    className="absolute top-3 right-3 w-6 h-6 rounded-full flex items-center justify-center"
                    style={{ background: pkg.color }}
                  >
                    <Check className="w-3.5 h-3.5 text-white" />
                  </div>
                )}

                <div className="mt-3">
                  <div
                    className="w-10 h-10 rounded-2xl flex items-center justify-center mb-4"
                    style={{ background: isSelected ? pkg.color : pkg.bg }}
                  >
                    <Ticket className="w-5 h-5" style={{ color: isSelected ? '#fff' : pkg.color }} />
                  </div>

                  <p className="eyebrow mb-2">{pkg.name}</p>
                  <p className="text-[1.75rem] font-black tracking-tight text-slate-900 leading-none">
                    {pkg.tickets * TICKET_PRICE}
                    <span className="text-[13px] font-semibold text-slate-400 ml-1">ETB</span>
                  </p>
                  <p className="text-[12.5px] text-slate-500 mt-1.5 font-medium">{pkg.tickets} tickets</p>
                  <p className="text-[11.5px] text-slate-400 mt-0.5">{pkg.desc}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Order summary — sticky */}
        <div className="bg-white rounded-3xl border border-slate-100 sticky top-24 h-fit shadow-sm overflow-hidden animate-fadeUp" style={{ animationDelay: '0.3s' }}>

          {/* Card header */}
          <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2" style={{ background: 'linear-gradient(135deg,#F8FAFC,#EEF2FF)' }}>
            <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center">
              <Ticket className="w-4 h-4 text-white" />
            </div>
            <h3 className="text-[13px] font-bold text-slate-700 uppercase tracking-wide">Order Summary</h3>
          </div>

          <div className="p-5">
            {selectedPkg ? (
              <div className="space-y-4">
                {/* Detail rows */}
                <div className="bg-slate-50 rounded-2xl border border-slate-100 divide-y divide-slate-100 overflow-hidden">
                  <div className="flex justify-between items-center px-4 py-2.5 text-sm">
                    <span className="text-slate-500 font-medium">Package</span>
                    <span className="font-bold text-slate-800">{selectedPkg.name}</span>
                  </div>
                  <div className="flex justify-between items-center px-4 py-2.5 text-sm">
                    <span className="text-slate-500 font-medium">Tickets / set</span>
                    <span className="font-bold text-slate-800">{selectedPkg.tickets}</span>
                  </div>
                  <div className="flex items-center justify-between px-4 py-2.5 text-sm">
                    <span className="text-slate-500 font-medium">Quantity</span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setQty((q) => Math.max(1, q - 1))}
                        className="w-7 h-7 rounded-lg border border-slate-200 hover:bg-slate-100 flex items-center justify-center transition-colors"
                      >
                        <Minus className="w-3 h-3 text-slate-500" />
                      </button>
                      <span className="w-6 text-center font-black text-slate-800 text-sm">{qty}</span>
                      <button
                        onClick={() => setQty((q) => Math.min(10, q + 1))}
                        className="w-7 h-7 rounded-lg border border-slate-200 hover:bg-slate-100 flex items-center justify-center transition-colors"
                      >
                        <Plus className="w-3 h-3 text-slate-500" />
                      </button>
                    </div>
                  </div>
                  <div className="flex justify-between items-center px-4 py-2.5 text-sm">
                    <span className="text-slate-500 font-medium">Total tickets</span>
                    <span className="font-black text-slate-800">{totalTickets}</span>
                  </div>
                </div>

                {/* Total — gradient */}
                <div className="rounded-2xl px-4 py-3 flex items-center justify-between"
                  style={{ background: 'linear-gradient(135deg,#EEF2FF,#F5F3FF)', border: '1px solid #C7D2FE' }}>
                  <span className="text-sm font-bold text-slate-700">Total Amount</span>
                  <span className="text-2xl font-black tracking-tight" style={{ background: 'linear-gradient(135deg,#6366F1,#A855F7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                    {total} ETB
                  </span>
                </div>

                {error && (
                  <div className="p-3 bg-red-50 border border-red-100 rounded-2xl text-sm text-red-600">
                    {error}
                    {msgIncludesInsufficientBalance(error) && (
                      <button
                        onClick={() => navigate('/profile')}
                        className="mt-2.5 w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold transition-colors flex items-center justify-center gap-1.5"
                      >
                        <Wallet className="w-4 h-4" /> Add Funds to Wallet
                      </button>
                    )}
                  </div>
                )}

                <button
                  onClick={handlePurchase}
                  disabled={loading}
                  className="btn-accent w-full justify-center py-3.5 text-[14px] rounded-2xl"
                >
                  {loading ? (
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <><Sparkles className="w-4 h-4" /> Purchase Tickets</>
                  )}
                </button>

                <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 font-medium">
                  <Shield className="w-3.5 h-3.5" /> Secure · Funds deducted from wallet
                </p>
              </div>
            ) : (
              <div className="text-center py-12 text-slate-400">
                <div className="w-16 h-16 rounded-3xl bg-slate-50 border border-slate-100 flex items-center justify-center mx-auto mb-4">
                  <Ticket className="w-7 h-7 opacity-30" />
                </div>
                <p className="text-sm font-semibold text-slate-400">Select a package to continue</p>
                <p className="text-[12px] text-slate-300 mt-1">Pick one of the options on the left</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BuyTicketsPage;
