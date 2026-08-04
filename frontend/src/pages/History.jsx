import { useState, useEffect } from 'react';
import { Clock, IndianRupee, MapPin, Home, Calendar, Loader2, Inbox } from 'lucide-react';
import { getHistory, formatIndianNumber } from '../services/api';

export default function History() {
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const data = await getHistory();
      setPredictions(data.predictions || []);
    } catch (err) {
      setError(err.message || 'Failed to load history');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      {/* Header */}
      <div className="text-center mb-10">
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-navy-900 mb-3">
          Prediction History
        </h1>
        <p className="text-slate-500">
          Your recent property price predictions
        </p>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={32} className="animate-spin text-teal-600" />
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm text-center">
          {error}
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && predictions.length === 0 && (
        <div className="text-center py-20">
          <Inbox size={48} className="mx-auto text-slate-300 mb-4" />
          <h3 className="font-semibold text-lg text-slate-600 mb-2">No predictions yet</h3>
          <p className="text-slate-400">
            Go to the <a href="/predict" className="text-teal-600 hover:underline">Predict page</a> to make your first prediction.
          </p>
        </div>
      )}

      {/* Desktop table */}
      {!loading && predictions.length > 0 && (
        <>
          {/* Desktop */}
          <div className="hidden md:block overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">City</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Property</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Area</th>
                  <th className="text-right px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Predicted Price</th>
                  <th className="text-right px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Confidence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {predictions.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4 text-sm text-slate-500">
                      <div className="flex items-center gap-2">
                        <Calendar size={14} />
                        {formatDate(p.created_at)}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                        <MapPin size={14} className="text-teal-600" />
                        {p.city}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {p.bhk_no} {p.bhk_or_rk}
                      {p.rera ? <span className="ml-2 px-1.5 py-0.5 rounded text-xs bg-teal-100 text-teal-700">RERA</span> : null}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {p.square_ft?.toLocaleString()} sq ft
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="font-display font-bold text-teal-700">
                        {'\u20B9'}{p.predicted_price_lacs?.toFixed(1)}L
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className={`text-sm font-semibold ${
                        p.confidence_score >= 80 ? 'text-teal-600' :
                        p.confidence_score >= 60 ? 'text-amber-600' : 'text-red-500'
                      }`}>
                        {p.confidence_score}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-4">
            {predictions.map((p) => (
              <div key={p.id} className="glass-card p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2 font-medium text-slate-700">
                      <MapPin size={15} className="text-teal-600" />
                      {p.city}
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">{formatDate(p.created_at)}</div>
                  </div>
                  <span className="font-display font-bold text-lg text-teal-700">
                    {'\u20B9'}{p.predicted_price_lacs?.toFixed(1)}L
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="px-2 py-1 rounded-md bg-slate-100 text-slate-600">
                    {p.bhk_no} {p.bhk_or_rk}
                  </span>
                  <span className="px-2 py-1 rounded-md bg-slate-100 text-slate-600">
                    {p.square_ft?.toLocaleString()} sq ft
                  </span>
                  {p.rera ? (
                    <span className="px-2 py-1 rounded-md bg-teal-100 text-teal-700">RERA</span>
                  ) : null}
                  <span className={`px-2 py-1 rounded-md font-semibold ${
                    p.confidence_score >= 80 ? 'bg-teal-100 text-teal-700' :
                    p.confidence_score >= 60 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                  }`}>
                    {p.confidence_score}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
