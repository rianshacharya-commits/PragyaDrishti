import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-12 py-6 border-t border-teal-200/80 text-center text-xs text-slate-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
        <p className="text-slate-700 text-left">
          PragyaDrishti Facility Intelligence &amp; Decision Support System
        </p>
        <span className="text-slate-500 font-mono text-[11px]">
          Enterprise Facility Management
        </span>
      </div>
    </footer>
  );
};
