import { useState, useEffect, useRef, useMemo } from 'react';
import { Search, ChevronDown, X, Info, Loader2, Calculator, RotateCcw } from 'lucide-react';
import { predictPrice, getCities, formatIndianNumber } from '../services/api';
import ResultSection from '../components/ResultSection';

// --- Toggle Switch Component ---
function ToggleSwitch({ id, checked, onChange, label, infoTooltip }) {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <label htmlFor={id} className="form-label mb-0 cursor-pointer">{label}</label>
        {infoTooltip && (
          <div className="relative">
            <button
              type="button"
              className="text-slate-400 hover:text-teal-600 transition-colors"
              onMouseEnter={() => setShowTooltip(true)}
              onMouseLeave={() => setShowTooltip(false)}
              onClick={() => setShowTooltip(!showTooltip)}
              aria-label={`Info about ${label}`}
            >
              <Info size={15} />
            </button>
            {showTooltip && (
              <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 w-64 p-3 bg-navy-900 text-white text-xs rounded-lg shadow-xl z-50 animate-fade-in">
                {infoTooltip}
                <div className="absolute left-1/2 -translate-x-1/2 top-full w-2 h-2 bg-navy-900 rotate-45 -mt-1" />
              </div>
            )}
          </div>
        )}
      </div>
      <button
        type="button"
        id={id}
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`toggle-track ${checked ? 'active' : 'inactive'}`}
      >
        <span className={`toggle-thumb ${checked ? 'active' : ''}`} />
      </button>
    </div>
  );
}

