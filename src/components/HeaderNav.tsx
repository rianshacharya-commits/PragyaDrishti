import React, { useState } from 'react';
import {
  LayoutDashboard,
  Activity,
  Sparkles,
  FileBarChart,
  Building2,
  Calendar,
  Bell,
  RefreshCw,
  Clock,
  Pause,
  Play,
  RotateCcw,
  ChevronDown,
  Info,
  Sliders,
  IndianRupee,
} from 'lucide-react';
import { useSensorData, DEFAULT_DATE } from '../context/SensorDataContext';
import { CAMPUS_OPTIONS } from '../data/sensorSimulation';

export type ActivePage =
  | 'overview'
  | 'monitor'
  | 'ai-actions'
  | 'reports'
  | 'campus-health'
  | 'tally'
  | 'ai-chatbot'
  | 'home'
  | 'historical-data'
  | 'ai-facility-copilot';

interface HeaderNavProps {
  activePage: ActivePage;
  onSelectPage: (page: ActivePage) => void;
  activeRisksCount: number;
}

export const HeaderNav: React.FC<HeaderNavProps> = ({
  activePage,
  onSelectPage,
  activeRisksCount,
}) => {
  const {
    selectedDate,
    setSelectedDate,
    selectedCampus,
    setSelectedCampus,
    isLiveDemo,
    setIsLiveDemo,
    isPaused,
    setIsPaused,
    countdownSeconds,
    lastUpdatedTime,
    dayData,
    triggerManualRefresh,
    resetDemo,
    justUpdated,
  } = useSensorData();

  const [campusDropdownOpen, setCampusDropdownOpen] = useState(false);

  const navItems = [
    { id: 'overview' as ActivePage, label: 'Overview', icon: LayoutDashboard },
    { id: 'monitor' as ActivePage, label: 'Live Monitor', icon: Activity },
    {
      id: 'ai-actions' as ActivePage,
      label: 'AI Actions',
      icon: Sparkles,
      badge: activeRisksCount > 0 ? `${activeRisksCount}` : undefined,
    },
    { id: 'reports' as ActivePage, label: 'Reports', icon: FileBarChart },
    { id: 'tally' as ActivePage, label: 'Tally', icon: IndianRupee },
  ];

  return (
    <header className="sticky top-0 z-40 backdrop-blur-2xl bg-[#090D1A]/95 border-b border-white/[0.08] shadow-lg shadow-black/30 transition-all">
      {/* Top Disclaimer Header Strip */}
      <div className="bg-blue-950/40 border-b border-blue-500/20 px-4 py-1 text-[11px] text-blue-200/90 flex items-center justify-between gap-2 overflow-x-auto whitespace-nowrap">
        <div className="flex items-center gap-1.5 mx-auto text-center">
          <Info className="w-3 h-3 text-cyan-400 shrink-0 inline" />
          <span>
            <strong>Prototype decision-support dashboard.</strong> All live values, alerts, forecasts, and recommendations are simulated for demonstration purposes and are not official measurements.
          </span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Header Bar */}
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Brand & Campus Selector */}
          <div className="flex items-center gap-3 shrink-0">
            <div
              onClick={() => onSelectPage('overview')}
              className="flex items-center gap-2.5 px-3 py-1.5 rounded-2xl bg-gradient-to-r from-[#00A8CC] via-[#0284C7] to-[#0077B6] border-2 border-[#D4AF37] shadow-[0_2px_12px_rgba(2,132,199,0.35),0_0_10px_rgba(212,175,55,0.4)] cursor-pointer group select-none transition-all"
            >
              <div className="w-8 h-8 rounded-xl bg-white/20 border border-white/40 flex items-center justify-center text-white">
                <Building2 className="w-4 h-4 text-amber-300 group-hover:scale-110 transition-transform" />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-base tracking-tight text-white">PragyaDrishti</span>
              </div>
            </div>

            {/* Campus Selector Dropdown */}
            <div className="relative hidden lg:block">
              <button
                type="button"
                onClick={() => setCampusDropdownOpen(!campusDropdownOpen)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs text-slate-300 transition-colors cursor-pointer"
                title="Switch campus facility"
              >
                <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
                <span className="font-medium truncate max-w-[160px]">{selectedCampus}</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {campusDropdownOpen && (
                <div
                  className="absolute left-0 mt-1 w-64 rounded-xl bg-[#0E152D] border border-white/[0.12] shadow-2xl py-1 z-50 animate-in fade-in"
                  onClick={() => setCampusDropdownOpen(false)}
                >
                  <div className="px-3 py-1.5 text-[10px] font-semibold uppercase text-slate-400 tracking-wider border-b border-white/[0.06]">
                    Select Campus Facility
                  </div>
                  {CAMPUS_OPTIONS.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => setSelectedCampus(c.name)}
                      className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-white/[0.06] transition-colors cursor-pointer ${
                        selectedCampus === c.name ? 'text-cyan-300 bg-cyan-500/10 font-semibold' : 'text-slate-300'
                      }`}
                    >
                      <span>{c.name}</span>
                      {selectedCampus === c.name && <span className="text-cyan-400 text-xs">✓</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Navigation Items (4 items) */}
          <nav className="hidden md:flex items-center gap-1 bg-[#0D1326]/80 p-1 rounded-xl border border-white/[0.06] shadow-inner">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectPage(item.id)}
                  className={`relative px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                    isActive
                      ? 'text-white bg-gradient-to-r from-blue-600 to-indigo-600 shadow-md shadow-blue-500/25'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.04]'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                  {item.badge && (
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Global Controls: Date Picker + "Simulated Live Data" Toggle */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Global Date Calendar Picker */}
            <div className="flex items-center gap-1.5 bg-[#0C132B]/90 hover:bg-[#0E1735] px-2.5 py-1.5 rounded-xl border border-white/[0.1] shadow-inner transition-colors">
              <Calendar className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  if (e.target.value) {
                    setSelectedDate(e.target.value);
                  }
                }}
                className="bg-transparent text-xs font-mono font-medium text-slate-100 focus:outline-none cursor-pointer [color-scheme:dark]"
                title="Select date to load simulated campus dataset (spans 60+ days)"
              />
              {selectedDate !== DEFAULT_DATE && (
                <button
                  onClick={() => setSelectedDate(DEFAULT_DATE)}
                  title="Reset date to default (Sep 10, 2026)"
                  className="text-[10px] text-cyan-400 hover:text-cyan-300 font-semibold px-1 py-0.5 rounded bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 transition-colors cursor-pointer"
                >
                  Today
                </button>
              )}
            </div>

            {/* Toggle labeled: “Simulated Live Data” */}
            <div className="flex items-center gap-2 bg-[#0C132B]/90 px-3 py-1.5 rounded-xl border border-white/[0.1] shadow-inner">
              <span className="text-xs font-semibold text-slate-200 select-none whitespace-nowrap">
                Simulated Live Data
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={isLiveDemo}
                onClick={() => setIsLiveDemo(!isLiveDemo)}
                title={
                  isLiveDemo
                    ? 'Simulated Live Data is ON (refreshes values every 15 seconds)'
                    : 'Simulated Live Data is OFF (showing historical demo data)'
                }
                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  isLiveDemo ? 'bg-emerald-500 shadow-sm shadow-emerald-500/50' : 'bg-slate-700'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                    isLiveDemo ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Reset Demo Button */}
            <button
              onClick={resetDemo}
              title="Reset Demo: returns all metrics, anomalies, and schedule to normal baseline"
              className="p-2 rounded-xl text-slate-400 hover:text-cyan-300 bg-white/[0.03] hover:bg-cyan-500/10 border border-white/[0.08] hover:border-cyan-500/30 transition-all cursor-pointer shrink-0 flex items-center gap-1 text-xs"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden xl:inline text-[11px] font-medium">Reset Demo</span>
            </button>

            {/* Notifications Bell */}
            <button
              onClick={() => onSelectPage('ai-actions')}
              title={`${activeRisksCount} active facility anomalies flagged for ${dayData.formattedDate}`}
              className="relative p-2 rounded-xl text-slate-400 hover:text-white bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.06] transition-colors cursor-pointer shrink-0"
            >
              <Bell className="w-4 h-4" />
              {activeRisksCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white font-bold text-[9px] flex items-center justify-center animate-pulse">
                  {activeRisksCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Status Sub-Bar: Live Simulation Mode vs Historical Mode */}
        <div
          className={`py-2 px-1 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-3 text-xs transition-colors duration-500 ${
            justUpdated ? 'bg-emerald-500/10 rounded-lg' : ''
          }`}
        >
          {isLiveDemo ? (
            /* Live Simulation Mode Status & Controls */
            <div className="flex items-center flex-wrap gap-3 font-mono">
              {/* Green pulsing status indicator: "● SIMULATED LIVE DATA" */}
              <div className="flex items-center gap-2 text-emerald-400 font-semibold tracking-wide">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                </span>
                <span className="font-bold text-xs uppercase tracking-wider">● SIMULATED LIVE DATA</span>
              </div>

              <span className="text-slate-500">•</span>

              {/* "Last updated: [current time] · Next refresh in [countdown] seconds" */}
              <div className="text-slate-300 font-sans text-xs flex items-center gap-1.5 flex-wrap">
                <span>Last updated: <strong className="text-slate-100 font-mono">{lastUpdatedTime}</strong></span>
                <span className="text-slate-500">·</span>
                <span>
                  Next refresh in{' '}
                  <span className="font-mono font-bold text-cyan-300 bg-cyan-950/80 border border-cyan-500/40 px-1.5 py-0.5 rounded text-[11px]">
                    {countdownSeconds}s
                  </span>
                </span>
              </div>

              {/* Pause / Resume Button */}
              <button
                onClick={() => setIsPaused(!isPaused)}
                title={isPaused ? 'Resume 15s automatic telemetry updates' : 'Pause automatic telemetry updates'}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-sans font-semibold border transition-colors cursor-pointer ${
                  isPaused
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30'
                    : 'bg-white/[0.05] text-slate-300 border-white/[0.1] hover:bg-white/[0.1]'
                }`}
              >
                {isPaused ? (
                  <>
                    <Play className="w-3 h-3 text-emerald-400 fill-emerald-400" />
                    <span>Resume Updates</span>
                  </>
                ) : (
                  <>
                    <Pause className="w-3 h-3 text-amber-400" />
                    <span>Pause Updates</span>
                  </>
                )}
              </button>

              {/* Step Now Button */}
              <button
                onClick={triggerManualRefresh}
                title="Force generate simulated reading now"
                className="text-[11px] text-slate-400 hover:text-cyan-300 font-sans flex items-center gap-1 hover:underline cursor-pointer"
              >
                <RefreshCw className={`w-2.5 h-2.5 ${justUpdated ? 'animate-spin text-cyan-400' : ''}`} />
                <span>Step Now</span>
              </button>
            </div>
          ) : (
            /* Historical Demo Mode Status */
            <div className="flex items-center flex-wrap gap-2.5">
              <div className="flex items-center gap-1.5 text-amber-300 text-xs font-semibold">
                <span className="inline-block w-2 h-2 rounded-full bg-amber-400"></span>
                <span>Historical Demo Data — {dayData.formattedDate}</span>
              </div>
              <span className="text-slate-500">•</span>
              <span className="text-xs text-slate-400 font-medium">
                Reviewing saved synthetic 24-hour profiles (12:00 AM – 11:59 PM). Auto-refresh paused.
              </span>
            </div>
          )}

          {/* Right Side: Selected Profile Details */}
          <div className="flex items-center gap-2 text-[11px] text-slate-400">
            <span className="hidden sm:inline text-slate-400 font-sans">Campus:</span>
            <span className="text-slate-200 font-medium">{dayData.campusName}</span>
            <span className="text-slate-600">•</span>
            {dayData.isWeekend ? (
              <span className="px-1.5 py-0.5 rounded text-[10px] bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                Weekend Reduced Schedule
              </span>
            ) : (
              <span className="px-1.5 py-0.5 rounded text-[10px] bg-blue-500/20 text-blue-300 border border-blue-500/30">
                Weekday Academic Peak
              </span>
            )}
          </div>
        </div>

        {/* Mobile Navigation Pills */}
        <div className="flex md:hidden items-center justify-around py-2 border-t border-white/[0.06] gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectPage(item.id)}
                className={`flex-1 py-1.5 px-2 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-all ${
                  isActive
                    ? 'text-white bg-blue-600/90 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
