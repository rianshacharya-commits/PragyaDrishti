import React, { useState } from 'react';
import { Info, X, ShieldAlert } from 'lucide-react';

export const SyntheticDisclaimerBanner: React.FC = () => {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <aside aria-label="Synthetic Data Notice" className="bg-amber-950/40 border-b border-amber-500/30 px-4 py-2 text-xs text-amber-200/90 flex items-center justify-between gap-3 backdrop-blur-md sticky top-0 z-40">
      <div className="flex items-center gap-2 max-w-6xl mx-auto w-full">
        <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
        <p className="leading-snug">
          <strong className="font-semibold text-amber-300">Synthetic Decision-Support Data:</strong> All metrics, sensor readings, and predictive models displayed are simulated for facility administration and operational training. These do not represent official regulatory environmental or medical health measurements.
        </p>
      </div>
      <button
        onClick={() => setDismissed(true)}
        className="text-amber-400/80 hover:text-amber-200 transition-colors p-1 rounded hover:bg-amber-900/40"
        title="Dismiss notice"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </aside>
  );
};
