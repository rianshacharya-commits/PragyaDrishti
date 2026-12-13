import React from 'react';
import { X, ShieldCheck, LogOut, Mail, Building, Clock, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { CAMPUS_OPTIONS } from '../data/sensorSimulation';

export const UserProfileModal: React.FC = () => {
  const { currentUser, isProfileModalOpen, setIsProfileModalOpen, logout } = useAuth();

  if (!isProfileModalOpen || !currentUser) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in"
      onClick={() => setIsProfileModalOpen(false)}
    >
      <div
        id="user-profile-dialog"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-3xl bg-white border border-teal-200/90 shadow-[0_24px_70px_rgba(20,184,166,0.18)] p-6 sm:p-7 text-slate-900 relative overflow-hidden"
      >
        {/* Top Cyan Accent Strip */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-teal-400 via-cyan-400 to-emerald-400" />

        {/* Modal Close Button */}
        <button
          type="button"
          onClick={() => setIsProfileModalOpen(false)}
          className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
          title="Close profile dialog"
        >
          <X className="w-5 h-5" />
        </button>

        {/* User Profile Card Header */}
        <div className="flex items-center gap-4 pb-5 border-b border-teal-100">
          <div className="relative">
            <img
              src={
                currentUser.picture ||
                `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
                  currentUser.name
                )}`
              }
              alt={currentUser.name}
              className="w-16 h-16 rounded-2xl object-cover ring-2 ring-teal-400/50 shadow-md"
            />
            <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 ring-2 ring-white" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-slate-900 truncate">{currentUser.name}</h2>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-300">
                <CheckCircle2 className="w-2.5 h-2.5" />
                <span>Verified Account</span>
              </span>
            </div>
            <div className="text-xs text-slate-500 font-mono flex items-center gap-1.5 mt-0.5">
              <Mail className="w-3 h-3 text-teal-600" />
              <span className="truncate">{currentUser.email}</span>
            </div>
            <div className="text-xs text-teal-700 font-semibold mt-1">
              {currentUser.role}
            </div>
          </div>
        </div>

        {/* Operational Permissions & Session Info */}
        <div className="py-5 space-y-4">
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-2xl bg-teal-50/50 border border-teal-100">
              <div className="text-slate-600 text-[11px] flex items-center gap-1.5 font-medium">
                <Clock className="w-3.5 h-3.5 text-teal-600" />
                <span>Session Active Since</span>
              </div>
              <div className="font-mono font-bold text-slate-900 mt-1">
                {currentUser.loginTime}
              </div>
              <div className="text-[10px] text-emerald-700 mt-0.5 font-medium">Continuous Auth Stream</div>
            </div>

            <div className="p-3 rounded-2xl bg-teal-50/50 border border-teal-100">
              <div className="text-slate-600 text-[11px] flex items-center gap-1.5 font-medium">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Security Clearance</span>
              </div>
              <div className="font-mono font-bold text-slate-900 mt-1">
                Tier-1 Administrator
              </div>
              <div className="text-[10px] text-teal-700 mt-0.5 font-medium">Full Estate Control</div>
            </div>
          </div>

          {/* Connected Campuses */}
          <div>
            <div className="text-[11px] font-bold text-teal-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Building className="w-3.5 h-3.5 text-teal-600" />
              <span>Authorized Facility Campuses</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {CAMPUS_OPTIONS.map((c) => (
                <div
                  key={c.id}
                  className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between"
                >
                  <div>
                    <div className="font-bold text-xs text-slate-900">{c.name}</div>
                    <div className="text-[10px] text-slate-500 font-mono">{c.shortCode}</div>
                  </div>
                  <span className={`text-[10px] font-semibold ${c.statusColor}`}>
                    ● {c.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Modal Action Buttons */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setIsProfileModalOpen(false)}
            className="flex-1 py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-bold text-slate-700 transition-colors cursor-pointer"
          >
            Close
          </button>
          <button
            id="modal-signout-btn"
            type="button"
            onClick={logout}
            className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white text-xs font-bold shadow-md shadow-rose-600/30 flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );
};
