import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Menu,
  Building2,
  Calendar as CalendarIcon,
  Bell,
  ChevronDown,
  RotateCcw,
  Sparkles,
  Check,
  Info,
  X,
  Zap,
  Droplets,
  Sun,
  Activity,
  Leaf,
  Clock,
  LogOut,
  User,
  ExternalLink,
  AlertTriangle,
  ShieldAlert,
  Bot,
} from 'lucide-react';
import { useSensorData } from '../context/SensorDataContext';
import { useAuth } from '../context/AuthContext';
import {
  CAMPUS_OPTIONS,
  getKolkataDateString,
} from '../data/sensorSimulation';
import { ActivePage } from './HeaderNav';
import { CampusId } from '../types';
import { FloatingHeaderParticles } from './FloatingHeaderParticles';

interface TopBarProps {
  onOpenMobileSidebar: () => void;
  onNavigate: (page: ActivePage) => void;
  activePage?: ActivePage;
}

export const TopBar: React.FC<TopBarProps> = ({
  onOpenMobileSidebar,
  onNavigate,
  activePage = 'overview',
}) => {
  const {
    selectedDate,
    setSelectedDate,
    selectedCampus,
    selectedCampusId,
    selectedCampusProfile,
    setSelectedCampus,
    telemetryStatus,
    lastUpdatedTime,
    currentLocalTime,
    currentLocalDate,
    currentLocalLongDate,
    dayData,
    resetDemo,
  } = useSensorData();

  const {
    currentUser,
    setIsProfileModalOpen,
    logout,
    showToast,
  } = useAuth();

  // Dropdown / Popover visibility states
  const [telemetryPopoverOpen, setTelemetryPopoverOpen] = useState<boolean>(false);
  const [campusDropdownOpen, setCampusDropdownOpen] = useState<boolean>(false);
  const [authDropdownOpen, setAuthDropdownOpen] = useState<boolean>(false);
  const [notificationsOpen, setNotificationsOpen] = useState<boolean>(false);

  // Click outside detection
  const telemetryRef = useRef<HTMLDivElement>(null);
  const campusRef = useRef<HTMLDivElement>(null);
  const authRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (telemetryRef.current && !telemetryRef.current.contains(target)) {
        setTelemetryPopoverOpen(false);
      }
      if (campusRef.current && !campusRef.current.contains(target)) {
        setCampusDropdownOpen(false);
      }
      if (authRef.current && !authRef.current.contains(target)) {
        setAuthDropdownOpen(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(target)) {
        setNotificationsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handle Campus selection
  const handleSelectCampus = (campusId: CampusId, campusName: string) => {
    setSelectedCampus(campusId);
    setCampusDropdownOpen(false);
    showToast(`Switched to ${campusName}`);
  };

  // Handle Logout
  const handleLogoutClick = () => {
    setAuthDropdownOpen(false);
    logout();
  };

  const activeRisks = dayData.summary.activeRisksCount;

  // Ascending order of campuses: East -> West -> North -> South
  const ASCENDING_CAMPUSES = useMemo(() => {
    const order = ['east', 'west', 'north', 'south'];
    return [...CAMPUS_OPTIONS].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  }, []);

  return (
    <header
      id="main-app-header"
      className="sticky top-0 z-40 relative backdrop-blur-2xl bg-gradient-to-r from-[#240638] via-[#3B0764] to-[#240638] shadow-[0_16px_40px_rgba(36,6,56,0.55)] rounded-b-[20px] sm:rounded-b-[24px] border-b-2 border-[#D4AF37] transition-all overflow-visible"
    >
      {/* Top Golden Metallic Edge Line */}
      <div className="absolute top-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-amber-600/30 via-[#F59E0B] via-[#FDE047] via-[#D4AF37] to-amber-600/30 z-20 pointer-events-none shadow-[0_0_12px_#F59E0B]" />

      {/* Royal Golden Striped Lines Pattern Overlay */}
      <div
        className="absolute inset-0 pointer-events-none rounded-b-[20px] sm:rounded-b-[24px] z-10 opacity-35"
        style={{
          backgroundImage: `repeating-linear-gradient(
            -45deg,
            rgba(250, 204, 21, 0.45) 0px,
            rgba(250, 204, 21, 0.45) 1.5px,
            transparent 1.5px,
            transparent 14px
          )`,
        }}
      />

      {/* Floating Particle Animation Layer in the Upper Top Bar */}
      <FloatingHeaderParticles />

      {/* Main Header Content Bar */}
      <div className="relative z-20 w-full px-3 sm:px-6 lg:px-8 py-2.5">
        <div className="flex items-center justify-between gap-2 sm:gap-4 flex-wrap sm:flex-nowrap">

          {/* LEFT: Mobile Sidebar Hamburger Toggle (Mobile Only) */}
          <div className="flex items-center lg:hidden shrink-0">
            {/* Mobile Hamburger Button */}
            <button
              id="mobile-sidebar-toggle-btn"
              onClick={onOpenMobileSidebar}
              className="p-2 rounded-xl text-slate-800 hover:text-slate-950 bg-gradient-to-b from-[#FFFFFF] via-[#FAF9F6] to-[#F1F5F9] hover:from-[#FFFFFF] hover:to-[#FAF9F6] border-2 border-[#D4AF37] shadow-md backdrop-blur-xl cursor-pointer transition-all duration-200"
              aria-label="Open Navigation Sidebar"
            >
              <Menu className="w-4 h-4 text-[#3B0764]" />
            </button>
          </div>

          {/* CENTER / RIGHT CONTROLS: Telemetry, Campus, Notification, and User Authentication Tabs */}
          <div className="flex items-center gap-2 sm:gap-3.5 ml-auto flex-wrap sm:flex-nowrap">

            {/* ======================================================== */}
            {/* 1. LIVE TELEMETRY CONTROL (PEARL WHITE GLASS ANIMATED)    */}
            {/* ======================================================== */}
             <div className="relative" ref={telemetryRef}>
              <button
                id="live-telemetry-btn"
                type="button"
                onClick={() => {
                  setTelemetryPopoverOpen(!telemetryPopoverOpen);
                  setCampusDropdownOpen(false);
                  setAuthDropdownOpen(false);
                  setNotificationsOpen(false);
                }}
                className="relative flex items-center gap-2 sm:gap-2.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-2xl bg-gradient-to-b from-[#FFFFFF] via-[#FAF9F6] to-[#F1F5F9] hover:from-[#FFFFFF] hover:to-[#FAF9F6] border-2 border-[#D4AF37] hover:border-[#F59E0B] text-slate-900 shadow-[0_4px_16px_rgba(212,175,55,0.25)] backdrop-blur-xl transition-all duration-200 cursor-pointer group text-left"
                title="Click to view Live Telemetry details"
              >
                {/* Clock / Pulse Icon */}
                <div className="relative z-10 w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-amber-500/15 border border-[#D4AF37]/60 flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform text-amber-700">
                  <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#3B0764]" />
                </div>

                <div className="text-left relative z-10">
                  {/* Status Indicator & Header */}
                  <div className="flex items-center gap-1.5">
                    <span className="text-[9px] sm:text-[10px] uppercase font-black tracking-wider text-[#3B0764]">
                      LIVE TELEMETRY
                    </span>
                    <div className="flex items-center gap-1 text-[9px] font-mono font-semibold">
                      {telemetryStatus === 'ACTIVE' ? (
                        <span className="flex items-center gap-1 text-emerald-700 font-bold bg-emerald-100/90 px-1.5 py-0.2 rounded border border-emerald-300">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          <span>● ACTIVE</span>
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-amber-800 font-bold bg-amber-100/90 px-1.5 py-0.2 rounded border border-amber-300">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                          <span>● PAUSED</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Live Date & Local Time */}
                  <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-mono font-black text-slate-900 leading-tight mt-0.5">
                    <span>{currentLocalDate}</span>
                    <span className="text-amber-500 font-bold">•</span>
                    <span className="text-slate-950">{currentLocalTime}</span>
                  </div>
                </div>

                <ChevronDown className="relative z-10 w-3.5 h-3.5 text-[#3B0764] ml-0.5 shrink-0 group-hover:translate-y-0.5 transition-transform" />
              </button>

              {/* LIVE TELEMETRY DROPDOWN / POPOVER (PEARL WHITE) */}
              {telemetryPopoverOpen && (
                <div
                  id="live-telemetry-popover"
                  onClick={(e) => e.stopPropagation()}
                  className="absolute right-0 sm:left-0 mt-2 w-[320px] sm:w-[380px] max-h-[85vh] overflow-y-auto rounded-3xl bg-[#FDFBF7]/98 backdrop-blur-3xl border-2 border-[#D4AF37] shadow-[0_24px_60px_rgba(212,175,55,0.3)] p-4 sm:p-5 z-50 animate-fade-in text-slate-800 custom-scrollbar"
                >
                  {/* Popover Header */}
                  <div className="flex items-center justify-between pb-3 border-b border-amber-200">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-xl bg-purple-100 border border-amber-400/60 flex items-center justify-center text-purple-900">
                        <Activity className="w-4 h-4 text-[#4A0E4E]" />
                      </div>
                      <div>
                        <div className="font-extrabold text-sm text-[#3B0764] tracking-wide">
                          LIVE TELEMETRY
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono">
                          Facility Decision Engine Stream
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setTelemetryPopoverOpen(false)}
                      className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Telemetry Key Metrics */}
                  <div className="mt-3.5 space-y-2.5 text-xs font-mono">
                    <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-slate-500 font-medium">Date:</span>
                      <span className="font-bold text-slate-900 text-right">{currentLocalLongDate}</span>
                    </div>

                    <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-slate-500 font-medium">Time:</span>
                      <span className="font-bold text-teal-600 text-right">{currentLocalTime}</span>
                    </div>

                    <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-slate-500 font-medium">Status:</span>
                      <span className={`font-bold flex items-center gap-1.5 ${
                        telemetryStatus === 'ACTIVE' ? 'text-emerald-600' : 'text-amber-600'
                      }`}>
                        <span className={`w-2 h-2 rounded-full ${
                          telemetryStatus === 'ACTIVE' ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                        }`} />
                        <span>{telemetryStatus === 'ACTIVE' ? '● Active' : '● Paused'}</span>
                      </span>
                    </div>

                    <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-slate-500 font-medium">Last Updated:</span>
                      <span className="font-bold text-slate-900 text-right">{lastUpdatedTime}</span>
                    </div>

                    {/* Campus-Specific Warning Notification */}
                    <div className={`p-3 rounded-2xl border-2 text-xs transition-all shadow-xs ${
                      selectedCampusId === 'west'
                        ? 'bg-rose-50 border-rose-400 text-rose-950'
                        : selectedCampusId === 'south'
                        ? 'bg-amber-50 border-amber-400 text-amber-950'
                        : 'bg-emerald-50 border-emerald-400 text-emerald-950'
                    }`}>
                      <div className="flex items-center justify-between gap-1.5 pb-1.5 mb-1.5 border-b border-black/10">
                        <div className="flex items-center gap-1.5 font-black uppercase text-[11px] tracking-wide">
                          {selectedCampusId === 'west' || selectedCampusId === 'south' ? (
                            <AlertTriangle className="w-4 h-4 text-rose-600 animate-pulse shrink-0" />
                          ) : (
                            <ShieldAlert className="w-4 h-4 text-emerald-600 shrink-0" />
                          )}
                          <span>{selectedCampus} Warning Message</span>
                        </div>
                        <span className={`text-[9.5px] font-mono font-black px-2 py-0.5 rounded-full border ${
                          selectedCampusId === 'west'
                            ? 'bg-rose-100 text-rose-800 border-rose-300'
                            : selectedCampusId === 'south'
                            ? 'bg-amber-100 text-amber-800 border-amber-300'
                            : 'bg-emerald-100 text-emerald-800 border-emerald-300'
                        }`}>
                          {selectedCampusId === 'west'
                            ? '● ACTIVE WARNING'
                            : selectedCampusId === 'south'
                            ? '● ATTENTION REQUIRED'
                            : '● NO WARNINGS'}
                        </span>
                      </div>
                      <p className="text-xs font-semibold leading-relaxed text-slate-900">
                        {selectedCampusId === 'west'
                          ? 'WARNING: Heavy load surge on Substation #2 (468 kW peak). Elevated PM2.5 detected near Sports Complex perimeter.'
                          : selectedCampusId === 'south'
                          ? 'WARNING: Continuous water flow spike detected in Hostel B riser (68.4 kL). Secondary sump pump pressure alert.'
                          : selectedCampusId === 'east'
                          ? 'STATUS: No active warnings. High solar PV generation active (310 kW) operating at optimal grid efficiency.'
                          : 'STATUS: No active warnings. All 14 academic blocks operating within nominal thresholds. Baseline power load and airflow stable.'}
                      </p>
                    </div>
                  </div>

                  {/* Operational Telemetry Summary of Current Campus */}
                  <div className="mt-3 p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
                    <div className="flex items-center justify-between text-[11px] text-teal-800 font-bold mb-1">
                      <span>{selectedCampus} Stream</span>
                      <span className="font-mono text-emerald-700 font-bold">{dayData.summary.sustainabilityScore}/100 Score</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[10.5px] font-mono text-slate-600 mt-2">
                      <div>Power: <span className="text-slate-950 font-bold">{dayData.summary.energyPeakKW.toFixed(0)} kW</span></div>
                      <div>Water: <span className="text-slate-950 font-bold">{dayData.summary.waterTodayKL.toFixed(1)} kL</span></div>
                      <div>Solar: <span className="text-slate-950 font-bold">{dayData.summary.solarGeneratedKWh} kWh</span></div>
                      <div>Status: <span className="text-emerald-700 font-bold">{dayData.summary.facilityHealthStatus}</span></div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* ======================================================== */}
            {/* 2. CAMPUS SELECTOR (PEARL WHITE WITH GOLDEN STRIP)        */}
            {/* ======================================================== */}
             <div className="relative" ref={campusRef}>
              <button
                id="campus-selector-btn"
                type="button"
                onClick={() => {
                  setCampusDropdownOpen(!campusDropdownOpen);
                  setTelemetryPopoverOpen(false);
                  setAuthDropdownOpen(false);
                  setNotificationsOpen(false);
                }}
                className="relative flex items-center gap-2 sm:gap-2.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-2xl bg-gradient-to-b from-[#FFFFFF] via-[#FAF9F6] to-[#F1F5F9] hover:from-[#FFFFFF] hover:to-[#FAF9F6] border-2 border-[#D4AF37] hover:border-[#F59E0B] text-slate-900 shadow-[0_4px_16px_rgba(212,175,55,0.25)] backdrop-blur-xl transition-all duration-200 cursor-pointer group text-left"
                title="Click to switch active facility campus"
              >
                {/* Building Icon */}
                <div className="relative z-10 w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-amber-500/15 border border-[#D4AF37]/60 flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform text-amber-700">
                  <Building2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#3B0764]" />
                </div>

                <div className="text-left relative z-10">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[9px] sm:text-[10px] uppercase font-black tracking-wider text-[#3B0764]">
                      CAMPUS
                    </span>
                    {selectedCampusId === 'south' ? (
                      <span className="text-[8px] font-black uppercase tracking-wider text-rose-700 bg-rose-100 border border-rose-300 px-1.5 py-0.5 rounded-full flex items-center gap-0.5 animate-pulse">
                        <AlertTriangle className="w-2.5 h-2.5 text-rose-600" />
                        (Warning action required)
                      </span>
                    ) : (
                      <span className="text-[8px] font-black uppercase tracking-wider text-emerald-700 bg-emerald-100 border border-emerald-300 px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
                        <Check className="w-2 h-2 text-emerald-600" />
                        Healthy
                      </span>
                    )}
                  </div>
                  <div className="font-black text-xs sm:text-sm text-slate-900 truncate max-w-[110px] sm:max-w-[140px] leading-tight mt-0.5">
                    {selectedCampus}
                  </div>
                </div>

                <ChevronDown className="relative z-10 w-3.5 h-3.5 text-[#3B0764] ml-0.5 shrink-0 group-hover:translate-y-0.5 transition-transform" />
              </button>

              {/* CAMPUS SELECTION DROPDOWN (PEARL WHITE) */}
              {campusDropdownOpen && (
                <div
                  id="campus-dropdown-panel"
                  onClick={(e) => e.stopPropagation()}
                  className="absolute right-0 sm:left-0 mt-2 w-[320px] sm:w-[370px] rounded-3xl bg-[#FDFBF7]/98 backdrop-blur-3xl border-2 border-[#D4AF37] shadow-[0_24px_60px_rgba(212,175,55,0.3)] p-4 sm:p-5 z-50 animate-fade-in text-slate-800"
                >
                  {/* Current Active Campus Indicator */}
                  <div className="pb-3 border-b border-amber-200">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold">
                      CURRENT CAMPUS:
                    </div>
                    <div className="text-base font-black text-slate-950 flex items-center justify-between mt-0.5">
                      <span>{selectedCampus}</span>
                      {selectedCampusId === 'south' ? (
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-rose-950/80 text-rose-300 border border-rose-500/60 flex items-center gap-1 animate-pulse">
                          <AlertTriangle className="w-3 h-3 text-rose-400" />
                          Warning · Action Required
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-950/70 text-emerald-400 border border-emerald-500/40 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                          Healthy Campus
                        </span>
                      )}
                    </div>
                  </div>

                  {/* 4 Campuses in Ascending Order: East -> West -> North -> South */}
                  <div className="mt-3 space-y-2">
                    {ASCENDING_CAMPUSES.map((c) => {
                      const isSelected = selectedCampusId === c.id;
                      const isSouth = c.id === 'south';
                      return (
                        <button
                          key={c.id}
                          id={`campus-select-${c.id}-btn`}
                          type="button"
                          onClick={() => handleSelectCampus(c.id, c.name)}
                          className={`w-full text-left p-3 rounded-2xl text-xs flex items-center justify-between transition-all cursor-pointer ${
                            isSelected
                              ? 'text-purple-950 bg-amber-50 border-2 border-amber-500 font-bold shadow-xs'
                              : 'text-slate-700 bg-slate-50 hover:bg-slate-100 hover:text-slate-950 border border-slate-200 hover:border-amber-300'
                          }`}
                        >
                          <div>
                            <div className="font-extrabold text-slate-950 text-xs sm:text-sm flex items-center gap-2">
                              <span>{c.name}</span>
                              {isSouth ? (
                                <span className="text-[10px] font-extrabold text-rose-700 bg-rose-100 border border-rose-300 px-2 py-0.5 rounded-full flex items-center gap-1">
                                  <AlertTriangle className="w-2.5 h-2.5 text-rose-600 animate-pulse" />
                                  (Warning action required)
                                </span>
                              ) : (
                                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded-full flex items-center gap-1">
                                  <Check className="w-2.5 h-2.5 text-emerald-600" />
                                  (Healthy Campus)
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-slate-500 font-mono mt-0.5 font-medium">
                              {c.activeBuildings} Blocks • {c.occupancyCount.toLocaleString()} Occupants • {c.factor}x baseline
                            </div>
                          </div>

                          {isSelected && (
                            <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 text-purple-950 text-[10px] font-black shadow-xs">
                              <span>ACTIVE</span>
                              <Check className="w-3 h-3 text-purple-950" />
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* ======================================================== */}
            {/* NOTIFICATION TAB (PEARL WHITE WITH GOLDEN STRIP)         */}
            {/* ======================================================== */}
            <div className="relative" ref={notificationsRef}>
              <button
                id="notifications-btn"
                type="button"
                onClick={() => {
                  setNotificationsOpen(!notificationsOpen);
                  setTelemetryPopoverOpen(false);
                  setCampusDropdownOpen(false);
                  setAuthDropdownOpen(false);
                }}
                className="relative p-2 sm:p-2.5 rounded-2xl bg-gradient-to-b from-[#FFFFFF] via-[#FAF9F6] to-[#F1F5F9] hover:from-[#FFFFFF] hover:to-[#FAF9F6] border-2 border-[#D4AF37] hover:border-[#F59E0B] shadow-[0_4px_16px_rgba(212,175,55,0.25)] transition-all cursor-pointer text-[#3B0764] hover:text-[#240638]"
                title="Operational Alerts"
              >
                <Bell className="relative z-10 w-4 h-4" />
                <span className="relative z-20 -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white font-mono text-[9px] font-bold flex items-center justify-center ring-2 ring-white animate-pulse">
                  1
                </span>
              </button>

              {/* NOTIFICATIONS DROPDOWN PANEL (PEARL WHITE) - Resized */}
              {notificationsOpen && (
                <div
                  id="notifications-panel"
                  className="absolute right-0 mt-2 w-[340px] sm:w-[410px] rounded-3xl bg-[#FDFBF7]/98 backdrop-blur-3xl border-2 border-[#D4AF37] shadow-[0_24px_60px_rgba(212,175,55,0.35)] p-4 sm:p-5 z-50 animate-fade-in text-slate-800"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="text-xs font-bold text-slate-900 pb-2.5 border-b border-amber-200 flex items-center justify-between">
                    <span className="text-[#3B0764] font-extrabold text-sm flex items-center gap-1.5">
                      <Bell className="w-4 h-4 text-[#D4AF37]" />
                      Active Telemetry Alerts
                    </span>
                    <span className="text-[10px] text-rose-800 font-mono font-bold bg-rose-100 px-2.5 py-0.5 rounded-full border border-rose-300">
                      Action Required
                    </span>
                  </div>

                  <div className="py-3 space-y-2.5 text-xs">
                    {/* SOUTH CAMPUS WARNING NOTIFICATION BOX FORMAT */}
                    <div
                      id="south-campus-alert-box"
                      onClick={() => {
                        setNotificationsOpen(false);
                        handleSelectCampus('south', 'South Campus');
                        onNavigate('ai-facility-copilot');
                      }}
                      className="group/alert p-3.5 sm:p-4 rounded-2xl bg-gradient-to-br from-rose-50 via-rose-100/70 to-amber-50/80 border-2 border-rose-500 hover:border-rose-600 shadow-[0_4px_16px_rgba(225,29,72,0.18)] hover:shadow-[0_8px_24px_rgba(225,29,72,0.28)] transition-all cursor-pointer text-left active:scale-[0.99]"
                    >
                      <div className="flex items-center justify-between gap-1.5 mb-1.5">
                        <span className="text-xs sm:text-sm font-black uppercase tracking-wider text-rose-950 font-mono flex items-center gap-1.5">
                          <AlertTriangle className="w-4 h-4 text-rose-600 animate-pulse shrink-0" />
                          South Campus :-
                        </span>
                        <span className="text-[9px] font-black font-mono text-white bg-rose-600 px-2 py-0.5 rounded-md shadow-xs animate-pulse">
                          (Warning action required)
                        </span>
                      </div>

                      <div className="font-black text-rose-950 text-xs sm:text-[13px] leading-snug tracking-tight">
                        WARNING — WATER CONSUMPTION ANOMALY UNDER INVESTIGATION
                      </div>

                      <div className="text-[11px] text-rose-900 font-medium mt-2 leading-relaxed bg-white/80 p-2.5 rounded-xl border border-rose-200">
                        A reported <strong className="font-extrabold text-rose-950">35% increase</strong> in South Campus water consumption requires prompt investigation.
                      </div>

                      <div className="mt-2.5 pt-2 border-t border-rose-200/80 flex items-center justify-between text-[11px] font-mono font-bold text-purple-950 group-hover/alert:text-rose-700">
                        <span className="flex items-center gap-1.5 text-purple-900">
                          <Bot className="w-3.5 h-3.5 text-purple-900" />
                          Click box to open AI Facility Copilot SOP
                        </span>
                        <span className="flex items-center gap-1 text-rose-700 font-black group-hover/alert:translate-x-1 transition-transform">
                          Inspect &rarr;
                        </span>
                      </div>
                    </div>

                    {/* General Campus Status Note */}
                    <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-slate-600">
                      <div className="text-slate-900 font-extrabold text-[11px] flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        Connected Facility: {selectedCampus}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-1 leading-relaxed font-mono">
                        East, West, and North Campuses operating efficiently with zero active anomalies.
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* ======================================================== */}
            {/* 3. ADMIN / USER AUTHENTICATION TAB (PEARL WHITE)         */}
            {/* ======================================================== */}
            <div className="relative flex items-center gap-2" ref={authRef}>
              {currentUser && (
                /* Authenticated State: Admin Indicator, Avatar, and Dropdown Toggle */
                <>
                  <button
                    id="user-profile-btn"
                    type="button"
                    onClick={() => {
                      setAuthDropdownOpen((prev) => !prev);
                      setTelemetryPopoverOpen(false);
                      setCampusDropdownOpen(false);
                      setNotificationsOpen(false);
                    }}
                    className="relative flex items-center gap-2 p-1.5 sm:px-3 sm:py-2 rounded-2xl bg-gradient-to-b from-[#FFFFFF] via-[#FAF9F6] to-[#F1F5F9] hover:from-[#FFFFFF] hover:to-[#FAF9F6] border-2 border-[#D4AF37] hover:border-[#F59E0B] text-slate-900 shadow-[0_4px_16px_rgba(212,175,55,0.25)] backdrop-blur-xl transition-all duration-200 cursor-pointer group active:scale-[0.98]"
                    title="Administrator Account Details"
                  >
                    <div className="relative z-10">
                      <img
                        src={
                          currentUser.picture ||
                          `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
                            currentUser.name
                          )}`
                        }
                        alt={currentUser.name}
                        className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl object-cover ring-2 ring-[#D4AF37] group-hover:scale-105 transition-transform"
                      />
                      <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                    </div>

                    <div className="text-left relative z-10">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-purple-100 text-[#3B0764] border border-purple-200">
                          ADMIN
                        </span>
                        <span className="text-xs font-bold text-slate-900 leading-tight truncate max-w-[120px] sm:max-w-[160px]">
                          {currentUser.name}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-500 leading-none font-mono mt-0.5 truncate max-w-[130px] sm:max-w-[160px]">
                        {currentUser.email}
                      </div>
                    </div>

                    <ChevronDown className="relative z-10 w-3.5 h-3.5 text-[#3B0764] ml-0.5 shrink-0 group-hover:translate-y-0.5 transition-transform" />
                  </button>
                </>
              )}

              {/* USER ACCOUNT DROPDOWN (PEARL WHITE WITH GOLDEN STRIP) */}
              {authDropdownOpen && currentUser && (
                <div
                  id="user-account-dropdown"
                  className="absolute right-0 top-full mt-2 w-72 sm:w-80 rounded-3xl bg-[#FDFBF7]/98 backdrop-blur-3xl border-2 border-[#D4AF37] shadow-[0_24px_60px_rgba(212,175,55,0.35)] p-4 z-50 animate-fade-in text-slate-800"
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* User Profile Header (Name & Gmail Address) */}
                  <div className="pb-3 border-b border-amber-200">
                    <div className="flex items-center gap-3">
                      <img
                        src={
                          currentUser.picture ||
                          `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
                            currentUser.name
                          )}`
                        }
                        alt={currentUser.name}
                        className="w-11 h-11 rounded-2xl object-cover ring-2 ring-[#D4AF37] shadow-md"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className="text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-purple-100 text-[#3B0764] border border-purple-300 font-bold">
                            ADMINISTRATOR
                          </span>
                        </div>
                        <div className="font-extrabold text-sm text-slate-900 truncate">
                          {currentUser.name}
                        </div>
                        <div className="text-xs text-slate-500 font-mono truncate">
                          {currentUser.email}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Profile & Logout Action Buttons */}
                  <div className="mt-3 space-y-1.5 text-xs">
                    <button
                      id="view-profile-btn"
                      type="button"
                      onClick={() => {
                        setAuthDropdownOpen(false);
                        setIsProfileModalOpen(true);
                      }}
                      className="w-full text-left px-3.5 py-2.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-[#3B0764] hover:text-[#240638] border border-purple-200 transition-all cursor-pointer flex items-center justify-between group/item font-semibold"
                    >
                      <div className="flex items-center gap-2.5">
                        <User className="w-4 h-4 text-[#3B0764] group-hover/item:scale-110 transition-transform" />
                        <span className="font-bold text-xs text-slate-900">Administrator Profile</span>
                      </div>
                      <span className="text-[10px] text-[#3B0764] font-mono px-2 py-0.5 rounded bg-purple-100 border border-purple-200 font-bold">View</span>
                    </button>

                    <button
                      id="logout-btn"
                      type="button"
                      onClick={handleLogoutClick}
                      className="w-full text-left px-3.5 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 hover:text-rose-900 transition-all cursor-pointer flex items-center justify-between font-bold border border-rose-300"
                    >
                      <div className="flex items-center gap-2.5">
                        <LogOut className="w-4 h-4 text-rose-600" />
                        <span>LOG OUT</span>
                      </div>
                      <span className="text-[10px] font-mono text-rose-700">End Session</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>
      </div>

      {/* Royal Purple & Golden Wave Tech Accent Line */}
      <div className="relative w-full overflow-hidden leading-none pointer-events-none mt-1 -mb-[1px]">
        <svg
          className="relative block w-full h-2.5 sm:h-3"
          viewBox="0 0 1440 16"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="goldCurveAccent" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.1" />
              <stop offset="25%" stopColor="#F59E0B" stopOpacity="0.7" />
              <stop offset="50%" stopColor="#FDE047" stopOpacity="0.95" />
              <stop offset="75%" stopColor="#D4AF37" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.1" />
            </linearGradient>
            <linearGradient id="royalPurpleWave" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#2A0845" stopOpacity="0.98" />
              <stop offset="100%" stopColor="#1E052E" stopOpacity="1" />
            </linearGradient>
          </defs>
          <path
            d="M0,0 C240,8 480,12 720,8 C960,4 1200,10 1440,1 L1440,16 L0,16 Z"
            fill="url(#royalPurpleWave)"
          />
          <path
            d="M0,0 C240,8 480,12 720,8 C960,4 1200,10 1440,1"
            fill="none"
            stroke="url(#goldCurveAccent)"
            strokeWidth="1.6"
          />
        </svg>
      </div>
    </header>
  );
};
