import { TreePine, Database, BarChart3, ShieldCheck, AlertTriangle } from 'lucide-react';

export default function About() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-navy-900 mb-3">
          About GharValue
        </h1>
        <p className="text-slate-500 max-w-lg mx-auto">
          Understanding how our AI-powered property valuation works
        </p>
      </div>

      <div className="space-y-8">
        {/* How it works */}
        <section className="glass-card p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
              <TreePine size={22} />
            </div>
            <h2 className="font-display font-bold text-xl text-navy-900">How It Works</h2>
          </div>
          <div className="prose prose-slate max-w-none text-slate-600 space-y-3">
            <p>
              GharValue uses a <strong>Random Forest Regressor</strong> — an ensemble machine learning algorithm
              that combines <strong>150 individual decision trees</strong> to make predictions. Each tree learns
              different patterns from the data, and the final prediction is the average of all trees' outputs.
            </p>
            <p>
              Think of it as asking 150 real-estate experts for their opinion and averaging their answers.
              The more they agree, the more confident we are in the estimate.
            </p>
            <p>
              The model analyzes <strong>91 features</strong> including property size, location, number of bedrooms,
              construction status, RERA approval, and more to arrive at a price estimate.
            </p>
          </div>
        </section>

        {/* The Data */}
        <section className="glass-card p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
              <Database size={22} />
            </div>
            <h2 className="font-display font-bold text-xl text-navy-900">Training Data</h2>
          </div>
          <div className="text-slate-600 space-y-3">
            <p>
              The model was trained on a cleaned dataset of real Indian residential property listings,
              originally sourced from the <strong>Kaggle "House Price Prediction Challenge"</strong>.
            </p>
            <p>
              The dataset covers properties across <strong>78 Indian cities</strong> — from major metros like
              Mumbai, Bangalore, and Delhi-NCR to tier-2 cities like Lucknow, Coimbatore, and Bhubaneswar.
            </p>
          </div>
        </section>

        {/* What matters */}
        <section className="glass-card p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
              <BarChart3 size={22} />
            </div>
            <h2 className="font-display font-bold text-xl text-navy-900">Key Factors</h2>
          </div>
          <div className="text-slate-600 space-y-3">
            <p>
              Our analysis shows that <strong>built-up area (square footage)</strong> is overwhelmingly the
              strongest predictor of property price, accounting for over <strong>95%</strong> of the model's
              decision-making weight.
            </p>
            <p>Other factors like location, number of bedrooms, RERA status, and whether the property is
              under construction or a resale also play a role, though to a lesser degree.</p>
          </div>

          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Size & Layout', value: '~96%', color: 'bg-teal-100 text-teal-700' },
              { label: 'Location', value: '~3%', color: 'bg-teal-50 text-teal-600' },
              { label: 'Construction', value: '<1%', color: 'bg-slate-100 text-slate-600' },
              { label: 'Listing Type', value: '<1%', color: 'bg-slate-100 text-slate-600' },
            ].map(({ label, value, color }) => (
              <div key={label} className={`rounded-xl p-3 text-center ${color}`}>
                <div className="font-display font-bold text-lg">{value}</div>
                <div className="text-xs mt-0.5">{label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Confidence score */}
        <section className="glass-card p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
              <ShieldCheck size={22} />
            </div>
            <h2 className="font-display font-bold text-xl text-navy-900">Confidence Score</h2>
          </div>
          <div className="text-slate-600 space-y-3">
            <p>
              The confidence score measures how much the 150 decision trees <strong>agree</strong> with each other.
              A high score (80%+) means the trees are closely aligned, suggesting a more reliable estimate.
              A lower score indicates more uncertainty — the property may have unusual characteristics not
              well-represented in the training data.
            </p>
            <p>
              The price range shows the 10th and 90th percentile predictions from individual trees,
              giving you a realistic band of possible values.
            </p>
          </div>
        </section>

        {/* Disclaimer */}
        <section className="rounded-2xl bg-amber-50 border border-amber-200 p-6 sm:p-8">
          <div className="flex items-start gap-3">
            <AlertTriangle size={24} className="text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display font-bold text-xl text-amber-800 mb-3">Important Disclaimer</h2>
              <div className="text-amber-700 space-y-2 text-sm">
                <p>
                  GharValue provides <strong>estimates only</strong> — not financial advice. Actual property values
                  depend on many factors not captured by any model, including:
                </p>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li>Exact location within a city (micro-market variations)</li>
                  <li>Floor number, facing, and view</li>
                  <li>Age and condition of the building</li>
                  <li>Amenities and builder reputation</li>
                  <li>Current market conditions and demand-supply dynamics</li>
                </ul>
                <p className="mt-3">
                  Always consult a qualified real-estate professional before making financial decisions based on property valuations.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
