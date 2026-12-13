import React from 'react';
import { X, Calendar, Building2, Tag, FileText, IndianRupee, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { TallyTransaction } from '../types/tallyTypes';

interface TallyTransactionModalProps {
  transaction: TallyTransaction | null;
  onClose: () => void;
}

export const TallyTransactionModal: React.FC<TallyTransactionModalProps> = ({
  transaction,
  onClose,
}) => {
  if (!transaction) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
      <div className="bg-[#070F22] border border-blue-500/40 rounded-2xl max-w-lg w-full p-6 text-white shadow-2xl relative overflow-hidden">
        {/* Top Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-500/40 flex items-center justify-center text-blue-400">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase text-blue-400 font-bold tracking-wider">
                Voucher Telemetry Detail
              </span>
              <h3 className="text-base font-extrabold text-white">{transaction.voucherNumber}</h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="space-y-4 py-4 text-xs">
          {/* Key Amount Highlight */}
          <div className="bg-gradient-to-r from-blue-950/60 to-slate-900 border border-blue-500/30 rounded-xl p-4 flex items-center justify-between">
            <div>
              <span className="text-[11px] text-slate-400 block font-medium">Transaction Amount</span>
              <div className="text-2xl font-black text-white font-mono mt-0.5">
                ₹{transaction.amountINR.toLocaleString('en-IN')}
              </div>
            </div>
            <div className="text-right">
              <span
                className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider font-mono border ${
                  transaction.type === 'INCOME'
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : transaction.type === 'EXPENSE'
                    ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                    : 'bg-blue-500/20 text-blue-300 border-blue-500/40'
                }`}
              >
                {transaction.voucherType} • {transaction.type}
              </span>
              <span className="block text-[11px] text-slate-400 mt-1 font-mono">
                Status: <strong className="text-emerald-400">{transaction.status}</strong>
              </span>
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
              <span className="text-slate-400 text-[10px] uppercase font-bold block mb-1">Date</span>
              <div className="flex items-center gap-1.5 text-white font-mono font-bold">
                <Calendar className="w-3.5 h-3.5 text-blue-400" />
                <span>{transaction.date}</span>
              </div>
            </div>
            <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
              <span className="text-slate-400 text-[10px] uppercase font-bold block mb-1">Campus / Cost Centre</span>
              <div className="flex items-center gap-1.5 text-white font-bold">
                <Building2 className="w-3.5 h-3.5 text-purple-400" />
                <span>{transaction.campusName}</span>
              </div>
            </div>
            <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
              <span className="text-slate-400 text-[10px] uppercase font-bold block mb-1">Account Ledger</span>
              <div className="text-white font-medium truncate">{transaction.account}</div>
            </div>
            <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
              <span className="text-slate-400 text-[10px] uppercase font-bold block mb-1">Category</span>
              <div className="flex items-center gap-1.5 text-cyan-300 font-bold">
                <Tag className="w-3.5 h-3.5" />
                <span>{transaction.category}</span>
              </div>
            </div>
          </div>

          {/* Particulars */}
          <div className="bg-slate-900/80 p-3.5 rounded-xl border border-slate-800">
            <span className="text-slate-400 text-[10px] uppercase font-bold block mb-1.5">
              Particulars / Line Description
            </span>
            <p className="text-slate-200 leading-relaxed font-sans">{transaction.particulars}</p>
          </div>

          {/* Accounting Ledger Breakup */}
          <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800/80 font-mono text-[11px] flex items-center justify-between">
            <div>
              <span className="text-slate-500">Reference: </span>
              <span className="text-slate-300">{transaction.reference}</span>
            </div>
            <div className="flex items-center gap-4">
              <div>
                <span className="text-slate-500">Debit: </span>
                <span className="text-rose-400 font-bold">₹{transaction.debitINR.toLocaleString('en-IN')}</span>
              </div>
              <div>
                <span className="text-slate-500">Credit: </span>
                <span className="text-emerald-400 font-bold">₹{transaction.creditINR.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
          <span className="text-[11px] text-slate-400 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Tally ERP 9 / Prime Synchronized Voucher</span>
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-white transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