// --- City Select Component ---
function CitySelect({ value, onChange, cities }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const ref = useRef(null);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return cities.filter(c => c.toLowerCase().includes(q));
  }, [cities, search]);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <label className="form-label">City *</label>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="form-input text-left flex items-center justify-between"
      >
        <span className={value ? 'text-slate-800' : 'text-slate-400'}>
          {value || 'Select a city...'}
        </span>
        <ChevronDown size={18} className={`text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute z-40 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-xl max-h-64 overflow-hidden animate-slide-down">
          {/* Search */}
          <div className="p-2 border-b border-slate-100">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search cities..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-8 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-500"
                autoFocus
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          {/* City list */}
          <div className="overflow-y-auto max-h-48">
            {filtered.map(city => (
              <button
                key={city}
                type="button"
                onClick={() => { onChange(city); setOpen(false); setSearch(''); }}
                className={`w-full text-left px-4 py-2.5 text-sm hover:bg-teal-50 transition-colors
                  ${value === city ? 'bg-teal-50 text-teal-700 font-medium' : 'text-slate-700'}`}
              >
                {city}
              </button>
            ))}
            {/* "Other / Not Listed" option */}
            <button
              type="button"
              onClick={() => { onChange('Other'); setOpen(false); setSearch(''); }}
              className={`w-full text-left px-4 py-2.5 text-sm border-t border-slate-100 hover:bg-slate-50 transition-colors
                ${value === 'Other' ? 'bg-teal-50 text-teal-700 font-medium' : 'text-slate-500 italic'}`}
            >
              Other / Not Listed
            </button>
            {filtered.length === 0 && (
              <div className="px-4 py-6 text-sm text-slate-400 text-center">
                No cities match "{search}"
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// --- Main Predict Page ---
export default function Predict() {
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const resultRef = useRef(null);

  // Form state
  const [form, setForm] = useState({
    CITY: '',
    BHK_NO: 2,
    SQUARE_FT: '',
    POSTED_BY: 'Owner',
    BHK_OR_RK: 'BHK',
    UNDER_CONSTRUCTION: 0,
    RERA: 0,
    RESALE: 1,
  });

  // Validation
  const [errors, setErrors] = useState({});

  // Load cities on mount
  useEffect(() => {
    getCities().then(setCities).catch(() => {
      // Fallback city list if API fails
      setCities(['Mumbai', 'Bangalore', 'Chennai', 'Pune', 'Delhi', 'Kolkata']);
    });
  }, []);

  const validate = () => {
    const errs = {};
    if (!form.CITY) errs.CITY = 'Please select a city';
    if (!form.SQUARE_FT || parseFloat(form.SQUARE_FT) <= 0) errs.SQUARE_FT = 'Enter a valid area (> 0 sq ft)';
    if (!form.BHK_NO || parseInt(form.BHK_NO) < 1) errs.BHK_NO = 'Enter at least 1 BHK';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const payload = {
        ...form,
        BHK_NO: parseInt(form.BHK_NO),
        SQUARE_FT: parseFloat(form.SQUARE_FT),
      };
      const data = await predictPrice(payload);
      setResult(data);

      // Smooth scroll to result
      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    } catch (err) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setForm({
      CITY: '',
      BHK_NO: 2,
      SQUARE_FT: '',
      POSTED_BY: 'Owner',
      BHK_OR_RK: 'BHK',
      UNDER_CONSTRUCTION: 0,
      RERA: 0,
      RESALE: 1,
    });
    setErrors({});
    setResult(null);
    setError('');
  };

  const updateForm = (key, value) => {
    setForm(prev => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors(prev => ({ ...prev, [key]: undefined }));
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      {/* Header */}
      <div className="text-center mb-10">
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-navy-900 mb-3">
          Predict Property Price
        </h1>
        <p className="text-slate-500 max-w-lg mx-auto">
          Enter your property details below and get an AI-powered price estimate instantly.
        </p>
      </div>

      {/* Form Card */}
      <form onSubmit={handleSubmit} className="glass-card p-6 sm:p-8 mb-8">
        <div className="grid sm:grid-cols-2 gap-6">
          {/* City */}
          <div className="sm:col-span-2">
            <CitySelect
              value={form.CITY}
              onChange={(v) => updateForm('CITY', v)}
              cities={cities}
            />
            {errors.CITY && <p className="text-red-500 text-xs mt-1">{errors.CITY}</p>}
          </div>

          {/* BHK Number */}
          <div>
            <label className="form-label">Number of Bedrooms (BHK) *</label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => updateForm('BHK_NO', Math.max(1, (parseInt(form.BHK_NO) || 1) - 1))}
                className="w-10 h-10 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 flex items-center justify-center text-lg font-bold transition-colors"
              >
                -
              </button>
              <input
                type="number"
                min="1"
                max="10"
                value={form.BHK_NO}
                onChange={(e) => updateForm('BHK_NO', e.target.value)}
                className="form-input text-center w-20"
              />
              <button
                type="button"
                onClick={() => updateForm('BHK_NO', Math.min(10, (parseInt(form.BHK_NO) || 1) + 1))}
                className="w-10 h-10 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 flex items-center justify-center text-lg font-bold transition-colors"
              >
                +
              </button>
            </div>
            {errors.BHK_NO && <p className="text-red-500 text-xs mt-1">{errors.BHK_NO}</p>}
          </div>

          {/* Square Feet */}
          <div>
            <label className="form-label">Built-up Area (sq ft) *</label>
            <input
              type="number"
              min="1"
              step="any"
              placeholder="e.g. 1200"
              value={form.SQUARE_FT}
              onChange={(e) => updateForm('SQUARE_FT', e.target.value)}
              className="form-input"
            />
            {errors.SQUARE_FT && <p className="text-red-500 text-xs mt-1">{errors.SQUARE_FT}</p>}
          </div>

          {/* Posted By */}
          <div>
            <label className="form-label">Posted By</label>
            <select
              value={form.POSTED_BY}
              onChange={(e) => updateForm('POSTED_BY', e.target.value)}
              className="form-input"
            >
              <option value="Owner">Owner</option>
              <option value="Dealer">Dealer / Agent</option>
              <option value="Builder">Builder</option>
            </select>
          </div>

          {/* BHK or RK */}
          <div>
            <label className="form-label">Property Type</label>
            <div className="flex gap-2">
              {['BHK', 'RK'].map(type => (
                <button
                  key={type}
                  type="button"
                  onClick={() => updateForm('BHK_OR_RK', type)}
                  className={`flex-1 py-3 rounded-xl text-sm font-semibold border transition-all duration-200
                    ${form.BHK_OR_RK === type
                      ? 'bg-teal-600 text-white border-teal-600 shadow-md shadow-teal-600/20'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-teal-300'
                    }`}
                >
                  {type === 'BHK' ? 'BHK (Bedroom-Hall-Kitchen)' : 'RK (Room-Kitchen)'}
                </button>
              ))}
            </div>
          </div>

          {/* Divider */}
          <div className="sm:col-span-2 border-t border-slate-200 pt-4">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">Property Status</h3>
            <div className="grid sm:grid-cols-3 gap-6">
              <ToggleSwitch
                id="rera"
                checked={form.RERA === 1}
                onChange={(v) => updateForm('RERA', v ? 1 : 0)}
                label="RERA Approved"
                infoTooltip="RERA (Real Estate Regulatory Authority) is India's regulatory body for real estate. RERA-approved properties offer buyer protection, transparency, and regulatory compliance under the RERA Act, 2016."
              />
              <ToggleSwitch
                id="resale"
                checked={form.RESALE === 1}
                onChange={(v) => updateForm('RESALE', v ? 1 : 0)}
                label="Resale Property"
              />
              <ToggleSwitch
                id="under_construction"
                checked={form.UNDER_CONSTRUCTION === 1}
                onChange={(v) => updateForm('UNDER_CONSTRUCTION', v ? 1 : 0)}
                label="Under Construction"
              />
            </div>
          </div>
        </div>

        {/* Error message */}
        {error && (
          <div className="mt-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm animate-fade-in">
            {error}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center gap-3 mt-8">
          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full sm:w-auto gap-2 disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Predicting...
              </>
            ) : (
              <>
                <Calculator size={18} />
                Predict Price
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2.5 text-sm text-slate-500 hover:text-slate-700 transition-colors"
          >
            <RotateCcw size={16} />
            Reset
          </button>
        </div>
      </form>

      {/* Result Section */}
      <div ref={resultRef}>
        {result && <ResultSection data={result} />}
      </div>
    </div>
  );
}
