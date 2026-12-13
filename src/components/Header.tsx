import React from 'react';
import {
  Sun,
  CloudSun,
  AlertTriangle,
  FileDown,
  Sparkles,
  Menu,
  RotateCw,
  Search,
} from 'lucide-react';
import { NavModule } from './Sidebar';

interface HeaderProps {
  onToggleMobileSidebar: () => void;
  onOpenAlerts: () => void;
  onOpenAiCopilot: () => void;
  onRefreshData: () => void;
  isRefreshing: boolean;
  alertCount: number;
  timeRange: 'Today' | '7 Days' | '30 Days';
  setTimeRange: (val: 'Today' | '7 Days' | '30 Days') => void;
  activeModuleTitle: string;
}

export const Header: React.FC<HeaderProps> = ({
  onToggleMobileSidebar,
  onOpenAlerts,
  onOpenAiCopilot,
  onRefreshData,
  isRefreshing,
  alertCount,
  timeRange,
  setTimeRange,
  activeModuleTitle,
}) => {
  return (
    <header className="bg-slate-900/90 border-b border-slate-800 px-4 lg:px-6 py-3 sticky top-0 z-20 backdrop-blur-md flex flex-wrap items-center justify-between gap-3">
      {/* Left Title & Mobile Toggle */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleMobileSidebar}
          className="lg:hidden p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 focus:outline-none"
          aria-label="Toggle navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-base lg:text-lg font-bold text-white tracking-tight">
              {activeModuleTitle}
            </h1>
            <span className="hidden sm:inline-flex px-2 py-0.5 rounded text-[11px] font-medium bg-slate-800 text-slate-300 border border-slate-700">
              Campus Central Grid
            </span>
          </div>
          <p className="text-xs text-slate-400">
            National Institute of Technology Campus • Facility Administration Division
          </p>
        </div>
      </div>

      {/* Center/Right widgets */}
      <div className="flex items-center flex-wrap gap-2.5">
        {/* Micro-climate & Solar Irradiance */}
        <div className="hidden md:flex items-center gap-3 bg-slate-950/70 border border-slate-800/80 px-3 py-1.5 rounded-lg text-xs">
          <div className="flex items-center gap-1.5 text-amber-400">
            <Sun className="w-4 h-4 animate-spin-slow" />
            <span className="font-semibold text-slate-200">31°C</span>
            <span className="text-slate-400 text-[11px]">Sunny</span>
          </div>
          <div className="h-3 w-px bg-slate-700"></div>
          <div className="text-[11px] text-slate-300">
            Solar Yield: <span className="font-mono text-emerald-400 font-semibold">820 W/m²</span>
          </div>
          <div className="h-3 w-px bg-slate-700"></div>
          <div className="text-[11px] text-slate-400">
            Wind: <span className="text-slate-300">2.1 m/s NE</span>
          </div>
        </div>

        {/* Time Range Pills */}
        <div className="flex items-center bg-slate-950/80 border border-slate-800 p-0.5 rounded-lg text-xs">
          {(['Today', '7 Days', '30 Days'] as const).map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                timeRange === range
                  ? 'bg-slate-800 text-emerald-300 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {range}
            </button>
          ))}
        </div>

        {/* Refresh button */}
        <button
          onClick={onRefreshData}
          disabled={isRefreshing}
          className="p-2 bg-slate-800 border border-slate-700/80 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg transition-colors cursor-pointer disabled:opacity-50"
          title="Poll IoT Sensor Telemetry"
        >
          <RotateCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-emerald-400' : ''}`} />
        </button>

        {/* Alerts Bell */}
        <button
          onClick={onOpenAlerts}
          className="relative p-2 bg-slate-800 border border-slate-700/80 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg transition-colors cursor-pointer flex items-center gap-1.5"
          title="View Active Operational Alerts"
        >
          <AlertTriangle className="w-4 h-4 text-amber-400" />
          <span className="hidden sm:inline text-xs font-medium">Alerts</span>
          {alertCount > 0 && (
            <span className="bg-rose-500 text-white font-bold text-[10px] px-1.5 py-0.2 rounded-full min-w-[18px] text-center">
              {alertCount}
            </span>
          )}
        </button>

        {/* AI Copilot shortcut */}
        <button
          onClick={onOpenAiCopilot}
          className="flex items-center gap-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white px-3 py-1.5 rounded-lg text-xs font-semibold shadow-sm transition-all cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>AI Copilot</span>
        </button>
      </div>
    </header>
  );
};
