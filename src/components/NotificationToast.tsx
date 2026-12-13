import React from 'react';
import { CheckCircle, Info, Sparkles, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const NotificationToast: React.FC = () => {
  const { toastMessage, showToast } = useAuth();

  if (!toastMessage) return null;

  return (
    <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 animate-fade-in pointer-events-auto">
      <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-[#0D1D34]/95 border border-[#183957] shadow-[0_12px_40px_rgba(7,20,38,0.8),0_0_20px_rgba(34,211,238,0.15)] text-[#F8FAFC] backdrop-blur-2xl text-xs font-medium">
        <div className="w-5 h-5 rounded-lg bg-[#10233D] border border-[#22D3EE]/40 flex items-center justify-center text-[#22D3EE] shrink-0">
          <Sparkles className="w-3 h-3" />
        </div>
        <span className="text-[#F8FAFC] font-medium">{toastMessage}</span>
        <button
          type="button"
          onClick={() => showToast('')}
          className="ml-1 text-[#94A3B8] hover:text-[#F8FAFC] transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
