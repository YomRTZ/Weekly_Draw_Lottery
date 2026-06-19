import { useState, useEffect } from 'react';
import { Trophy, ChevronDown, ChevronUp, Award, Calendar, Hash, Users } from 'lucide-react';
import { formatDate } from '../../utils/helpers';
import DrawService from '../../services/draw.service';

const DrawResultsPage = () => {
  const [expanded, setExpanded] = useState(null);
  const [draws,    setDraws]    = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true); setError(null);
        const res = await DrawService.getDrawHistory(50, 1);
        if (res.success && res.data) setDraws(res.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 min-h-screen">

      {/* Header */}
      <div className="mb-8 animate-fadeUp">
        <p className="eyebrow mb-1.5">History</p>
        <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">Draw Results</h1>
        <p className="text-[14px] text-slate-500 mt-0.5">Past draws and their winners</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-2xl text-sm text-red-600">{error}</div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white rounded-3xl border border-slate-100 p-6 space-y-3">
              <div className="flex items-center gap-3">
                <div className="skeleton w-12 h-12 rounded-2xl" />
                <div className="flex-1 space-y-2">
                  <div className="skeleton h-4 w-1/3 rounded-xl" />
                  <div className="skeleton h-3 w-1/4 rounded-xl" />
                </div>
                <div className="flex gap-3">
                  <div className="skeleton h-14 w-24 rounded-2xl" />
                  <div className="skeleton h-14 w-20 rounded-2xl" />
                  <div className="skeleton h-14 w-24 rounded-2xl" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : draws.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-100 py-24 text-center shadow-sm">
          <div className="w-16 h-16 bg-slate-50 rounded-3xl border border-slate-100 flex items-center justify-center mx-auto mb-4">
            <Trophy className="w-7 h-7 text-slate-300" />
          </div>
          <p className="text-[15px] font-bold text-slate-700">No draw results yet</p>
          <p className="text-[13.5px] text-slate-400 mt-1">Results will appear here after draws are completed.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {draws.map((draw, i) => (
            <div
              key={draw.id}
              className="bg-white rounded-3xl border border-slate-100 overflow-hidden animate-fadeUp"
              style={{ animationDelay: `${i * 0.06}s`, boxShadow: '0 2px 8px rgba(15,23,42,0.05)' }}
            >
              <button
                className="w-full text-left p-5 hover:bg-slate-50/80 transition-colors"
                onClick={() => setExpanded(expanded === draw.id ? null : draw.id)}
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
                      style={{ background: 'linear-gradient(135deg,#EEF2FF,#E0E7FF)' }}>
                      <Trophy className="w-5 h-5 text-indigo-600" />
                    </div>
                    <div>
                      <p className="font-black text-slate-900 text-[15px]" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                        Draw #{draw.id}
                      </p>
                      <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5 font-medium">
                        <Calendar className="w-3 h-3" /> {formatDate(draw.date)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="rounded-2xl px-3 py-2 text-center min-w-[80px] border"
                      style={{ background: 'linear-gradient(135deg,#FFFBEB,#FEF3C7)', borderColor: '#FDE68A' }}>
                      <p className="eyebrow mb-1">Prize</p>
                      <p className="text-[13px] font-black prize-value leading-none">{draw.prize?.toLocaleString()} ETB</p>
                    </div>
                    <div className="rounded-2xl px-3 py-2 text-center min-w-[60px] border"
                      style={{ background: '#EEF2FF', borderColor: '#C7D2FE' }}>
                      <p className="eyebrow mb-1">Winners</p>
                      <p className="text-[13px] font-black text-indigo-600 leading-none">{draw.winners}</p>
                    </div>
                    <div className="rounded-2xl px-3 py-2 text-center min-w-[80px] border border-slate-100 bg-slate-50">
                      <p className="eyebrow mb-1">Number</p>
                      <p className="text-[13px] font-black font-mono text-slate-800 leading-none">{draw.number}</p>
                    </div>
                    <div className="text-slate-400 ml-2 flex-shrink-0">
                      {expanded === draw.id
                        ? <ChevronUp className="w-4 h-4" />
                        : <ChevronDown className="w-4 h-4" />}
                    </div>
                  </div>
                </div>
              </button>

              {/* Expanded winners */}
              {expanded === draw.id && (
                <div className="px-5 pb-5 border-t border-slate-100 pt-4 animate-fadeIn"
                  style={{ background: 'linear-gradient(135deg,#FAFAFA,#F8F9FF)' }}>
                  <p className="eyebrow mb-3">Winner Details</p>
                  <div className="space-y-2">
                    {[...Array(draw.winners)].map((_, i) => (
                      <div
                        key={i}
                        className="bg-white rounded-2xl flex items-center justify-between px-4 py-3 border border-slate-100"
                        style={{ boxShadow: '0 1px 4px rgba(15,23,42,0.04)' }}
                      >
                        <span className="flex items-center gap-2.5 text-sm text-slate-600 font-semibold">
                          <div className="w-7 h-7 rounded-xl bg-indigo-50 flex items-center justify-center">
                            <Award className="w-3.5 h-3.5 text-indigo-500" />
                          </div>
                          Winner #{i + 1}
                        </span>
                        <span className="text-sm font-black tracking-tight prize-value">
                          {(draw.prize / draw.winners).toLocaleString()} ETB
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DrawResultsPage;
