import React, { useState } from 'react';
import {
  Zap,
  Droplets,
  Trash2,
  Wind,
  Car,
  CircleParking,
  Cpu,
  ShieldAlert,
  Factory,
  CloudSun,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  X,
  Sliders,
  Wrench,
  Send,
  Building2,
  ChevronRight,
  TrendingUp,
  Flame,
  Volume2,
  RefreshCw,
  Radio,
  Info,
  Layers,
  ExternalLink,
  Sparkles,
  Activity,
} from 'lucide-react';
import { useSensorData } from '../context/SensorDataContext';
import { MonitorTileConfig } from '../data/sensorSimulation';
import { CampusHealthDetailView } from './CampusHealthDetailView';
import { HealthMetricId } from '../types';

export type MonitorTileType =
  | 'energy'
  | 'water'
  | 'waste'
  | 'air'
  | 'traffic'
  | 'parking'
  | 'equipment'
  | 'safety'
  | 'emissions'
  | 'climate';

const ICON_MAP = {
  Zap,
  Droplets,
  Trash2,
  Wind,
  Car,
  CircleParking,
  Cpu,
  ShieldAlert,
  Factory,
  CloudSun,
};

export const LiveMonitorView: React.FC = () => {
  const {
    dayData,
    isLiveDemo,
    lastUpdatedTime,
    countdownSeconds,
    triggerManualRefresh,
    justUpdated,
    selectedHourIndex,
    setSelectedHourIndex,
  } = useSensorData();

  const [selectedTile, setSelectedTile] = useState<MonitorTileType | null>(null);
  const [panelActionDone, setPanelActionDone] = useState(false);
  const [domainFilter, setDomainFilter] = useState<'all' | 'utilities' | 'operations'>('all');
  const [popupMetric, setPopupMetric] = useState<HealthMetricId | null>(null);

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (popupMetric) setPopupMetric(null);
        if (selectedTile) setSelectedTile(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [popupMetric, selectedTile]);

  const liveSubTabs: {
    id: HealthMetricId;
    title: string;
    subTitle: string;
    icon: React.ComponentType<{ className?: string }>;
    color: string;
    borderGlow: string;
    bgGrad: string;
    score: string;
    badgeText: string;
  }[] = [
    {
      id: 'energy',
      title: 'Energy Grid & Solar PV',
      subTitle: 'Energy Efficiency',
      icon: Zap,
      color: '#F59E0B',
      borderGlow: 'hover:border-amber-500/80 hover:shadow-amber-500/20',
      bgGrad: 'from-amber-950/40 to-slate-900/80',
      score: `${dayData.campusHealth.energyEfficiency}%`,
      badgeText: `${dayData.summary.energyPeakKW} kW Peak`,
    },
    {
      id: 'water',
      title: 'Water & Ultrasonic Flow',
      subTitle: 'Water Efficiency',
      icon: Droplets,
      color: dayData.summary.waterLeakActive ? '#FB7185' : '#22D3EE',
      borderGlow: 'hover:border-cyan-500/80 hover:shadow-cyan-500/20',
      bgGrad: 'from-cyan-950/40 to-slate-900/80',
      score: `${dayData.campusHealth.waterConservation}%`,
      badgeText: `${dayData.waterDomain.currentFlowLPM} LPM`,
    },
    {
      id: 'waste',
      title: 'Smart Waste & Digester',
      subTitle: 'Waste Management',
      icon: Trash2,
      color: '#22C55E',
      borderGlow: 'hover:border-emerald-500/80 hover:shadow-emerald-500/20',
      bgGrad: 'from-emerald-950/40 to-slate-900/80',
      score: `${dayData.campusHealth.wasteDiversion}%`,
      badgeText: `${dayData.wasteDomain.todayKg} kg`,
    },
    {
      id: 'air',
      title: 'Air Quality & Microclimate',
      subTitle: 'Air Quality',
      icon: Wind,
      color: '#818CF8',
      borderGlow: 'hover:border-indigo-500/80 hover:shadow-indigo-500/20',
      bgGrad: 'from-indigo-950/40 to-slate-900/80',
      score: `${Math.max(68, Math.min(94, Math.round(100 - dayData.summary.airAvgPM25 * 0.45)))}%`,
      badgeText: `${dayData.summary.airAvgPM25} µg/m³`,
    },
    {
      id: 'traffic',
      title: 'Traffic & Vehicle Gate Flow',
      subTitle: 'Traffic',
      icon: Car,
      color: '#38BDF8',
      borderGlow: 'hover:border-sky-500/80 hover:shadow-sky-500/20',
      bgGrad: 'from-sky-950/40 to-slate-900/80',
      score: dayData.trafficDomain.currentLevel,
      badgeText: `${dayData.trafficDomain.vehiclesToday} veh`,
    },
    {
      id: 'parking',
      title: 'Parking & EV Charging Bays',
      subTitle: 'Parking',
      icon: CircleParking,
      color: '#C084FC',
      borderGlow: 'hover:border-purple-500/80 hover:shadow-purple-500/20',
      bgGrad: 'from-purple-950/40 to-slate-900/80',
      score: `${dayData.parkingDomain.occupancyPercent}%`,
      badgeText: `${dayData.parkingDomain.availableSpaces} open`,
    },
    {
      id: 'equipment',
      title: 'Equipment & Asset Reliability',
      subTitle: 'Equipment Usage',
      icon: Cpu,
      color: '#10B981',
      borderGlow: 'hover:border-teal-500/80 hover:shadow-teal-500/20',
      bgGrad: 'from-teal-950/40 to-slate-900/80',
      score: `${dayData.equipmentDomain.avgHealthScore}%`,
      badgeText: `${dayData.equipmentDomain.healthyCount}/${dayData.equipmentDomain.totalAssets} OK`,
    },
    {
      id: 'safety',
      title: 'Safety Incidents & Response',
      subTitle: 'Safety',
      icon: ShieldAlert,
      color: '#FB7185',
      borderGlow: 'hover:border-rose-500/80 hover:shadow-rose-500/20',
      bgGrad: 'from-rose-950/40 to-slate-900/80',
      score: dayData.safetyDomain.activeIncidentsCount > 0 ? `${dayData.safetyDomain.activeIncidentsCount} Notice` : 'Safe',
      badgeText: `${Math.max(90, 100 - dayData.safetyDomain.activeIncidentsCount * 3)}% Score`,
    },
    {
      id: 'emissions',
      title: 'Carbon Emissions & Offsets',
      subTitle: 'Emissions',
      icon: Factory,
      color: '#34D399',
      borderGlow: 'hover:border-emerald-500/80 hover:shadow-emerald-500/20',
      bgGrad: 'from-emerald-950/40 to-slate-900/80',
      score: `${dayData.emissionsDomain.todayTonsCO2} tCO₂`,
      badgeText: `${dayData.summary.solarOffsetPercent}% Solar`,
    },
    {
      id: 'climate',
      title: 'Climate & Microclimate Conditions',
      subTitle: 'Climate / Environment',
      icon: CloudSun,
      color: '#FBBF24',
      borderGlow: 'hover:border-yellow-500/80 hover:shadow-yellow-500/20',
      bgGrad: 'from-yellow-950/40 to-slate-900/80',
      score: `${dayData.climateDomain.temperatureC}°C`,
      badgeText: `${dayData.climateDomain.humidityPercent}% RH`,
    },
  ];

  const allTiles = dayData.tilesData;
  const filteredTiles = allTiles.filter((t) => {
    if (domainFilter === 'utilities') {
      return ['energy', 'water', 'waste', 'air'].includes(t.id);
    }
    if (domainFilter === 'operations') {
      return ['traffic', 'parking', 'equipment', 'safety', 'emissions', 'climate'].includes(t.id);
    }
    return true;
  });

  const activeTileConfig = allTiles.find((t) => t.id === selectedTile);
  const safeHourIndex = Math.min(Math.max(0, selectedHourIndex), Math.max(0, dayData.hourlyData.length - 1));
  const currentHourPoint = dayData.hourlyData[safeHourIndex] || dayData.hourlyData[0];

  return (
    <div className="space-y-6 animate-fade-in relative">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-300/80">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                isLiveDemo ? 'bg-emerald-600 animate-pulse' : 'bg-amber-600'
              }`}
            ></span>
            <span
              className={`text-xs font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                isLiveDemo
                  ? 'text-emerald-900 bg-emerald-100/90 border border-emerald-300'
                  : 'text-amber-900 bg-amber-100/90 border border-amber-300'
              }`}
            >
              {isLiveDemo ? `● SIMULATED LIVE DATA — Updated ${lastUpdatedTime}` : `Historical Record — ${dayData.formattedDate}`}
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {dayData.campusName} Live Monitor
          </h2>
          <p className="text-xs sm:text-sm text-slate-700 mt-1 flex items-center flex-wrap gap-2 font-semibold leading-relaxed">
            <span>Profile: <strong className="text-slate-950 font-black underline decoration-blue-500/60 decoration-2">{dayData.formattedLongDate}</strong></span>
            <span className="text-slate-400">•</span>
            {isLiveDemo ? (
              <span className="text-emerald-700 font-mono text-xs font-bold flex items-center gap-1">
                <span>Last updated: {lastUpdatedTime} · Next refresh in {countdownSeconds}s</span>
              </span>
            ) : (
              <span className="text-amber-800 text-xs font-bold">
                Historical demo data for {dayData.formattedDate} (Static 24-Hour Profile)
              </span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {isLiveDemo && (
            <button
              onClick={triggerManualRefresh}
              title="Force generate simulated reading now"
              className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-white bg-[#0E1A38] hover:bg-[#162754] border border-cyan-500/40 shadow-md flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-cyan-300 ${justUpdated ? 'animate-spin' : ''}`} />
              <span>Step 15s</span>
            </button>
          )}

          <div className="flex items-center gap-2 text-xs text-white bg-[#070F22] px-3.5 py-1.5 rounded-xl border border-slate-700/80 shadow-md font-medium">
            <span className="text-slate-300 font-bold">Status:</span>
            <span className="flex items-center gap-1 font-bold text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span> Normal
            </span>
            <span className="flex items-center gap-1 font-bold text-amber-400">
              <span className="w-2 h-2 rounded-full bg-amber-400"></span> Watch
            </span>
            <span className="flex items-center gap-1 font-bold text-rose-400">
              <span className="w-2 h-2 rounded-full bg-rose-500"></span> Urgent
            </span>
          </div>
        </div>
      </div>

      {/* Safety & Demo Disclaimer Notice */}
      <div className="p-3.5 rounded-2xl bg-[#070F22] border border-cyan-500/40 text-xs text-slate-100 shadow-xl flex items-start gap-2.5">
        <Info className="w-4 h-4 text-cyan-300 shrink-0 mt-0.5" />
        <div className="leading-relaxed text-[11px] sm:text-xs">
          <strong className="text-cyan-300 font-bold">Prototype decision-support dashboard.</strong> All live values, alerts, forecasts, and recommendations are simulated for demonstration purposes and are not official measurements.
        </div>
      </div>

      {/* 10 Key Sub-Tabs (Live Monitor Domain Buttons) */}
      <div className="p-4 sm:p-5 rounded-[22px] bg-[#0D1D34] border border-[#183957] shadow-xl backdrop-blur-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-3.5 border-b border-[#183957]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#10233D] border border-[#22D3EE]/30 flex items-center justify-center text-[#22D3EE] shadow-sm">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-[#F8FAFC] tracking-tight flex items-center gap-2">
                <span>Live Monitor Sub-Tabs</span>
                <span className="text-[10px] px-2.5 py-0.5 rounded-full font-mono font-bold bg-[#10233D] text-[#22D3EE] border border-[#22D3EE]/30">
                  10 Interactive Domains
                </span>
              </h3>
              <p className="text-[11px] sm:text-xs text-[#94A3B8] font-medium">
                Click any key sub-tab to launch its dedicated detailed popup page with time-based usage, efficiency trend graph, supply vs consumption &amp; live telemetry.
              </p>
            </div>
          </div>
          <div className="text-[11px] font-mono font-bold text-[#94A3B8] flex items-center gap-2 self-start sm:self-auto">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Click to Open Popup Page</span>
          </div>
        </div>

        {/* 10 Sub-Tab Buttons Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
          {liveSubTabs.map((tab) => {
            const TabIcon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setPopupMetric(tab.id)}
                className={`group p-3 rounded-xl bg-[#091328] hover:bg-[#0E1E3F] border border-slate-700/80 hover:border-white/40 transition-all duration-200 text-left flex flex-col justify-between gap-2 shadow-lg hover:-translate-y-0.5 cursor-pointer relative overflow-hidden ${tab.borderGlow}`}
              >
                {/* Top: Icon + Mini Score Tag */}
                <div className="flex items-center justify-between gap-1.5">
                  <div
                    className="w-7 h-7 rounded-lg flex items-center justify-center border shadow-sm group-hover:scale-110 transition-transform"
                    style={{
                      backgroundColor: `${tab.color}25`,
                      borderColor: `${tab.color}60`,
                      color: tab.color,
                    }}
                  >
                    <TabIcon className="w-3.5 h-3.5" />
                  </div>
                  <span
                    className="text-[10px] font-mono font-black px-1.5 py-0.5 rounded border flex items-center gap-1"
                    style={{
                      backgroundColor: `${tab.color}25`,
                      borderColor: `${tab.color}50`,
                      color: tab.color,
                    }}
                  >
                    <span>{tab.score}</span>
                    <ExternalLink className="w-2.5 h-2.5 opacity-80 group-hover:opacity-100 transition-opacity" />
                  </span>
                </div>

                {/* Middle: Title & Subtitle */}
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white group-hover:text-amber-200 transition-colors truncate">
                    {tab.title}
                  </div>
                  <div className="text-[10.5px] font-semibold text-slate-300 truncate">
                    {tab.subTitle}
                  </div>
                </div>

                {/* Bottom: Live Telemetry Badge */}
                <div className="flex items-center justify-between text-[10px] text-slate-200 pt-1.5 border-t border-white/[0.1] font-mono">
                  <span className="truncate text-slate-300 font-bold">{tab.badgeText}</span>
                  <span className="text-[9.5px] text-[#6EE7B7] font-bold flex items-center gap-0.5 group-hover:underline shrink-0">
                    <span>Open</span>
                    <ChevronRight className="w-2.5 h-2.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Historical Mode: 24-Hour Timeline Scrubber (12:00 AM to 11:59 PM) */}
      {!isLiveDemo && (
        <div className="p-4 rounded-2xl bg-[#0B1024]/90 border border-amber-500/30 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2 text-amber-300 font-semibold">
              <Sliders className="w-4 h-4 text-amber-400" />
              <span>Review Hourly Trends (12:00 AM – 11:59 PM):</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-300 font-semibold">Inspecting Hour:</span>
              <span className="font-mono font-bold text-white bg-amber-500/20 border border-amber-500/40 px-2.5 py-0.5 rounded text-xs">
                {currentHourPoint.time} ({currentHourPoint.hour})
              </span>
            </div>
          </div>
          <input
            type="range"
            min="0"
            max={Math.max(1, dayData.hourlyData.length - 1)}
            value={safeHourIndex}
            onChange={(e) => setSelectedHourIndex(parseInt(e.target.value, 10))}
            className="w-full accent-amber-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
          />
          <div className="flex justify-between text-[11px] text-slate-300 font-mono font-medium mt-1">
            <span>12:00 AM (00:00)</span>
            <span>06:00 AM</span>
            <span>12:00 PM (12:00)</span>
            <span>06:00 PM</span>
            <span>11:00 PM (23:00)</span>
          </div>
        </div>
      )}

      {/* Domain Category Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#070F22] p-3 rounded-2xl border border-slate-700/80 shadow-xl">
        <div className="flex items-center gap-2 text-xs text-white font-bold px-2">
          <Layers className="w-4 h-4 text-cyan-300" />
          <span>Operational Domains:</span>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setDomainFilter('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
              domainFilter === 'all'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-200 hover:text-white bg-slate-800/80 hover:bg-slate-700 border border-slate-700'
            }`}
          >
            All 10 Domains ({allTiles.length})
          </button>
          <button
            onClick={() => setDomainFilter('utilities')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
              domainFilter === 'utilities'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-slate-200 hover:text-white bg-slate-800/80 hover:bg-slate-700 border border-slate-700'
            }`}
          >
            Core Utilities (4)
          </button>
          <button
            onClick={() => setDomainFilter('operations')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
              domainFilter === 'operations'
                ? 'bg-violet-600 text-white shadow-md'
                : 'text-slate-200 hover:text-white bg-slate-800/80 hover:bg-slate-700 border border-slate-700'
            }`}
          >
            Facility Operations & Climate (6)
          </button>
        </div>
      </div>

      {/* Visual Tiles with semantic hover glows & module identity */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredTiles.map((tile) => {
          const Icon = ICON_MAP[tile.iconName] || Zap;
          const hoverGlow =
            tile.id === 'energy'
              ? 'hover-glow-energy'
              : tile.id === 'water'
              ? 'hover-glow-water'
              : tile.id === 'waste'
              ? 'hover-glow-waste'
              : tile.id === 'air'
              ? 'hover-glow-air'
              : 'hover-glow-score';

          return (
            <div
              key={tile.id}
              onClick={() => {
                setPopupMetric(tile.id as HealthMetricId);
              }}
              className={`group relative rounded-[22px] p-6 sm:p-7 bg-[#070F22] border-2 shadow-2xl shadow-black/60 backdrop-blur-2xl transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl cursor-pointer flex flex-col justify-between ${hoverGlow} ${
                justUpdated
                  ? 'border-emerald-400 shadow-emerald-500/30 ring-2 ring-emerald-400'
                  : 'border-slate-700/80 hover:border-slate-500'
              }`}
            >
              <div>
                {/* Header: Title & Status Badge */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-[#0C1630] border border-white/20 flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg">
                      <Icon className={`w-6 h-6 ${tile.iconColor}`} />
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-white tracking-tight flex items-center gap-2">
                        <span>{tile.title}</span>
                        <ExternalLink className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 transition-opacity text-slate-300" />
                      </h3>
                      <span className="text-xs text-slate-200 font-semibold">{tile.category}</span>
                    </div>
                  </div>

                  <span
                    className={`text-xs font-black font-mono uppercase px-3 py-1 rounded-full border shadow-sm ${tile.statusBadge} flex items-center gap-1.5`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse"></span>
                    {tile.status}
                  </span>
                </div>

                {/* Primary Metric */}
                <div className="my-5">
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl sm:text-5xl font-black font-mono tracking-tighter text-white transition-all">
                      {tile.metricValue}
                    </span>
                    <span className="text-sm sm:text-base font-bold text-slate-200">
                      {tile.unit}
                    </span>
                  </div>
                  <div className="mt-1.5 text-xs text-emerald-300 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{tile.secondaryStat}</span>
                  </div>
                </div>

                {/* Diagnostic highlight text */}
                <div className="p-3.5 rounded-xl bg-black/70 border border-white/15 text-xs text-white font-medium leading-relaxed mb-4">
                  {tile.highlightText}
                </div>

                {/* Sub-stats 3-column row */}
                <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-black/50 border border-white/10">
                  {tile.subStats.map((sub, i) => (
                    <div key={i} className="text-left">
                      <div className="text-[10px] text-slate-300 uppercase truncate font-bold">{sub.label}</div>
                      <div className="text-xs font-black font-mono text-white mt-0.5 truncate">
                        {sub.value}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bottom dual action buttons */}
              <div className="mt-5 pt-3 border-t border-white/[0.12] flex items-center justify-between text-xs gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setPopupMetric(tile.id as HealthMetricId);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white font-black text-[11px] flex items-center gap-1.5 shadow-md shadow-blue-500/25 cursor-pointer transition-all hover:scale-105"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-cyan-200" />
                  <span>Open 5-Point Detail Popup</span>
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedTile(tile.id);
                    setPanelActionDone(false);
                  }}
                  className="px-3 py-2 rounded-xl bg-[#0C1630] hover:bg-[#13234a] text-white font-bold text-[11px] flex items-center gap-1 border border-slate-600/80 shadow-sm cursor-pointer transition-all"
                >
                  <span>Quick Action</span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Side Panel (Slide-Over Drawer) */}
      {selectedTile && activeTileConfig && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm animate-fade-in"
          onClick={() => setSelectedTile(null)}
        >
          <div
            className="w-full max-w-md sm:max-w-lg bg-[#0D1D34]/98 border-l border-[#183957] h-full overflow-y-auto shadow-2xl p-5 sm:p-7 flex flex-col justify-between animate-slide-left backdrop-blur-2xl rounded-l-2xl sm:rounded-l-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/[0.05] border border-white/[0.1] flex items-center justify-center">
                    {React.createElement(ICON_MAP[activeTileConfig.iconName], {
                      className: `w-5 h-5 ${activeTileConfig.iconColor}`,
                    })}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white tracking-tight">
                      {activeTileConfig.title}
                    </h3>
                    <span className="text-xs text-slate-300 font-medium">
                      Sensor Diagnostics for {dayData.formattedDate}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedTile(null)}
                  className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/[0.1] cursor-pointer transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Status Banner */}
              <div className="my-5 p-4 rounded-2xl bg-white/[0.05] border border-white/[0.08] flex items-center justify-between">
                <div>
                  <div className="text-xs text-slate-300 font-medium">Operational Health:</div>
                  <div className={`text-lg font-bold ${activeTileConfig.statusColor}`}>
                    {activeTileConfig.status === 'Urgent'
                      ? 'Critical Loss Detected'
                      : activeTileConfig.status === 'Watch'
                      ? 'Elevated Deviation'
                      : 'Nominal Benchmark'}
                  </div>
                </div>
                <span
                  className={`text-xs font-bold uppercase px-3 py-1 rounded-full border ${activeTileConfig.statusBadge}`}
                >
                  {activeTileConfig.status}
                </span>
              </div>

              {/* Quick Launch Full 5-Point Popup Page */}
              <button
                type="button"
                onClick={() => {
                  const targetId = activeTileConfig.id as HealthMetricId;
                  setSelectedTile(null);
                  setPopupMetric(targetId);
                }}
                className="w-full mb-5 py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white text-xs font-extrabold flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25 cursor-pointer transition-all hover:scale-[1.01]"
              >
                <ExternalLink className="w-4 h-4 text-cyan-200" />
                <span>Launch Full 5-Point Detail Popup Page</span>
              </button>

              {/* Detailed Breakdown By Zone */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  Zone Telemetry Breakdown ({dayData.formattedDate})
                </h4>

                {selectedTile === 'energy' && (
                  <div className="space-y-2 text-xs">
                    <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-500/40 flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white">Academic Block A (Server Labs)</div>
                        <div className="text-slate-200">
                          {Math.round(dayData.summary.energyTodayKWh * 0.33)} kWh • Night baseline {dayData.summary.energyNighttimeKWh} kW
                        </div>
                      </div>
                      <span className="font-mono text-amber-300 font-bold">
                        {dayData.isWeekend ? 'Setback Mode' : '+26% Excess'}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-900/80 border border-white/[0.08] flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white">Academic Block B & Library</div>
                        <div className="text-slate-200">
                          {Math.round(dayData.summary.energyTodayKWh * 0.28)} kWh • {dayData.summary.solarOffsetPercent}% Solar Offset
                        </div>
                      </div>
                      <span className="font-mono text-emerald-400 font-bold">Optimal</span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-900/80 border border-white/[0.08] flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white">Hostels & Canteen Induction</div>
                        <div className="text-slate-200">
                          {Math.round(dayData.summary.energyTodayKWh * 0.39)} kWh • In normal range
                        </div>
                      </div>
                      <span className="font-mono text-slate-200 font-bold">In Target</span>
                    </div>
                  </div>
                )}

                {selectedTile === 'water' && (
                  <div className="space-y-2 text-xs">
                    <div className={`p-3 rounded-xl border flex items-center justify-between ${
                      dayData.summary.waterLeakActive
                        ? 'bg-rose-950/40 border-rose-500/50'
                        : 'bg-slate-900/80 border-white/[0.08]'
                    }`}>
                      <div>
                        <div className="font-bold text-white">Hostel B (West Wing Shaft)</div>
                        <div className="text-slate-100">
                          {dayData.summary.waterLeakActive
                            ? `Continuous ${dayData.summary.waterLeakFlowLPM} LPM flow recorded between 02-05 AM`
                            : 'Normal nocturnal flow baseline (8-12 LPM)'}
                        </div>
                      </div>
                      <span className={`font-mono font-bold ${dayData.summary.waterLeakActive ? 'text-rose-400' : 'text-emerald-400'}`}>
                        {dayData.summary.waterLeakActive ? `${dayData.summary.waterLeakFlowLPM} LPM Leak (+42%)` : 'Nominal'}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-900/80 border border-white/[0.08] flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white">Central STP Recycled Output</div>
                        <div className="text-slate-200">{dayData.summary.greywaterKL} kL diverted for horticulture</div>
                      </div>
                      <span className="font-mono text-emerald-400 font-bold">
                        Active {dayData.summary.greywaterOffsetPercent}%
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-900/80 border border-white/[0.08] flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white">Hostel A & Academic A Sump</div>
                        <div className="text-slate-200">Storage capacity 450 kL • Pressure 3.2 bar</div>
                      </div>
                      <span className="font-mono text-slate-200 font-bold">Healthy</span>
                    </div>
                  </div>
                )}

                {selectedTile === 'waste' && (
                  <div className="space-y-2 text-xs">
                    <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-500/50 flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white">Canteen Wet Station 1 (BIN-CAN-01)</div>
                        <div className="text-slate-100">
                          Fill level: {Math.min(94, dayData.summary.wasteAvgFill + 14)}% • Rapid surge during lunch
                        </div>
                      </div>
                      <span className="font-mono text-rose-400 font-bold">
                        {dayData.summary.wasteBinsAtRisk > 0 ? `~${dayData.summary.wasteOverflowEtaHours}h to Overflow (95%)` : 'Clear'}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-900/80 border border-white/[0.08] flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white">Academic Block A & Library Bins</div>
                        <div className="text-slate-200">Paper & Dry recyclables • 42% average fill</div>
                      </div>
                      <span className="font-mono text-emerald-400 font-bold">Normal</span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-900/80 border border-white/[0.08] flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white">Campus Biogas Digester Unit #1</div>
                        <div className="text-slate-200">Processing {dayData.summary.wasteDivertedKg} kg organic scraps daily</div>
                      </div>
                      <span className="font-mono text-emerald-400 font-bold">18.4 m³ Gas</span>
                    </div>
                  </div>
                )}

                {selectedTile === 'air' && (
                  <div className="space-y-2 text-xs">
                    <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-500/40 flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white">Main Gate Delivery Depot</div>
                        <div className="text-slate-200">Peak morning bus & transit queue • CO₂ {dayData.summary.airPeakCO2} ppm</div>
                      </div>
                      <span className="font-mono text-amber-300 font-bold">
                        {dayData.summary.airPeakPM25} µg/m³
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-900/80 border border-white/[0.08] flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white">Academic Block Quadrangle</div>
                        <div className="text-slate-200">Sensor AQI-01 • Dense Neem canopy • CO₂ {dayData.summary.airAvgCO2} ppm</div>
                      </div>
                      <span className="font-mono text-emerald-400 font-bold">
                        {Math.round(dayData.summary.airAvgPM25 * 0.6)} µg/m³ (Good)
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-900/80 border border-white/[0.08] flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white">Hostels & Sports Grounds</div>
                        <div className="text-slate-200">Sensor AQI-04 • Favorable wind dispersion</div>
                      </div>
                      <span className="font-mono text-emerald-400 font-bold">
                        {dayData.summary.airAvgPM25} µg/m³
                      </span>
                    </div>
                  </div>
                )}

                {selectedTile === 'traffic' && (
                  <div className="space-y-2 text-xs">
                    <div className="p-3 rounded-xl bg-slate-900/80 border border-cyan-500/30 flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white">Main Gate Entrance (North)</div>
                        <div className="text-slate-200">ANPR boom barriers • {dayData.trafficDomain.entriesToday} Inbound / {dayData.trafficDomain.exitsToday} Outbound</div>
                      </div>
                      <span className="font-mono text-cyan-300 font-bold">{dayData.trafficDomain.avgWaitTimeMinutes} min wait</span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-900/80 border border-white/[0.08] flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white">South Gate & Logistics Road</div>
                        <div className="text-slate-200">Heavy delivery & canteen supply vehicle turnstiles</div>
                      </div>
                      <span className="font-mono text-emerald-400 font-bold">Flow Nominal</span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-900/80 border border-white/[0.08] flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white">Campus Transit Loop</div>
                        <div className="text-slate-200">Scheduled EV electric shuttle buses operating</div>
                      </div>
                      <span className="font-mono text-emerald-400 font-bold">On Schedule</span>
                    </div>
                  </div>
                )}

                {selectedTile === 'parking' && (
                  <div className="space-y-2 text-xs">
                    <div className="p-3 rounded-xl bg-slate-900/80 border border-purple-500/30 flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white">Staff & Faculty Reserved Bay</div>
                        <div className="text-slate-200">Inductive loop sensors • {dayData.parkingDomain.staffOccupancyPercent}% occupancy</div>
                      </div>
                      <span className="font-mono text-purple-300 font-bold">Loop Active</span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-900/80 border border-white/[0.08] flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white">Student & Scholar Main Lot</div>
                        <div className="text-slate-200">{dayData.parkingDomain.studentOccupancyPercent}% occupancy • Automated ticketing</div>
                      </div>
                      <span className="font-mono text-emerald-400 font-bold">{dayData.parkingDomain.availableSpaces} open</span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-900/80 border border-white/[0.08] flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white">EV Solar Canopy Charging</div>
                        <div className="text-slate-200">12 Level-2 EV charging bays powered by solar PV</div>
                      </div>
                      <span className="font-mono text-emerald-400 font-bold">100% Uptime</span>
                    </div>
                  </div>
                )}

                {selectedTile === 'equipment' && (
                  <div className="space-y-2 text-xs">
                    <div className={`p-3 rounded-xl border flex items-center justify-between ${
                      dayData.equipmentDomain.attentionCount > 0
                        ? 'bg-amber-950/40 border-amber-500/50'
                        : 'bg-slate-900/80 border-white/[0.08]'
                    }`}>
                      <div>
                        <div className="font-bold text-white">Chiller AHU-01 (Academic Block A)</div>
                        <div className="text-slate-200">VRF system • Setback surveillance active</div>
                      </div>
                      <span className={`font-mono font-bold ${dayData.equipmentDomain.attentionCount > 0 ? 'text-amber-300' : 'text-emerald-400'}`}>
                        {dayData.equipmentDomain.attentionCount > 0 ? '72% (Watch)' : '94% (Optimal)'}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-900/80 border border-white/[0.08] flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white">Chilled Water Pump CP-04</div>
                        <div className="text-slate-200">Utility Area • 62% operating load • 94% health</div>
                      </div>
                      <span className="font-mono text-emerald-400 font-bold">Optimal</span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-900/80 border border-white/[0.08] flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white">Rooftop Solar String Inverters</div>
                        <div className="text-slate-200">Academic Block B • Efficiency 97.4% • 96% health</div>
                      </div>
                      <span className="font-mono text-emerald-400 font-bold">Nominal</span>
                    </div>
                  </div>
                )}

                {selectedTile === 'safety' && (
                  <div className="space-y-2 text-xs">
                    <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/50 flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white">Laboratory Block Fume Hood #4</div>
                        <div className="text-slate-200">Exhaust differential pressure alarm below 0.4 m/s</div>
                      </div>
                      <span className="font-mono text-rose-400 font-bold">Investigating</span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-900/80 border border-white/[0.08] flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white">Utility Area Transformer #2</div>
                        <div className="text-slate-200">Secondary lug thermal scan (62°C) torqued & verified</div>
                      </div>
                      <span className="font-mono text-emerald-400 font-bold">Resolved</span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-900/80 border border-white/[0.08] flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white">Main Gate Pedestrian Transit</div>
                        <div className="text-slate-200">Bus arrival queue safely cleared with aux gate</div>
                      </div>
                      <span className="font-mono text-emerald-400 font-bold">Resolved</span>
                    </div>
                  </div>
                )}

                {selectedTile === 'emissions' && (
                  <div className="space-y-2 text-xs">
                    <div className="p-3 rounded-xl bg-slate-900/80 border border-teal-500/30 flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white">Scope 2 Grid Electricity Carbon</div>
                        <div className="text-slate-200">Calculated with CEA emission factor 0.82 kg/kWh</div>
                      </div>
                      <span className="font-mono text-teal-300 font-bold">{dayData.emissionsDomain.todayTonsCO2} Tons</span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-900/80 border border-white/[0.08] flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white">Solar PV Decarbonization</div>
                        <div className="text-slate-200">{dayData.summary.solarGeneratedKWh.toLocaleString()} kWh generated cleanly today</div>
                      </div>
                      <span className="font-mono text-emerald-400 font-bold">-{dayData.emissionsDomain.solarAvoidedKgCO2} kg CO₂</span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-900/80 border border-white/[0.08] flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white">Net Zero Trajectory</div>
                        <div className="text-slate-200">{dayData.emissionsDomain.monthlyTrend}</div>
                      </div>
                      <span className="font-mono text-emerald-400 font-bold">Pacing Target</span>
                    </div>
                  </div>
                )}

                {selectedTile === 'climate' && (
                  <div className="space-y-2 text-xs">
                    <div className="p-3 rounded-xl bg-slate-900/80 border border-orange-500/30 flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white">Campus Quadrangle Weather Station</div>
                        <div className="text-slate-200">Ambient {dayData.climateDomain.temperatureC}°C • {dayData.climateDomain.humidityPercent}% RH</div>
                      </div>
                      <span className="font-mono text-orange-300 font-bold">36°C Heat Index</span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-900/80 border border-white/[0.08] flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white">Wind & Dispersion Model</div>
                        <div className="text-slate-200">{dayData.climateDomain.windKmH} km/h East breeze • Favorable pollutant clearing</div>
                      </div>
                      <span className="font-mono text-emerald-400 font-bold">Good Dispersion</span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-900/80 border border-white/[0.08] flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white">HVAC Cooling Impact</div>
                        <div className="text-slate-200">{dayData.climateDomain.facilityImpactNotice}</div>
                      </div>
                      <span className="font-mono text-amber-300 font-bold">+14% Load</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Explainable Diagnosis */}
              <div className="mt-6 p-4 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-xs space-y-2">
                <div className="font-bold text-white flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Explainable Root Cause Telemetry</span>
                </div>
                <p className="text-slate-200 leading-relaxed">
                  {selectedTile === 'water' &&
                    (dayData.summary.waterLeakActive
                      ? `Hostel B water use is 42% above its normal baseline. Acoustic sensors logged continuous ${dayData.summary.waterLeakFlowLPM} LPM midnight draw. This may indicate leakage or abnormal consumption. Inspect plumbing within 24 hours.`
                      : `All acoustic and ultrasonic sensors are operating within expected baselines. No anomalous overnight water draw detected on this date.`)}
                  {selectedTile === 'energy' &&
                    (dayData.isWeekend
                      ? `Weekend chiller schedule is active. Core academic blocks are in economy setback mode, conserving ~1,400 kWh compared to weekday baselines.`
                      : `Academic Block A nocturnal chiller baseline is +26% above standby (${dayData.summary.energyNighttimeKWh} kWh excess). Setback to 26°C recommended.`)}
                  {selectedTile === 'waste' &&
                    `Canteen Smart Bin BIN-CAN-01 fill level is elevated (${Math.min(94, dayData.summary.wasteAvgFill + 14)}%). Urgent threshold is 85%; overflow predicted within ${dayData.summary.wasteOverflowEtaHours} hours without cart dispatch.`}
                  {selectedTile === 'air' &&
                    `Campus average PM2.5 is ${dayData.summary.airAvgPM25} µg/m³ (${dayData.summary.airAQICategory}). Main Gate peaked at ${dayData.summary.airPeakPM25} µg/m³, crossing the ${dayData.summary.airSafeThresholdPM25} µg/m³ safe threshold.`}
                  {selectedTile === 'traffic' &&
                    `Campus transit telemetry logged ${dayData.trafficDomain.vehiclesToday} vehicles today with ${dayData.trafficDomain.entriesToday} entries and ${dayData.trafficDomain.exitsToday} exits. Peak corridor flow observed during ${dayData.trafficDomain.peakPeriod} with average gate dwell time of ${dayData.trafficDomain.avgWaitTimeMinutes} minutes.`}
                  {selectedTile === 'parking' &&
                    `${dayData.parkingDomain.occupiedSpaces} of ${dayData.parkingDomain.totalSpaces} total parking bays currently occupied (${dayData.parkingDomain.occupancyPercent}%). ${dayData.parkingDomain.availableSpaces} open bays available. EV charging canopy operating at full availability.`}
                  {selectedTile === 'equipment' &&
                    `${dayData.equipmentDomain.healthyCount} of ${dayData.equipmentDomain.totalAssets} monitored electro-mechanical machines operating with optimal reliability (average health score: ${dayData.equipmentDomain.avgHealthScore}%). ${dayData.equipmentDomain.maintenanceDueCount} predictive work-orders scheduled.`}
                  {selectedTile === 'safety' &&
                    `EHS Sentinel monitoring ${dayData.safetyDomain.activeIncidentsCount} active issue: Laboratory Block Fume Hood #4 differential pressure alarm. 2 earlier alerts in Utility Area and Main Gate successfully resolved.`}
                  {selectedTile === 'emissions' &&
                    `Today's net Scope 2 carbon footprint is ${dayData.emissionsDomain.todayTonsCO2} Tons CO₂ eq. Clean rooftop solar arrays avoided ${dayData.emissionsDomain.solarAvoidedKgCO2} kg CO₂ emissions. Monthly trend shows ${dayData.emissionsDomain.monthlyTrend}.`}
                  {selectedTile === 'climate' &&
                    `Ambient conditions at ${dayData.climateDomain.temperatureC}°C, ${dayData.climateDomain.humidityPercent}% RH, ${dayData.climateDomain.windKmH} km/h wind. Heat Index: ${dayData.climateDomain.heatIndex}. ${dayData.climateDomain.facilityImpactNotice}`}
                </p>
              </div>
            </div>

            {/* Quick Action Control Button */}
            <div className="pt-6 border-t border-white/[0.08] mt-6">
              <button
                onClick={() => setPanelActionDone(true)}
                disabled={panelActionDone}
                className={`w-full py-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-all shadow-lg ${
                  panelActionDone
                    ? 'bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 cursor-default'
                    : 'bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white shadow-blue-500/25'
                }`}
              >
                {panelActionDone ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Control Protocol Executed Successfully</span>
                  </>
                ) : (
                  <>
                    <Wrench className="w-4 h-4 text-cyan-300" />
                    <span>
                      {selectedTile === 'water'
                        ? 'Remote Throttle Valve B-2 (50%)'
                        : selectedTile === 'energy'
                        ? 'Apply Night Chiller Setback (26°C)'
                        : selectedTile === 'waste'
                        ? 'Dispatch Biogas Waste Cart #2'
                        : selectedTile === 'air'
                        ? 'Trigger Boundary Water Misting'
                        : selectedTile === 'traffic'
                        ? 'Activate Auxiliary Gate 2 & ANPR Priority'
                        : selectedTile === 'parking'
                        ? 'Sync Digital Bay Guidance Signboards'
                        : selectedTile === 'equipment'
                        ? 'Dispatch Preventive Work-Order to Crew'
                        : selectedTile === 'safety'
                        ? 'Acknowledge Safety Alarm & Notify EHS Lead'
                        : selectedTile === 'emissions'
                        ? 'Engage Clean Solar Peak Shaving'
                        : 'Apply Automated Chiller Weather Trim'}
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 10 Operational Sub-Tabs Detail Popup Page Modal */}
      {popupMetric && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex justify-center items-start p-2 sm:p-4 md:p-6 overflow-y-auto animate-fade-in"
          onClick={() => setPopupMetric(null)}
        >
          <div
            className="w-full max-w-6xl bg-[#0D1D34] border border-[#183957] rounded-2xl sm:rounded-3xl shadow-[0_24px_70px_rgba(7,20,38,0.9),0_0_25px_rgba(34,211,238,0.08)] overflow-hidden flex flex-col my-2 sm:my-4 relative max-h-[92vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Sticky Top Header */}
            <div className="flex items-center justify-between px-4 sm:px-6 py-3 bg-[#10233D] border-b border-[#183957] shrink-0">
              <div className="flex items-center gap-2.5 sm:gap-3 flex-wrap">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                <div className="flex items-center gap-2">
                  <span className="text-xs sm:text-sm font-extrabold text-[#F8FAFC] tracking-wide">
                    Live Monitor Telemetry
                  </span>
                  <span className="text-[#64748B]">•</span>
                  <span className="text-xs sm:text-sm font-bold text-[#22D3EE] flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5" />
                    <span>{dayData.campusName}</span>
                  </span>
                </div>
                <span className="hidden sm:inline-flex px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#22D3EE]/10 text-[#22D3EE] border border-[#22D3EE]/30">
                  Live Stream
                </span>
                <span className="text-[10px] sm:text-[11px] font-mono text-[#94A3B8] hidden md:inline">
                  Updated: {lastUpdatedTime}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPopupMetric(null)}
                  className="px-3.5 py-1.5 rounded-xl bg-[#0D1D34] hover:bg-[#122945] text-[#F8FAFC] border border-[#183957] hover:border-[#22D3EE]/50 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm hover:scale-105 active:scale-95"
                  title="Close popup & return to Live Monitor"
                >
                  <X className="w-4 h-4 text-[#22D3EE]" />
                  <span>Close Popup</span>
                </button>
              </div>
            </div>

            {/* Modal Body: Complete Detail Page with 5 Core Systems */}
            <div className="p-3 sm:p-5 md:p-6 overflow-y-auto flex-1 overscroll-contain">
              <CampusHealthDetailView
                metricId={popupMetric}
                onBack={() => setPopupMetric(null)}
                onSelectMetric={(id) => setPopupMetric(id)}
                isModal={true}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
