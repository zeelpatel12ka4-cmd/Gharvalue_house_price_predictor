import { Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-navy-950 text-slate-400 border-t border-navy-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center">
              <span className="text-white font-display font-bold text-sm">G</span>
            </div>
            <span className="font-display font-semibold text-white">
              Ghar<span className="text-teal-400">Value</span>
            </span>
          </div>

          <p className="text-sm flex items-center gap-1.5">
            Built with <Heart size={14} className="text-red-400 fill-red-400" /> using AI &amp; Random Forest ML
          </p>

          <p className="text-xs text-slate-500">
            Estimates only &mdash; not financial advice
          </p>
        </div>
      </div>
    </footer>
  );
}
