import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Brain, Zap, ShieldCheck, Building2, TrendingUp } from 'lucide-react';

const features = [
  {
    icon: Brain,
    title: 'AI-Powered Estimates',
    description: 'Random Forest model trained on thousands of real Indian property listings for accurate predictions.',
  },
  {
    icon: MapPin,
    title: '78+ Indian Cities',
    description: 'Coverage across major metros, tier-2 cities, and emerging markets from Mumbai to Mysore.',
  },
  {
    icon: Zap,
    title: 'Instant Results',
    description: 'Get a price estimate with confidence scores and feature breakdown in under a second.',
  },
  {
    icon: ShieldCheck,
    title: 'RERA-Aware',
    description: 'Factors in RERA registration status, construction stage, and listing type for nuanced estimates.',
  },
];

const stats = [
  { value: '78+', label: 'Cities Covered' },
  { value: '150', label: 'Decision Trees' },
  { value: '91', label: 'Features Analyzed' },
  { value: '<1s', label: 'Prediction Time' },
];

export default function Landing() {
  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-hero text-white relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-teal-600/10 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-teal-500/5 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-36">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/10 text-sm text-teal-200 mb-6 animate-fade-in">
              <Building2 size={14} />
              <span>AI-Powered Indian Property Valuation</span>
            </div>

            <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl leading-tight mb-6 animate-slide-up">
              Know Your Property's{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-300 to-teal-100">
                True Worth
              </span>
            </h1>

            <p className="text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto mb-10 animate-slide-up" style={{ animationDelay: '0.1s' }}>
              Get instant, AI-driven price estimates for residential properties across 78+ Indian cities.
              Powered by a Random Forest model trained on real listing data.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up" style={{ animationDelay: '0.2s' }}>
              <Link to="/predict" className="btn-primary text-lg px-8 py-4 gap-2">
                Get Started
                <ArrowRight size={20} />
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 px-6 py-3 text-slate-300 hover:text-white font-medium transition-colors"
              >
                How it works
                <TrendingUp size={18} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
            {stats.map(({ value, label }) => (
              <div key={label} className="text-center">
                <div className="font-display font-bold text-2xl sm:text-3xl text-teal-600">
                  {value}
                </div>
                <div className="text-sm text-slate-500 mt-1">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="section-padding">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-navy-900 mb-4">
              Why GharValue?
            </h2>
            <p className="text-slate-500 max-w-xl mx-auto">
              We combine machine learning with comprehensive Indian real-estate data to give you the most informed estimate possible.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="group p-6 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-lg hover:border-teal-200 hover:-translate-y-1 transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center mb-4 group-hover:bg-teal-100 transition-colors">
                  <Icon size={24} />
                </div>
                <h3 className="font-semibold text-lg text-navy-900 mb-2">{title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-navy-950 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <h2 className="font-display font-bold text-2xl sm:text-3xl mb-4">
            Ready to find your property's value?
          </h2>
          <p className="text-slate-400 mb-8 max-w-lg mx-auto">
            Enter your property details and get an instant AI-powered estimate with confidence scores.
          </p>
          <Link to="/predict" className="btn-primary text-lg px-8 py-4 gap-2">
            Start Predicting
            <ArrowRight size={20} />
          </Link>
        </div>
      </section>
    </div>
  );
}
