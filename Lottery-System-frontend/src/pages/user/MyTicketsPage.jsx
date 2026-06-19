import { useState, useEffect } from 'react';
import { Calendar, CheckCircle, Clock, XCircle, Ticket, Trophy } from 'lucide-react';
import { useTicket } from '../../context/TicketContext';

const statusConfig = {
  active: { icon: Clock,        label: 'Active', cls: 'badge-indigo',  color: '#6366F1', bg: '#EEF2FF' },
  won:    { icon: CheckCircle,  label: 'Won',    cls: 'badge-success', color: '#059669', bg: '#F0FDF4' },
  lost:   { icon: XCircle,      label: 'Lost',   cls: 'badge-slate',   color: '#64748B', bg: '#F1F5F9' },
};

const tabs = ['all', 'active', 'won', 'lost'];

const MyTicketsPage = () => {
  const { myTickets, fetchMyTickets } = useTicket();
  const [filter, setFilter]   = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true); setError(null);
        await fetchMyTickets();
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [fetchMyTickets]);

  const tickets  = myTickets ?? [];
  const filtered = filter === 'all' ? tickets : tickets.filter((t) => t.status === filter);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 min-h-screen">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 animate-fadeUp">
        <div>
          <p className="eyebrow mb-1.5">Your entries</p>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">My Tickets</h1>
          <p className="text-[14px] text-slate-500 mt-0.5">Track all your lottery tickets</p>
        </div>
        <div className="flex gap-0.5 bg-slate-100 p-1 rounded-2xl">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-4 py-2 rounded-xl text-[13px] font-bold transition-all duration-150 capitalize ${
                filter === tab
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-2xl text-sm text-red-600">{error}</div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white rounded-3xl border border-slate-100 p-5 space-y-3">
              <div className="skeleton h-4 w-2/3 rounded-xl" />
              <div className="skeleton h-3 w-1/2 rounded-xl" />
              <div className="skeleton h-12 w-full rounded-2xl" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-100 py-24 text-center shadow-sm">
          <div className="w-16 h-16 bg-slate-50 rounded-3xl border border-slate-100 flex items-center justify-center mx-auto mb-4">
            <Ticket className="w-7 h-7 text-slate-300" />
          </div>
          <p className="text-[15px] font-bold text-slate-700">No tickets found</p>
          <p className="text-[13.5px] text-slate-400 mt-1">
            {filter === 'all' ? "You haven't purchased any tickets yet." : `No ${filter} tickets.`}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((ticket, i) => {
            const cfg = statusConfig[ticket.status] ?? statusConfig.active;
            const StatusIcon = cfg.icon;
            const isWon = ticket.status === 'won';
            return (
              <div
                key={ticket.id}
                className={`bg-white rounded-3xl border overflow-hidden card-lift animate-fadeUp ${
                  isWon ? 'border-green-200' : 'border-slate-100'
                }`}
                style={{
                  animationDelay: `${i * 0.05}s`,
                  boxShadow: isWon ? '0 4px 20px rgba(16,185,129,0.12)' : '0 2px 8px rgba(15,23,42,0.05)',
                }}
              >
                {isWon && (
                  <div className="px-4 py-2 flex items-center justify-center gap-1.5"
                    style={{ background: 'linear-gradient(135deg,#059669,#10B981)' }}>
                    <Trophy className="w-3.5 h-3.5 text-white" />
                    <span className="text-white text-[11px] font-black uppercase tracking-wider">
                      Winner — {ticket.prize?.toLocaleString()} ETB
                    </span>
                  </div>
                )}

                <div className="h-1" style={{ background: cfg.color }} />

                <div className="p-5">
                  <div className="flex items-start justify-between gap-2 mb-4">
                    <span className="font-mono font-black text-slate-900 text-xl tracking-tight leading-none"
                      style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                      {ticket.number}
                    </span>
                    <span className={`badge ${cfg.cls} flex items-center gap-1`}>
                      <StatusIcon className="w-3 h-3" /> {cfg.label}
                    </span>
                  </div>

                  <div className="rounded-2xl px-3 py-2.5 flex items-center justify-between gap-2 text-xs border"
                    style={{ background: `${cfg.bg}80`, borderColor: `${cfg.color}20` }}>
                    <span className="text-slate-500 flex items-center gap-1 font-medium">
                      Draw <span className="font-black text-slate-700">#{ticket.draw}</span>
                    </span>
                    <span className="text-slate-400 flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> {ticket.date}
                    </span>
                    <span className="font-black text-slate-700">{ticket.price} ETB</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyTicketsPage;
