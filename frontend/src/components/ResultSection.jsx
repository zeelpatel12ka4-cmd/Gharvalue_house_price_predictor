import { useMemo } from 'react';
import { TrendingUp, ArrowDown, ArrowUp, IndianRupee, BarChart3, Target, Gauge } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { formatIndianNumber } from '../services/api';

const CHART_COLORS = ['#0d9488', '#14b8a6', '#2dd4bf', '#5eead4'];

// --- Confidence Gauge ---
function ConfidenceGauge({ score }) {
  const color = score >= 80 ? '#0d9488' : score >= 60 ? '#f59e0b' : '#ef4444';
  const circumference = 2 * Math.PI * 54;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-32 h-32">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="54" fill="none" stroke="#e2e8f0" strokeWidth="8" />
          <circle
            cx="60" cy="60" r="54"
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 1s ease-out' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display font-bold text-2xl" style={{ color }}>{score}%</span>
          <span className="text-xs text-slate-500">Confidence</span>
        </div>
      </div>
    </div>
  );
}

// --- Price Range Bar ---
function PriceRangeBar({ min, max, predicted }) {
  const range = max - min;
  const predictedPos = range > 0 ? ((predicted - min) / range) * 100 : 50;

  return (
    <div>
      <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
        <span className="flex items-center gap-1"><ArrowDown size={12} /> Min</span>
        <span className="flex items-center gap-1">Max <ArrowUp size={12} /></span>
      </div>
      <div className="relative h-3 bg-slate-200 rounded-full overflow-hidden">
        <div
          className="absolute inset-y-0 left-0 bg-gradient-to-r from-teal-400 to-teal-600 rounded-full"
          style={{ width: '100%' }}
        />
        {/* Predicted marker */}
        <div
          className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white border-2 border-teal-600 rounded-full shadow-md z-10"
          style={{ left: `calc(${predictedPos}% - 8px)` }}
        />
      </div>
      <div className="flex items-center justify-between mt-2">
        <span className="text-sm font-semibold text-slate-700">
          {'\u20B9'}{min.toFixed(1)}L
        </span>
        <span className="text-xs text-teal-600 font-medium">
          Predicted: {'\u20B9'}{predicted.toFixed(1)}L
        </span>
        <span className="text-sm font-semibold text-slate-700">
          {'\u20B9'}{max.toFixed(1)}L
        </span>
      </div>
    </div>
  );
}

// --- Feature Importance Chart ---
function FeatureChart({ importance }) {
  const data = useMemo(() =>
    Object.entries(importance).map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value),
    [importance]
  );

  return (
    <div className="h-48">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ left: 10, right: 20, top: 5, bottom: 5 }}>
          <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} tickFormatter={v => `${v}%`} />
          <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 12 }} />
          <Tooltip
            formatter={(v) => [`${v}%`, 'Importance']}
            contentStyle={{
              borderRadius: '12px',
              border: '1px solid #e2e8f0',
              boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
              fontSize: '13px',
            }}
          />
          <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={20}>
            {data.map((_, i) => (
              <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// --- Custom Tooltip for Bar Chart ---

// --- Main Result Section ---
export default function ResultSection({ data }) {
  const { prediction, input_summary } = data;

  const priceInLacs = prediction.price_lacs;
  const priceInRupees = prediction.price_rupees;
  const formattedRupees = formatIndianNumber(priceInRupees);

  // Format as Crores if >= 100 lacs
  const priceDisplay = priceInLacs >= 100
    ? `${(priceInLacs / 100).toFixed(2)} Cr`
    : `${priceInLacs.toFixed(1)} Lacs`;

  return (
    <div className="animate-slide-up space-y-6">
      {/* Main price card */}
      <div className="glass-card p-8 text-center relative overflow-hidden">
        {/* Background glow */}
        <div className="absolute inset-0 bg-gradient-to-br from-teal-50/50 to-transparent pointer-events-none" />

        <div className="relative">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-100 text-teal-700 text-sm font-medium mb-4">
            <Target size={14} />
            Estimated Property Value
          </div>

          {/* Price - The visual focal point */}
          <div className="mb-3">
            <span className="price-text text-5xl sm:text-6xl lg:text-7xl">
              {'\u20B9'}{priceDisplay}
            </span>
          </div>

          <p className="text-slate-500 text-lg">
            {'\u20B9'}{formattedRupees}
          </p>

          {/* Input summary pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-6">
            {input_summary.CITY && (
              <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-sm">
                {input_summary.CITY}
                {input_summary.CITY_MAPPED !== input_summary.CITY && (
                  <span className="text-slate-400 ml-1">(as Other)</span>
                )}
              </span>
            )}
            <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-sm">
              {input_summary.BHK_NO} {input_summary.BHK_OR_RK}
            </span>
            <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-sm">
              {input_summary.SQUARE_FT.toLocaleString()} sq ft
            </span>
            {input_summary.RERA === 1 && (
              <span className="px-3 py-1 rounded-full bg-teal-100 text-teal-700 text-sm">RERA</span>
            )}
            {input_summary.RESALE === 1 && (
              <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-sm">Resale</span>
            )}
          </div>
        </div>
      </div>

      {/* Details grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Confidence */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-500 mb-4">
            <Gauge size={16} />
            Prediction Confidence
          </div>
          <ConfidenceGauge score={prediction.confidence_score} />
          <p className="text-xs text-slate-400 text-center mt-3">
            Based on agreement between 150 decision trees
          </p>
        </div>

        {/* Price Range */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-500 mb-4">
            <TrendingUp size={16} />
            Price Range (10th - 90th percentile)
          </div>
          <PriceRangeBar
            min={prediction.price_range.min_lacs}
            max={prediction.price_range.max_lacs}
            predicted={prediction.price_lacs}
          />
        </div>

        {/* Feature Importance */}
        <div className="glass-card p-6 sm:col-span-2 lg:col-span-1">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-500 mb-4">
            <BarChart3 size={16} />
            What Matters Most
          </div>
          <FeatureChart importance={prediction.feature_importance} />
        </div>
      </div>
    </div>
  );
}
