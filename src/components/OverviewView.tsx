import React, { useState, useEffect, useMemo } from 'react';
import {
  Award,
  Zap,
  Droplets,
  Trash2,
  Activity,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle2,
  Clock,
  Sparkles,
  MapPin,
  TrendingDown,
  Wrench,
  Send,
  ChevronRight,
  ShieldAlert,
  Flame,
  Radio,
  Sliders,
  Calendar,
  Wind,
  Leaf,
  Sun,
  Car,
  CircleParking,
  Cpu,
  Factory,
  CloudSun,
  Layers,
} from 'lucide-react';
import { ActivePage } from './HeaderNav';
import { useSensorData } from '../context/SensorDataContext';
import { HealthMetricId } from '../types';

interface OverviewViewProps {
  onNavigate: (page: ActivePage, metricId?: HealthMetricId) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({ onNavigate }) => {
  const {
    dayData,
    isLiveDemo,
    isPaused,
    lastUpdatedTime,
    justUpdated,
    selectedHourIndex,
    setSelectedHourIndex,
  } = useSensorData();

  // Action execution states
  const [executedActions, setExecutedActions] = useState<Record<string, boolean>>({});

  // Hover state for 24-hour chart
  const [hoveredPointIndex, setHoveredPointIndex] = useState<number | null>(null);

  // 15-second dynamic progressive Consumption cycle state
  const [consumptionCycle, setConsumptionCycle] = useState<number>(0);
  const [cycleElapsedSec, setCycleElapsedSec] = useState<number>(0);
  const [justUpdatedChart, setJustUpdatedChart] = useState<boolean>(false);

  // Dynamic progressive consumption growth:
  // Dynamically increases smoothly during the first 15 seconds (0–15s).
  // At 15s: generates next progressive cycle baseline and continues increasing smoothly (15–30s, 30–45s...).
  useEffect(() => {
    if (isPaused) return;

    const timer = setInterval(() => {
      setCycleElapsedSec((prev) => {
        if (prev + 1 >= 15) {
          setConsumptionCycle((c) => c + 1);
          setJustUpdatedChart(true);
          setTimeout(() => setJustUpdatedChart(false), 1400);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isPaused]);

  // Overall progressive boost value in kW: realistic, smooth progression without random jumps
  const cycleProgressiveOffset = useMemo(() => {
    const cycleBase = consumptionCycle * 1.6;
    const inCycle = (cycleElapsedSec / 15) * 1.6;
    return +(cycleBase + inCycle).toFixed(1);
  }, [consumptionCycle, cycleElapsedSec]);

  const toggleAction = (id: string) => {
    setExecutedActions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Full 24-hour dataset (00:00 to 23:00) with Supply, dynamic progressive Consumption, and Rooftop Solar
  const energyTrendData = React.useMemo(() => {
    let runningMaxDemand = 0;
    return dayData.hourlyData.map((d, i) => {
      const progressiveBaseLoad = i === 0 ? d.load : Math.max(+(runningMaxDemand + 0.5).toFixed(1), d.load);
      runningMaxDemand = progressiveBaseLoad;

      // Realistic Supply: Combined grid feeder capacity & available solar dispatch with safe operational headroom
      const solarBoost = d.solar > 0 ? +(d.solar * 0.35).toFixed(1) : 0;
      const baseSupplyKW = Math.max(340, +(progressiveBaseLoad * 1.14 + solarBoost + 14).toFixed(1));

      // Dynamic Progressive Consumption: smoothly lifts throughout each 15s window and across cycles
      const hourWeight = 0.85 + (i / 23) * 0.35;
      const dynamicBoost = +(cycleProgressiveOffset * hourWeight).toFixed(1);
      const dynamicConsumptionKW = +(progressiveBaseLoad + dynamicBoost).toFixed(1);

      return {
        ...d,
        supply: baseSupplyKW,
        consumption: dynamicConsumptionKW,
        load: dynamicConsumptionKW, // preserve compatibility
        netLoad: Math.max(0, +(dynamicConsumptionKW - d.solar).toFixed(1)),
      };
    });
  }, [dayData.hourlyData, cycleProgressiveOffset]);

  // Compute dynamic SVG coordinates based on hourNum across 24h
  const maxScale = Math.max(
    680,
    ...energyTrendData.map((d) => Math.max(d.supply, d.consumption, d.solar))
  );
  const getX = (i: number) => {
    const hourVal = energyTrendData[i]?.hourNum ?? i;
    return (hourVal / 23) * 560;
  };
  const lastX = energyTrendData.length > 0 ? getX(energyTrendData.length - 1) : 560;
  const getY = (val: number) => 170 - Math.min(160, (val / maxScale) * 155);

  const solarPointsStr = energyTrendData.map((d, i) => `${getX(i).toFixed(1)},${getY(d.solar).toFixed(1)}`).join(' ');
  const solarPolygonStr = `0,170 ${solarPointsStr} ${lastX.toFixed(1)},170`;

  const supplyPointsStr = energyTrendData.map((d, i) => `${getX(i).toFixed(1)},${getY(d.supply).toFixed(1)}`).join(' ');
  const supplyPolygonStr = `0,170 ${supplyPointsStr} ${lastX.toFixed(1)},170`;

  const consumptionPointsStr = energyTrendData.map((d, i) => `${getX(i).toFixed(1)},${getY(d.consumption).toFixed(1)}`).join(' ');
  const consumptionPolygonStr = `0,170 ${consumptionPointsStr} ${lastX.toFixed(1)},170`;

  // Live Present Time Coordinate for real-time cursor
  const currentLiveHourFloat = useMemo(() => {
    const n = new Date();
    return n.getHours() + n.getMinutes() / 60 + n.getSeconds() / 3600;
  }, [dayData]);
  const liveOverviewX = Math.min(560, Math.max(0, (currentLiveHourFloat / 23) * 560));

  // Active inspected hour in historical mode or hover in live mode
  const safeHourIndex = Math.min(Math.max(0, selectedHourIndex), Math.max(0, energyTrendData.length - 1));
  const activeHourData =
    hoveredPointIndex !== null
      ? energyTrendData[hoveredPointIndex]
      : energyTrendData[safeHourIndex] || energyTrendData[0];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Top Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-300/70">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {dayData.campusName} Facility Overview
          </h1>
          <p className="text-xs sm:text-sm text-slate-700 mt-1 flex items-center flex-wrap gap-1.5 font-medium">
            <span className="font-bold text-slate-900">{dayData.formattedLongDate}</span>
            <span>•</span>
            <span className="text-blue-700 font-mono text-[11px] font-bold">
              Updated: {lastUpdatedTime}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          <button
            onClick={() => onNavigate('ai-actions')}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white shadow-lg shadow-blue-600/25 flex items-center gap-2 cursor-pointer transition-all hover:scale-[1.02]"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-200" />
            <span>Review {dayData.summary.activeRisksCount} AI Action Cards</span>
          </button>
        </div>
      </div>

      {/* Four Compact KPI Cards with semantic color system & high-contrast card glow */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Sustainability Score — Emerald/Teal/Mint Palette */}
        <div
          onClick={() => onNavigate('reports')}
          style={{ animationDelay: '0.05s' }}
          className={`group relative rounded-[22px] p-5.5 bg-gradient-to-br from-emerald-950/95 via-[#06161F] to-[#030D14] border shadow-2xl shadow-black/60 hover:-translate-y-1 hover:shadow-2xl transition-all duration-300 cursor-pointer backdrop-blur-xl animate-card-entrance hover-glow-score ${
            justUpdated
              ? 'border-emerald-400 shadow-emerald-500/30 ring-1 ring-emerald-400'
              : 'border-emerald-500/50 hover:border-emerald-400/90'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-[#6EE7B7] uppercase tracking-wider">
              Sustainability Score
            </span>
            {/* Score Ring with Leaf Icon */}
            <div className="relative w-9 h-9 flex items-center justify-center group-hover:scale-110 transition-transform">
              <svg className="w-9 h-9 -rotate-90" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="15" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="3" />
                <circle
                  cx="18"
                  cy="18"
                  r="15"
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="3.5"
                  strokeDasharray="94.2"
                  strokeDashoffset={94.2 - (94.2 * Math.min(100, Math.max(0, dayData.summary.sustainabilityScore))) / 100}
                  strokeLinecap="round"
                />
              </svg>
              <Leaf className="w-4 h-4 text-[#6EE7B7] absolute" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-3.5xl sm:text-4xl font-black font-mono tracking-tight text-white transition-all">
              {dayData.summary.sustainabilityScore}
            </span>
            <span className="text-xs text-[#6EE7B7] font-bold">/ 100</span>
          </div>
          <div className="mt-2.5 flex items-center justify-between text-[11px]">
            <span className="text-[#34D399] font-bold flex items-center gap-0.5">
              <ArrowUpRight className="w-3.5 h-3.5 text-[#34D399]" />
              {dayData.summary.scoreDelta}
            </span>
            <span className="border border-[#22D3EE]/30 text-[#22D3EE] bg-[#22D3EE]/10 px-2.5 py-0.5 rounded text-[10px] font-mono font-bold">
              Target: 85 ({dayData.summary.grade})
            </span>
          </div>
        </div>

        {/* 2. Energy Demand — Solar Gold/Orange Palette */}
        <div
          onClick={() => onNavigate('monitor')}
          style={{ animationDelay: '0.1s' }}
          className={`group relative rounded-[22px] p-5.5 bg-gradient-to-br from-amber-950/95 via-[#1A1105] to-[#0A101C] border shadow-2xl shadow-black/60 hover:-translate-y-1 hover:shadow-2xl transition-all duration-300 cursor-pointer backdrop-blur-xl animate-card-entrance hover-glow-energy ${
            justUpdated
              ? 'border-amber-400 shadow-amber-500/30 ring-1 ring-amber-400'
              : 'border-amber-500/50 hover:border-amber-400/90'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-[#FDE047] uppercase tracking-wider">
              Energy Demand
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/50 flex items-center justify-center text-[#F59E0B] group-hover:scale-110 transition-transform shadow-[0_0_12px_rgba(245,158,11,0.3)]">
              <Zap className="w-4 h-4 text-[#FDE047]" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="text-3.5xl sm:text-4xl font-black font-mono tracking-tight text-white transition-all">
              {dayData.summary.energyTodayKWh.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
            </span>
            <span className="text-xs text-[#FDE047] font-bold">kWh</span>
            {dayData.summary.energyLiveAddedKWh > 0 && (
              <span className="text-[10px] font-mono font-black text-amber-200 bg-amber-500/35 border border-amber-400/70 px-1.5 py-0.5 rounded animate-pulse">
                +{dayData.summary.energyLiveAddedKWh.toFixed(1)} kWh
              </span>
            )}
          </div>

          {/* Dynamic Energy Mini Sparkline */}
          <div className="my-1.5 h-3 flex items-center">
            <svg className="w-full h-3 overflow-visible" viewBox="0 0 100 12">
              <polyline
                fill="none"
                stroke="#FBBF24"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                points="0,10 15,9 30,7 45,3 60,2 75,5 90,8 100,9"
              />
            </svg>
          </div>

          <div className="mt-1 flex items-center justify-between text-[11px]">
            <span className="text-[#38BDF8] font-semibold flex items-center gap-1">
              <Sun className="w-3.5 h-3.5 text-[#38BDF8]" />
              <span>{dayData.summary.solarOffsetPercent}% Clean Offset</span>
            </span>
            <span className="text-slate-100 font-mono text-[10px] font-bold">
              {dayData.summary.solarGeneratedKWh.toLocaleString()} kWh Solar
            </span>
          </div>
        </div>

        {/* 3. Water Telemetry — Forest Blue/Aqua Palette */}
        <div
          onClick={() => onNavigate('monitor')}
          style={{ animationDelay: '0.15s' }}
          className={`group relative rounded-[22px] p-5.5 shadow-2xl shadow-black/60 hover:-translate-y-1 hover:shadow-2xl transition-all duration-300 cursor-pointer backdrop-blur-xl animate-card-entrance hover-glow-water ${
            dayData.summary.waterLeakActive
              ? 'bg-gradient-to-br from-rose-950/95 via-[#1D0814] to-[#0A0714] border border-rose-500/70 hover:border-rose-400 shadow-rose-500/30 ring-1 ring-rose-500'
              : 'bg-gradient-to-br from-[#0B3944]/95 via-[#061824] to-[#030E17] border border-teal-500/50 hover:border-cyan-400/90'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span
              className={`text-xs font-bold uppercase tracking-wider ${
                dayData.summary.waterLeakActive ? 'text-rose-300' : 'text-[#22D3EE]'
              }`}
            >
              Water Telemetry
            </span>
            <div
              className={`w-9 h-9 rounded-xl border flex items-center justify-center group-hover:scale-110 transition-transform ${
                dayData.summary.waterLeakActive
                  ? 'bg-rose-500/25 border-rose-500/50 text-[#FB7185] shadow-[0_0_12px_rgba(251,113,133,0.4)]'
                  : 'bg-cyan-500/20 border-cyan-500/50 text-[#22D3EE] shadow-[0_0_12px_rgba(34,211,238,0.3)]'
              }`}
            >
              <Droplets className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="text-2xl sm:text-3xl font-black tracking-tight text-white transition-all font-mono">
              {dayData.summary.waterTodayL.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} L
            </span>
            <span
              className={`text-[10px] px-2 py-0.5 rounded font-black uppercase border ${
                dayData.summary.waterLeakActive
                  ? 'bg-rose-500/30 text-rose-200 border-rose-500/70'
                  : 'bg-teal-500/30 text-cyan-200 border-teal-400/60'
              }`}
            >
              {dayData.summary.waterLeakActive ? 'Leak Warning' : 'Nominal'}
            </span>
            {dayData.summary.waterLiveAddedL > 0 && (
              <span className="text-[10px] font-mono font-bold text-cyan-200 bg-cyan-500/30 border border-cyan-400/70 px-1.5 py-0.5 rounded animate-pulse">
                +{dayData.summary.waterLiveAddedL.toFixed(1)} L
              </span>
            )}
          </div>

          {/* Animated Mini-Flow Line */}
          <div className="my-1.5 h-3 overflow-hidden">
            <svg className="w-full h-3 overflow-hidden">
              <path
                d="M 0,6 Q 25,1 50,6 T 100,6 T 150,6 T 200,6 T 250,6 T 300,6"
                fill="none"
                stroke={dayData.summary.waterLeakActive ? '#FB7185' : '#22D3EE'}
                strokeWidth="2.2"
                className="animate-water-wave"
              />
            </svg>
          </div>

          <div className="mt-1 flex items-center justify-between text-[11px]">
            {dayData.summary.waterLeakActive ? (
              <>
                <span className="text-rose-300 font-bold flex items-center gap-0.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                  {dayData.summary.waterLeakFlowLPM} LPM Continuous Draw
                </span>
                <span className="text-rose-200 font-mono text-[10px] font-bold">~18,000 L/wk</span>
              </>
            ) : (
              <>
                <span className="text-cyan-200 font-semibold flex items-center gap-0.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
                  STP Greywater: {dayData.summary.greywaterKL} kL
                </span>
                <span className="text-slate-100 font-mono text-[10px] font-bold">
                  {dayData.summary.greywaterOffsetPercent}% Recycled
                </span>
              </>
            )}
          </div>
        </div>

        {/* 4. Active Anomaly Warnings — Indigo/Coral/Pulse */}
        <div
          onClick={() => onNavigate('ai-actions')}
          style={{ animationDelay: '0.2s' }}
          className={`group relative rounded-[22px] p-5.5 bg-gradient-to-br from-violet-950/95 via-[#180824] to-[#0A0614] border shadow-2xl shadow-black/60 hover:-translate-y-1 hover:shadow-2xl transition-all duration-300 cursor-pointer backdrop-blur-xl animate-card-entrance ${
            dayData.summary.waterLeakActive
              ? 'border-rose-500/80 shadow-rose-500/30 ring-1 ring-rose-500/70 animate-pulse'
              : 'border-violet-500/50 hover:border-violet-400/90 hover:shadow-violet-500/25'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-violet-200 uppercase tracking-wider">
              Anomalies Flagged
            </span>
            <div className="w-9 h-9 rounded-xl bg-violet-500/20 border border-violet-500/50 flex items-center justify-center text-violet-300 group-hover:scale-110 transition-transform shadow-[0_0_12px_rgba(139,92,246,0.3)]">
              <Radio className="w-4 h-4 text-violet-300" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-3.5xl sm:text-4xl font-black font-mono tracking-tight text-white transition-all">
              {dayData.summary.activeRisksCount}
            </span>
            <span className="text-xs text-slate-100 font-bold">Zones Flagged</span>
          </div>

          <div className="my-1.5 flex items-center gap-1.5 text-xs">
            <span className="text-xs font-black text-rose-200 bg-rose-500/30 border border-rose-500/60 px-2 py-0.5 rounded">
              {dayData.summary.waterLeakActive ? '1 Urgent' : '0 Urgent'}
            </span>
            <span className="text-xs font-black text-amber-200 bg-amber-500/30 border border-amber-500/60 px-2 py-0.5 rounded">
              {dayData.summary.activeRisksCount - (dayData.summary.waterLeakActive ? 1 : 0)} Watch
            </span>
          </div>

          <div className="mt-1 flex items-center justify-between text-[11px]">
            <span className="text-slate-200 font-medium">Autonomous Sentinel</span>
            <span className="text-violet-300 group-hover:text-violet-200 font-bold flex items-center gap-0.5">
              <span>View Actions</span>
              <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </div>
        </div>
      </div>

      {/* Main Section: Campus Health & 24-Hour Energy vs Solar Line Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Campus Health Multi-Pillar Circular Progress */}
        <div className="lg:col-span-5 rounded-[22px] p-6 bg-[#070F22] border border-slate-700/80 shadow-2xl shadow-black/60 backdrop-blur-2xl flex flex-col justify-between hover:border-slate-500/80 transition-all">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                  <span>Campus Health Index</span>
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                </h3>
                <p className="text-xs text-slate-200 font-medium">
                  Real-time composite index across 4 sustainability pillars
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-black font-mono uppercase bg-emerald-500/25 text-[#6EE7B7] border border-emerald-500/60 shadow-sm">
                {dayData.summary.sustainabilityScore >= 80 ? 'Optimal Condition' : 'Attention Needed'}
              </span>
            </div>

            {/* Circular Progress Gauge with Orbit Ring and 4 Semantic Color Segments */}
            <div className="flex flex-col items-center justify-center my-4 py-2 relative">
              <svg className="w-48 h-48 transform -rotate-90 overflow-visible" viewBox="0 0 180 180">
                {/* Thin Gold Orbit Ring with Animated Glowing Particle */}
                <circle
                  cx="90"
                  cy="90"
                  r="82"
                  fill="none"
                  stroke="#EAB308"
                  strokeWidth="1.25"
                  strokeDasharray="4 6"
                  strokeOpacity="0.6"
                />
                <g className="animate-orbit-ring" style={{ transformOrigin: '90px 90px' }}>
                  <circle cx="90" cy="8" r="4.5" fill="#FDE047" className="shadow-[0_0_10px_#FDE047]" />
                </g>

                {/* Background Ring */}
                <circle cx="90" cy="90" r="64" stroke="#162544" strokeWidth="13" fill="transparent" />

                {/* 4 Colored Pillar Progress Segments (Clickable) */}
                {/* Energy Segment: Solar Gold #F59E0B */}
                <circle
                  cx="90"
                  cy="90"
                  r="64"
                  stroke="#F59E0B"
                  strokeWidth="13"
                  strokeDasharray="95 307"
                  strokeDashoffset="0"
                  strokeLinecap="round"
                  fill="transparent"
                  className="opacity-95 hover:opacity-100 transition-all duration-300 cursor-pointer shadow-lg"
                  onClick={() => onNavigate('campus-health', 'energy')}
                >
                  <title>Energy Efficiency - Click for dedicated analysis</title>
                </circle>
                {/* Water Segment: Aqua #22D3EE */}
                <circle
                  cx="90"
                  cy="90"
                  r="64"
                  stroke={dayData.summary.waterLeakActive ? '#FB7185' : '#22D3EE'}
                  strokeWidth="13"
                  strokeDasharray="95 307"
                  strokeDashoffset="-100"
                  strokeLinecap="round"
                  fill="transparent"
                  className="opacity-95 hover:opacity-100 transition-all duration-300 cursor-pointer"
                  onClick={() => onNavigate('campus-health', 'water')}
                >
                  <title>Water Efficiency - Click for dedicated analysis</title>
                </circle>
                {/* Waste Segment: Leaf Green #22C55E */}
                <circle
                  cx="90"
                  cy="90"
                  r="64"
                  stroke="#22C55E"
                  strokeWidth="13"
                  strokeDasharray="95 307"
                  strokeDashoffset="-200"
                  strokeLinecap="round"
                  fill="transparent"
                  className="opacity-95 hover:opacity-100 transition-all duration-300 cursor-pointer"
                  onClick={() => onNavigate('campus-health', 'waste')}
                >
                  <title>Waste Management - Click for dedicated analysis</title>
                </circle>
                {/* Air / Clean Offset Segment: Indigo #818CF8 */}
                <circle
                  cx="90"
                  cy="90"
                  r="64"
                  stroke="#818CF8"
                  strokeWidth="13"
                  strokeDasharray="95 307"
                  strokeDashoffset="-300"
                  strokeLinecap="round"
                  fill="transparent"
                  className="opacity-95 hover:opacity-100 transition-all duration-300 cursor-pointer"
                  onClick={() => onNavigate('campus-health', 'air')}
                >
                  <title>Air Quality & Clean Offset - Click for dedicated analysis</title>
                </circle>
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-4xl font-black font-mono text-white tracking-tighter">
                  {dayData.summary.sustainabilityScore}
                </span>
                <span className="text-[11px] font-bold text-[#6EE7B7] uppercase tracking-wider">
                  Health Index
                </span>
                <span className="mt-0.5 text-[10px] font-mono font-bold text-[#22D3EE] border border-[#22D3EE]/30 bg-[#22D3EE]/10 px-2 py-0.5 rounded-full">
                  Benchmark: 80+
                </span>
              </div>
            </div>

            {/* Health Breakdown Sub-bars (Clickable with Detailed Navigation) */}
            <div className="space-y-2 pt-1">
              {/* Energy Efficiency: Solar Gold #F59E0B */}
              <div
                onClick={() => onNavigate('campus-health', 'energy')}
                className="p-2 -mx-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.06] hover:border-amber-400/50 transition-all cursor-pointer group"
                title="Click to view full Energy Efficiency detail page"
              >
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-slate-100 flex items-center gap-1.5 font-bold group-hover:text-amber-300">
                    <span className="w-2 h-2 rounded-full bg-[#F59E0B] shadow-[0_0_6px_#F59E0B]" />
                    <span>Energy Efficiency</span>
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono font-black text-[#FDE047]">{dayData.campusHealth.energyEfficiency}%</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-amber-400 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-[#F59E0B] to-[#FDE047] rounded-full transition-all duration-500" style={{ width: `${dayData.campusHealth.energyEfficiency}%` }} />
                </div>
              </div>

              {/* Water Conservation: Forest Blue / Aqua #22D3EE (or Coral #FB7185 if leak) */}
              <div
                onClick={() => onNavigate('campus-health', 'water')}
                className="p-2 -mx-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.06] hover:border-cyan-400/50 transition-all cursor-pointer group"
                title="Click to view full Water Efficiency detail page"
              >
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-slate-100 flex items-center gap-1.5 font-bold group-hover:text-cyan-300">
                    <span className={`w-2 h-2 rounded-full ${dayData.summary.waterLeakActive ? 'bg-[#FB7185] shadow-[0_0_6px_#FB7185]' : 'bg-[#22D3EE] shadow-[0_0_6px_#22D3EE]'}`} />
                    <span>Water Conservation</span>
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className={`font-mono font-black ${dayData.summary.waterLeakActive ? 'text-[#FB7185]' : 'text-[#22D3EE]'}`}>
                      {dayData.campusHealth.waterConservation}%
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-cyan-400 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      dayData.summary.waterLeakActive ? 'bg-gradient-to-r from-[#F43F5E] to-[#FB7185]' : 'bg-gradient-to-r from-[#0D9488] to-[#22D3EE]'
                    }`}
                    style={{ width: `${dayData.campusHealth.waterConservation}%` }}
                  />
                </div>
              </div>

              {/* Waste Diversion: Leaf Green #22C55E & Lime */}
              <div
                onClick={() => onNavigate('campus-health', 'waste')}
                className="p-2 -mx-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.06] hover:border-emerald-400/50 transition-all cursor-pointer group"
                title="Click to view full Waste Management detail page"
              >
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-slate-100 flex items-center gap-1.5 font-bold group-hover:text-emerald-300">
                    <span className="w-2 h-2 rounded-full bg-[#22C55E] shadow-[0_0_6px_#22C55E]" />
                    <span>Waste Diversion</span>
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono font-black text-[#A3E635]">{dayData.campusHealth.wasteDiversion}%</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-emerald-400 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-[#15803D] to-[#22C55E] rounded-full transition-all duration-500" style={{ width: `${dayData.campusHealth.wasteDiversion}%` }} />
                </div>
              </div>

              {/* Clean Solar Offset: Electric Orange #F97316 / Sky Blue #38BDF8 */}
              <div
                onClick={() => onNavigate('campus-health', 'air')}
                className="p-2 -mx-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.06] hover:border-sky-400/50 transition-all cursor-pointer group"
                title="Click to view full Air Quality & Clean Offset detail page"
              >
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-slate-100 flex items-center gap-1.5 font-bold group-hover:text-sky-300">
                    <span className="w-2 h-2 rounded-full bg-[#38BDF8] shadow-[0_0_6px_#38BDF8]" />
                    <span>Clean Solar Offset Index</span>
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono font-black text-[#38BDF8]">{dayData.campusHealth.solarGeneration}%</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-sky-400 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-[#F97316] to-[#38BDF8] rounded-full transition-all duration-500" style={{ width: `${dayData.campusHealth.solarGeneration}%` }} />
                </div>
              </div>
            </div>

            {/* Quick Access Matrix: ALL 10 Campus Health Index Options with high-contrast color grid */}
            <div className="pt-3.5 mt-2.5 border-t border-white/[0.12]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-black text-[#FDE047] uppercase tracking-wider flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-[#F59E0B]" />
                  <span>Campus Health Index Domains</span>
                </span>
                <span className="text-[9.5px] text-[#6EE7B7] font-mono font-bold">10 Active • Click to Inspect</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { id: 'energy' as HealthMetricId, name: 'Energy Efficiency', icon: Zap, color: '#F59E0B', score: `${dayData.campusHealth.energyEfficiency}%` },
                  { id: 'water' as HealthMetricId, name: 'Water Efficiency', icon: Droplets, color: dayData.summary.waterLeakActive ? '#FB7185' : '#22D3EE', score: `${dayData.campusHealth.waterConservation}%` },
                  { id: 'waste' as HealthMetricId, name: 'Waste Management', icon: Trash2, color: '#22C55E', score: `${dayData.campusHealth.wasteDiversion}%` },
                  { id: 'air' as HealthMetricId, name: 'Air Quality', icon: Wind, color: '#818CF8', score: `${Math.max(68, Math.min(94, Math.round(100 - dayData.summary.airAvgPM25 * 0.45)))}%` },
                  { id: 'traffic' as HealthMetricId, name: 'Traffic', icon: Car, color: '#38BDF8', score: dayData.trafficDomain.currentLevel },
                  { id: 'parking' as HealthMetricId, name: 'Parking', icon: CircleParking, color: '#C084FC', score: `${dayData.parkingDomain.occupancyPercent}%` },
                  { id: 'equipment' as HealthMetricId, name: 'Equipment Usage', icon: Cpu, color: '#10B981', score: `${dayData.equipmentDomain.avgHealthScore}%` },
                  { id: 'safety' as HealthMetricId, name: 'Safety', icon: ShieldAlert, color: '#FB7185', score: dayData.safetyDomain.activeIncidentsCount > 0 ? `${dayData.safetyDomain.activeIncidentsCount} Alert` : '100%' },
                  { id: 'emissions' as HealthMetricId, name: 'Emissions', icon: Factory, color: '#34D399', score: `${dayData.emissionsDomain.todayTonsCO2} tCO₂` },
                  { id: 'climate' as HealthMetricId, name: 'Climate', icon: CloudSun, color: '#FBBF24', score: `${dayData.climateDomain.temperatureC}°C` },
                ].map((item) => {
                  const ItemIcon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => onNavigate('campus-health', item.id)}
                      className="p-1.5 px-2.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.12] border border-white/[0.08] hover:border-white/30 transition-all flex items-center justify-between text-left group cursor-pointer shadow-sm"
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        <ItemIcon className="w-3.5 h-3.5 shrink-0" style={{ color: item.color }} />
                        <span className="text-[11px] font-bold text-slate-200 group-hover:text-white truncate">
                          {item.name}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono font-black shrink-0 ml-1" style={{ color: item.color }}>
                        {item.score}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/[0.12] flex items-center justify-between text-xs">
            <span className="text-slate-200 font-medium">NAAC Criterion VII Readiness:</span>
            <span className="font-bold text-[#6EE7B7] font-mono border border-emerald-500/50 bg-emerald-500/20 px-2 py-0.5 rounded">
              {dayData.summary.grade} ({dayData.summary.sustainabilityScore}/100)
            </span>
          </div>
        </div>

        {/* 24-Hour Energy vs Solar Line Chart with Supply, Dynamic Progressive Consumption, & Rooftop Solar */}
        <div className="lg:col-span-7 rounded-[22px] p-6 bg-[#070F22] border border-slate-700/80 shadow-2xl shadow-black/60 backdrop-blur-2xl flex flex-col justify-between hover:border-slate-500/80 transition-all relative">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-base font-bold text-white tracking-tight">
                    Hourly Energy Demand vs. Rooftop Solar
                  </h3>
                  <span className="text-[10px] bg-amber-500/25 text-[#FDE047] border border-amber-500/60 px-2.5 py-0.5 rounded-full font-mono font-bold flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B] animate-pulse" />
                    <span>Consumption: +{cycleProgressiveOffset.toFixed(1)} kW</span>
                  </span>
                  <span className="text-[10px] bg-slate-800 text-cyan-200 border border-cyan-500/50 px-2.5 py-0.5 rounded-full font-mono font-semibold">
                    15s Cycle #{consumptionCycle + 1} ({15 - cycleElapsedSec}s)
                  </span>
                  {(justUpdated || justUpdatedChart) && (
                    <span className="text-[10px] bg-emerald-500/30 text-emerald-200 border border-emerald-500/60 px-2 py-0.5 rounded-full animate-pulse font-mono font-black">
                      ● Consumption Updated
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-200 font-medium">
                  Complete 24-hour profile (12:00 AM – 11:59 PM) for {dayData.formattedDate}
                </p>
              </div>

              {/* Chart Legend displaying Supply, Consumption, and Rooftop Solar */}
              <div className="flex items-center gap-3 text-xs flex-wrap">
                <div className="flex items-center gap-1.5 text-slate-200">
                  <span className="w-3 h-1.5 rounded-full bg-[#10B981] shadow-[0_0_6px_#10B981]"></span>
                  <span className="font-medium text-[#34D399]">Supply (kW)</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-200">
                  <span className="w-3 h-1.5 rounded-full bg-[#F59E0B] shadow-[0_0_6px_#F59E0B]"></span>
                  <span className="font-medium text-[#FDE047]">Consumption (kW)</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-200">
                  <span className="w-3 h-1.5 rounded-full bg-[#38BDF8] shadow-[0_0_6px_#38BDF8]"></span>
                  <span className="font-medium text-[#38BDF8]">Rooftop Solar (kW)</span>
                </div>
                <div className="flex items-center gap-1.5 text-[#22D3EE] font-mono text-[11px] font-semibold">
                  <span className="w-3 border-b-2 border-dashed border-[#22D3EE]"></span>
                  <span>Target Benchmark</span>
                </div>
              </div>
            </div>

            {/* Custom Dynamic SVG Line Chart (24 hourly nodes) */}
            <div className="relative pt-4 pb-2">
              <svg className="w-full h-48 sm:h-56 overflow-visible" viewBox="0 0 560 180">
                {/* Horizontal Grid lines */}
                <line x1="0" y1="30" x2="560" y2="30" stroke="#183957" strokeDasharray="3 3" opacity="0.6" />
                <line x1="0" y1="80" x2="560" y2="80" stroke="#183957" strokeDasharray="3 3" opacity="0.6" />
                <line x1="0" y1="130" x2="560" y2="130" stroke="#183957" strokeDasharray="3 3" opacity="0.6" />
                <line x1="0" y1="170" x2="560" y2="170" stroke="#183957" strokeWidth="1" opacity="0.8" />

                {/* Thin Cyan Benchmark Target Line (420 kW) */}
                <line
                  x1="0"
                  y1={getY(420)}
                  x2="560"
                  y2={getY(420)}
                  stroke="#22D3EE"
                  strokeDasharray="4 4"
                  strokeWidth="1.5"
                  strokeOpacity="0.85"
                />
                <text
                  x="555"
                  y={getY(420) - 4}
                  textAnchor="end"
                  fill="#22D3EE"
                  fontSize="10"
                  fontFamily="monospace"
                  fontWeight="bold"
                >
                  Benchmark Target: 420 kW
                </text>

                {/* Gradients for Solar, Supply, and Consumption Areas */}
                <defs>
                  <linearGradient id="solarGradient" x1="0%" y1="0%" x2="0%" y2="1">
                    <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.32" />
                    <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.0" />
                  </linearGradient>
                  <linearGradient id="supplyGradient" x1="0%" y1="0%" x2="0%" y2="1">
                    <stop offset="0%" stopColor="#10B981" stopOpacity="0.20" />
                    <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
                  </linearGradient>
                  <linearGradient id="consumptionGradient" x1="0%" y1="0%" x2="0%" y2="1">
                    <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.32" />
                    <stop offset="60%" stopColor="#FDE047" stopOpacity="0.1" />
                    <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* 1. Supply Curve Fill Area & Line (Emerald) */}
                <polygon points={supplyPolygonStr} fill="url(#supplyGradient)" className="transition-all duration-300" />
                <polyline points={supplyPointsStr} fill="none" stroke="#10B981" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />

                {/* 2. Rooftop Solar Curve Fill Area & Line (Sky Blue) */}
                <polygon points={solarPolygonStr} fill="url(#solarGradient)" className="transition-all duration-300" />
                <polyline points={solarPointsStr} fill="none" stroke="#38BDF8" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />

                {/* 3. Dynamic Progressive Consumption Fill Area & Line (Solar Gold) */}
                <polygon points={consumptionPolygonStr} fill="url(#consumptionGradient)" className="transition-all duration-300" />
                <polyline points={consumptionPointsStr} fill="none" stroke="#F59E0B" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />

                {/* Live Vertical Time Cursor Line */}
                <line
                  x1={liveOverviewX}
                  y1={0}
                  x2={liveOverviewX}
                  y2={170}
                  stroke="#FDE047"
                  strokeWidth="2"
                  strokeDasharray="3 2"
                  className="animate-pulse"
                />

                {/* Live Radar Beacon on Active Consumption Line */}
                <circle
                  cx={liveOverviewX}
                  cy={getY(energyTrendData[Math.min(23, Math.floor(currentLiveHourFloat))]?.consumption || 400)}
                  r="12"
                  fill="none"
                  stroke="#FDE047"
                  strokeWidth="1.5"
                  className="animate-ping"
                />
                <circle
                  cx={liveOverviewX}
                  cy={getY(energyTrendData[Math.min(23, Math.floor(currentLiveHourFloat))]?.consumption || 400)}
                  r="5"
                  fill="#F59E0B"
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                />

                {/* Top Live Beacon Badge Label */}
                <g transform={`translate(${liveOverviewX}, 18)`}>
                  <rect x="-35" y="-10" width="70" height="16" rx="4" fill="#0F172A" stroke="#FDE047" strokeWidth="1" />
                  <text x="0" y="2" textAnchor="middle" fill="#FDE047" fontSize="8" fontFamily="monospace" fontWeight="bold">
                    ● LIVE NOW
                  </text>
                </g>

                {/* Interactive Points across 24 hours */}
                {energyTrendData.map((d, i) => {
                  const cx = getX(i);
                  const cySupply = getY(d.supply);
                  const cyConsumption = getY(d.consumption);
                  const cySolar = getY(d.solar);
                  const isHovered = hoveredPointIndex === i || (!isLiveDemo && selectedHourIndex === i);

                  return (
                    <g key={i} className="cursor-pointer" onMouseEnter={() => setHoveredPointIndex(i)} onMouseLeave={() => setHoveredPointIndex(null)}>
                      {isHovered && (
                        <line x1={cx} y1="0" x2={cx} y2="170" stroke="#FDE047" strokeDasharray="2 2" strokeWidth="1" />
                      )}
                      {/* Supply node */}
                      <circle
                        cx={cx}
                        cy={cySupply}
                        r={isHovered ? '4.5' : i % 4 === 0 ? '2' : '1'}
                        fill="#10B981"
                        stroke={isHovered ? '#6EE7B7' : 'none'}
                        strokeWidth={isHovered ? '1.5' : '0'}
                      />
                      {/* Solar node (if solar > 0) */}
                      {d.solar > 0 && (
                        <circle
                          cx={cx}
                          cy={cySolar}
                          r={isHovered ? '4.5' : i % 4 === 0 ? '2' : '1'}
                          fill="#38BDF8"
                          stroke={isHovered ? '#BAE6FD' : 'none'}
                          strokeWidth={isHovered ? '1.5' : '0'}
                        />
                      )}
                      {/* Consumption node */}
                      <circle
                        cx={cx}
                        cy={cyConsumption}
                        r={isHovered ? '5.5' : i % 3 === 0 ? '2.5' : '1.5'}
                        fill={d.isAnomalyHour ? '#FB7185' : '#F59E0B'}
                        stroke={isHovered ? '#FDE047' : 'none'}
                        strokeWidth={isHovered ? '2' : '0'}
                        className="transition-all"
                      />
                    </g>
                  );
                })}
              </svg>

              {/* X-Axis labels (Key 3-hour markers across 24h) */}
              <div className="flex items-center justify-between text-[11px] text-slate-200 font-mono font-semibold pt-2">
                <span>12 AM</span>
                <span>3 AM</span>
                <span>6 AM</span>
                <span>9 AM</span>
                <span>12 PM</span>
                <span>3 PM</span>
                <span>6 PM</span>
                <span>9 PM</span>
                <span>11 PM</span>
              </div>
            </div>

            {/* Historical Mode: Interactive 24-Hour Timeline Scrubber (12:00 AM to 11:59 PM) */}
            {!isLiveDemo && (
              <div className="mt-3 p-3.5 rounded-xl bg-[#090F22] border border-amber-500/30">
                <div className="flex items-center justify-between text-xs mb-2">
                  <div className="flex items-center gap-1.5 text-amber-300 font-semibold">
                    <Sliders className="w-3.5 h-3.5 text-amber-400" />
                    <span>Review Hourly Trends (12:00 AM to 11:59 PM):</span>
                  </div>
                  <span className="font-mono font-bold text-white bg-amber-500/20 border border-amber-500/40 px-2 py-0.5 rounded text-xs">
                    {energyTrendData[safeHourIndex]?.time}
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max={Math.max(1, energyTrendData.length - 1)}
                  value={safeHourIndex}
                  onChange={(e) => setSelectedHourIndex(parseInt(e.target.value, 10))}
                  className="w-full accent-amber-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                />
                <div className="flex justify-between text-[11px] text-slate-300 font-mono font-medium mt-1">
                  <span>00:00 (12 AM)</span>
                  <span>12:00 (12 PM)</span>
                  <span>23:00 (11 PM)</span>
                </div>
              </div>
            )}

            {/* Active Inspected Hour Telemetry Card — Dark Glass Tooltip with Semantic Dots */}
            {activeHourData && (
              <div className="mt-3 p-3.5 rounded-xl bg-[#0B1528]/95 border border-white/[0.12] backdrop-blur-xl shadow-xl grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
                <div>
                  <span className="text-[10px] text-slate-300 uppercase tracking-wider block font-semibold">Inspected Hour</span>
                  <span className="font-bold text-white font-mono text-sm">{activeHourData.time}</span>
                </div>
                <div>
                  <span className="text-[10px] text-[#34D399] uppercase tracking-wider block font-medium flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                    <span>Supply</span>
                  </span>
                  <span className="font-bold text-[#34D399] font-mono text-sm">{activeHourData.supply} kW</span>
                </div>
                <div>
                  <span className="text-[10px] text-[#FDE047] uppercase tracking-wider block font-medium flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B]" />
                    <span>Consumption</span>
                  </span>
                  <span className="font-bold text-[#F59E0B] font-mono text-sm">{activeHourData.consumption} kW</span>
                </div>
                <div>
                  <span className="text-[10px] text-[#38BDF8] uppercase tracking-wider block font-medium flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8]" />
                    <span>Rooftop Solar</span>
                  </span>
                  <span className="font-bold text-[#38BDF8] font-mono text-sm">{activeHourData.solar} kW</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-300 uppercase tracking-wider block font-semibold flex items-center gap-1">
                    <span className={`w-1.5 h-1.5 rounded-full ${activeHourData.waterKL > 15 ? 'bg-[#FB7185]' : 'bg-[#22D3EE]'}`} />
                    <span>Water / PM2.5</span>
                  </span>
                  <span className="font-bold text-slate-200 font-mono text-sm">
                    {activeHourData.waterKL} kL • <span className="text-[#6EE7B7]">{activeHourData.pm25} µg/m³</span>
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="mt-3 pt-3 border-t border-white/[0.08] flex items-center justify-between text-xs text-slate-300 font-medium">
            <span>
              Peak Demand: <strong className="text-white font-mono">{dayData.summary.energyPeakKW} kW</strong> @ {dayData.summary.energyPeakTime}
            </span>
            <span className="text-[#38BDF8] font-mono flex items-center gap-1 font-semibold">
              <Sun className="w-3.5 h-3.5" />
              <span>Max Clean Offset: {dayData.summary.solarOffsetPercent}%</span>
            </span>
          </div>
        </div>
      </div>

      {/* Extended Operational Telemetry Domains (Traffic, Parking, Equipment, Safety, Emissions, Climate) */}
      <div className="rounded-[22px] p-6 bg-[#070F22] border border-slate-700/80 shadow-2xl shadow-black/60 backdrop-blur-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-5 border-b border-white/[0.12]">
          <div>
            <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
              <span>Extended Facility Domains & Telemetry</span>
            </h3>
          </div>

          <button
            onClick={() => onNavigate('monitor')}
            className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-cyan-200 hover:text-white bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/50 flex items-center gap-1.5 self-start sm:self-center transition-all cursor-pointer shadow-sm"
          >
            <Layers className="w-3.5 h-3.5 text-cyan-300" />
            <span>Open All in Live Monitor</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 6 High-Information Density Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* 1. Traffic */}
          <div
            onClick={() => onNavigate('campus-health', 'traffic')}
            className="group p-5 rounded-2xl bg-[#0D1D34] hover:bg-[#122945] border border-[#183957] hover:border-[#F43F5E]/50 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-[#F43F5E] uppercase tracking-wider">
                  Traffic &amp; Gates
                </span>
                <div className="w-8 h-8 rounded-lg bg-[#10233D] border border-[#F43F5E]/30 flex items-center justify-center text-[#F43F5E] group-hover:scale-105 transition-transform">
                  <Car className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-baseline gap-2 mb-1">
                <span className="text-3xl font-black font-mono text-[#F8FAFC] tracking-tight">
                  {dayData.trafficDomain.vehiclesToday.toLocaleString()}
                </span>
                <span className="text-xs text-[#94A3B8] font-bold">Vehicles Today</span>
              </div>
              <div className="text-xs text-[#F8FAFC] mt-2 font-medium space-y-1">
                <div className="flex justify-between">
                  <span className="text-[#94A3B8]">Flow Level:</span>
                  <span className="font-bold text-[#F43F5E]">{dayData.trafficDomain.currentLevel} (Peak {dayData.trafficDomain.peakPeriod})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#94A3B8]">Gate Transits:</span>
                  <span className="font-mono text-[#F8FAFC] font-semibold">{dayData.trafficDomain.entriesToday} In / {dayData.trafficDomain.exitsToday} Out</span>
                </div>
              </div>
            </div>
            <div className="mt-3 pt-2.5 border-t border-[#183957]/70 flex items-center justify-between text-[11px]">
              <span className="text-[#94A3B8] font-medium">Avg Gate Delay: <strong className="text-[#F43F5E] font-mono font-bold">{dayData.trafficDomain.avgWaitTimeMinutes}m</strong></span>
              <span className="text-[#F43F5E] font-bold flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
                <span>Inspect</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>

          {/* 2. Parking */}
          <div
            onClick={() => onNavigate('campus-health', 'parking')}
            className="group p-5 rounded-2xl bg-white hover:bg-slate-50 border border-teal-200/90 hover:border-teal-300 shadow-md hover:-translate-y-0.5 transition-all duration-300 cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-purple-700 uppercase tracking-wider">
                  Parking &amp; EV
                </span>
                <div className="w-8 h-8 rounded-lg bg-purple-50 border border-purple-200 flex items-center justify-center text-purple-600 group-hover:scale-105 transition-transform">
                  <CircleParking className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-baseline gap-2 mb-1">
                <span className="text-3xl font-black font-mono text-slate-900 tracking-tight">
                  {dayData.parkingDomain.occupancyPercent}%
                </span>
                <span className="text-xs text-slate-500 font-bold">Bays Occupied</span>
              </div>
              <div className="text-xs text-slate-700 mt-2 font-medium space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-500">Available:</span>
                  <span className="font-bold text-emerald-600">{dayData.parkingDomain.availableSpaces} / {dayData.parkingDomain.totalSpaces} Open</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Allocation:</span>
                  <span className="text-slate-800 font-semibold">Staff {dayData.parkingDomain.staffOccupancyPercent}% • Student {dayData.parkingDomain.studentOccupancyPercent}%</span>
                </div>
              </div>
            </div>
            <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px]">
              <span className="text-slate-500 font-medium">EV Canopy: <strong className="text-purple-700 font-mono font-bold">12 Level-2 Active</strong></span>
              <span className="text-purple-700 font-bold flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
                <span>Inspect</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>

          {/* 3. Equipment Usage */}
          <div
            onClick={() => onNavigate('campus-health', 'equipment')}
            className="group p-5 rounded-2xl bg-white hover:bg-slate-50 border border-teal-200/90 hover:border-teal-300 shadow-md hover:-translate-y-0.5 transition-all duration-300 cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-sky-700 uppercase tracking-wider">
                  Equipment Usage
                </span>
                <div className="w-8 h-8 rounded-lg bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-600 group-hover:scale-105 transition-transform">
                  <Cpu className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-baseline gap-2 mb-1">
                <span className="text-3xl font-black font-mono text-slate-900 tracking-tight">
                  {dayData.equipmentDomain.avgHealthScore}%
                </span>
                <span className="text-xs text-slate-500 font-bold">Health Index</span>
              </div>
              <div className="text-xs text-slate-700 mt-2 font-medium space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-500">Asset Status:</span>
                  <span className="font-bold text-emerald-600">{dayData.equipmentDomain.healthyCount} Optimal / {dayData.equipmentDomain.totalAssets} Total</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Maintenance:</span>
                  <span className="text-amber-600 font-semibold">{dayData.equipmentDomain.attentionCount} Watch • {dayData.equipmentDomain.maintenanceDueCount} Queued</span>
                </div>
              </div>
            </div>
            <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px]">
              <span className="text-slate-500 font-medium">Chillers &amp; Pumps: <strong className="text-sky-700 font-bold">SCADA Online</strong></span>
              <span className="text-sky-700 font-bold flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
                <span>Inspect</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>

          {/* 4. Safety Incidents */}
          <div
            onClick={() => onNavigate('campus-health', 'safety')}
            className="group p-5 rounded-2xl bg-white hover:bg-slate-50 border border-teal-200/90 hover:border-teal-300 shadow-md hover:-translate-y-0.5 transition-all duration-300 cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-rose-700 uppercase tracking-wider">
                  Safety Incidents
                </span>
                <div className="w-8 h-8 rounded-lg bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 group-hover:scale-105 transition-transform">
                  <ShieldAlert className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-baseline gap-2 mb-1">
                <span className="text-3xl font-black font-mono text-slate-900 tracking-tight">
                  {dayData.safetyDomain.activeIncidentsCount}
                </span>
                <span className="text-xs text-slate-500 font-bold">Active Alert</span>
              </div>
              <div className="text-xs text-slate-700 mt-2 font-medium space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-500">Active Sentinel:</span>
                  <span className="font-bold text-amber-600">Lab Hood #4 DP Alarm</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Daily Log:</span>
                  <span className="text-emerald-600 font-semibold">{dayData.safetyDomain.incidentsTodayCount} Total • 2 Resolved Safely</span>
                </div>
              </div>
            </div>
            <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px]">
              <span className="text-slate-500 font-medium">EHS Compliance: <strong className="text-rose-700 font-mono font-bold">98.5%</strong></span>
              <span className="text-rose-700 font-bold flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
                <span>Inspect</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>

          {/* 5. Emissions */}
          <div
            onClick={() => onNavigate('campus-health', 'emissions')}
            className="group p-5 rounded-2xl bg-white hover:bg-slate-50 border border-teal-200/90 hover:border-teal-300 shadow-md hover:-translate-y-0.5 transition-all duration-300 cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">
                  Emissions &amp; Carbon
                </span>
                <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 group-hover:scale-105 transition-transform">
                  <Factory className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-baseline gap-2 mb-1">
                <span className="text-3xl font-black font-mono text-slate-900 tracking-tight">
                  {dayData.emissionsDomain.todayTonsCO2}
                </span>
                <span className="text-xs text-slate-500 font-bold">Tons CO₂ Today</span>
              </div>
              <div className="text-xs text-slate-700 mt-2 font-medium space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-500">Solar Offset:</span>
                  <span className="font-bold text-emerald-600">-{dayData.emissionsDomain.solarAvoidedKgCO2} kg CO₂ Clean</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Pace:</span>
                  <span className="text-emerald-700 font-semibold">{dayData.emissionsDomain.monthlyTrend}</span>
                </div>
              </div>
            </div>
            <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px]">
              <span className="text-slate-500 font-medium">Grid CEA: <strong className="text-emerald-700 font-mono font-bold">0.82 kg/kWh</strong></span>
              <span className="text-emerald-700 font-bold flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
                <span>Inspect</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>

          {/* 6. Climate-Related Conditions */}
          <div
            onClick={() => onNavigate('campus-health', 'climate')}
            className="group p-5 rounded-2xl bg-white hover:bg-slate-50 border border-teal-200/90 hover:border-teal-300 shadow-md hover:-translate-y-0.5 transition-all duration-300 cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-amber-700 uppercase tracking-wider">
                  Climate Conditions
                </span>
                <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 group-hover:scale-105 transition-transform">
                  <CloudSun className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-baseline gap-2 mb-1">
                <span className="text-3xl font-black font-mono text-slate-900 tracking-tight">
                  {dayData.climateDomain.temperatureC}°C
                </span>
                <span className="text-xs text-slate-500 font-bold">{dayData.climateDomain.condition}</span>
              </div>
              <div className="text-xs text-slate-700 mt-2 font-medium space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-500">Heat Index:</span>
                  <span className="font-bold text-amber-700">{dayData.climateDomain.heatIndex.split(' ')[0]}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Microclimate:</span>
                  <span className="text-slate-800 font-semibold">{dayData.climateDomain.humidityPercent}% RH • {dayData.climateDomain.windKmH} km/h Wind</span>
                </div>
              </div>
            </div>
            <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px]">
              <span className="text-slate-500 font-medium">Cooling Load: <strong className="text-amber-700 font-bold">+14% Forecast</strong></span>
              <span className="text-amber-700 font-bold flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
                <span>Inspect</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Campus Zones Heatmap & Priority AI Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 8-Zone Physical Map / Heatmap with High-Contrast Layout & Clear Data Visibility */}
        <div className="lg:col-span-6 rounded-[20px] p-6 bg-[#091122] border border-white/[0.14] shadow-2xl shadow-black/50 backdrop-blur-2xl flex flex-col justify-between hover:border-white/[0.22] transition-colors">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-cyan-300" />
                  <span>Physical Sector Heatmap</span>
                </h3>
                <p className="text-xs text-slate-200 font-medium">
                  Telemetry health across 8 campus facilities
                </p>
              </div>
              <span className="text-[10px] font-mono text-cyan-200 bg-cyan-950/80 border border-cyan-400/50 px-2 py-0.5 rounded-full font-bold">
                8 Zones Monitored
              </span>
            </div>

            {/* 8-Zone Grid with High Contrast Tiles */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {dayData.campusZones.map((zone) => {
                const isUrgent = zone.status === 'Urgent';
                const isWatch = zone.status === 'Watch';

                return (
                  <div
                    key={zone.name}
                    onClick={() => onNavigate('monitor')}
                    className={`p-3 rounded-xl border transition-all duration-200 cursor-pointer hover:scale-[1.02] flex flex-col justify-between ${zone.color}`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="flex items-center gap-1.5">
                          <span className={`w-2 h-2 rounded-full ${zone.dot} ${isUrgent ? 'animate-ping' : ''}`}></span>
                          <span className={`w-1.5 h-1.5 rounded-full ${zone.dot} -ml-3.5`}></span>
                        </span>
                        <span
                          className={`text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded shadow-sm ${
                            isUrgent
                              ? 'bg-rose-500 text-white'
                              : isWatch
                              ? 'bg-amber-400 text-slate-950'
                              : 'bg-emerald-400 text-slate-950'
                          }`}
                        >
                          {zone.status}
                        </span>
                      </div>
                      <h4 className="text-xs font-black text-white mb-1 truncate">{zone.name}</h4>
                      <p
                        className={`text-[10.5px] font-semibold leading-snug line-clamp-2 mb-2 ${
                          isUrgent ? 'text-rose-100' : isWatch ? 'text-amber-100' : 'text-emerald-100'
                        }`}
                      >
                        {zone.risk}
                      </p>
                    </div>

                    {/* High-Contrast Telemetry Data Strip */}
                    <div className="pt-2 border-t border-white/15 flex items-center justify-between text-[10px] font-mono font-bold">
                      <span className="text-[#FDE047] flex items-center gap-0.5">
                        <Zap className="w-2.5 h-2.5 text-[#F59E0B]" />
                        <span>{zone.energyKWh} kWh</span>
                      </span>
                      <span className="text-[#67E8F9] flex items-center gap-0.5">
                        <Droplets className="w-2.5 h-2.5 text-[#22D3EE]" />
                        <span>{zone.waterKL} kL</span>
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/[0.12] flex items-center justify-between text-xs text-slate-200 font-medium">
            <span>
              Critical Anomaly: <strong className="text-rose-400 font-black">{dayData.summary.waterLeakActive ? 'Hostel B Flow Meter FL-HB-02' : 'None (All Loop Nominal)'}</strong>
            </span>
            <button
              onClick={() => onNavigate('monitor')}
              className="text-cyan-300 hover:text-cyan-200 font-bold flex items-center gap-1 cursor-pointer transition-colors"
            >
              <span>Explore Sensor Tiles</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Priority AI Action Cards (Explainable format requested by user) */}
        <div className="lg:col-span-6 rounded-[22px] p-6 bg-[#070F22] border border-slate-700/80 shadow-2xl shadow-black/60 backdrop-blur-2xl flex flex-col justify-between hover:border-slate-500/80 transition-colors">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-violet-400" />
                  <span>Explainable Priority AI Actions</span>
                </h3>
                <p className="text-xs text-slate-200 font-medium">
                  Prescriptive autonomous recommendations for {dayData.formattedDate}
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-violet-500/25 text-violet-200 border border-violet-500/60 shadow-sm">
                {dayData.priorityActions.length} Actions Active
              </span>
            </div>

            {/* Explainable Actions List */}
            <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
              {dayData.priorityActions.map((action) => {
                const isExecuted = !!executedActions[action.id];
                const isUrgent = action.priority === 'CRITICAL' || (action.priority as string) === 'Urgent';
                const isWatch = action.priority === 'HIGH' || action.priority === 'MEDIUM' || (action.priority as string) === 'Watch';

                return (
                  <div
                    key={action.id}
                    className={`p-4 rounded-2xl border transition-all duration-200 shadow-lg ${
                      isUrgent
                        ? 'bg-gradient-to-br from-[#240C1A] to-[#120612] border-rose-500/70 hover:border-rose-400'
                        : isWatch
                        ? 'bg-gradient-to-br from-[#221706] to-[#120D04] border-amber-500/60 hover:border-amber-400'
                        : 'bg-gradient-to-br from-[#081726] to-[#040E1A] border-cyan-500/60 hover:border-cyan-400'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3 mb-2.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`text-[9.5px] px-2.5 py-0.5 rounded-full border font-black uppercase tracking-wider ${
                            isUrgent
                              ? 'bg-rose-500/30 text-rose-200 border-rose-400'
                              : isWatch
                              ? 'bg-amber-500/30 text-amber-200 border-amber-400'
                              : 'bg-emerald-500/30 text-emerald-200 border-emerald-400'
                          }`}
                        >
                          Priority: {action.priority}
                        </span>
                        <h4 className="text-xs font-black text-white">{action.title}</h4>
                      </div>

                      <button
                        onClick={() => toggleAction(action.id)}
                        className={`px-3 py-1 rounded-lg text-[11px] font-black shrink-0 flex items-center gap-1 cursor-pointer transition-all shadow-md ${
                          isExecuted
                            ? 'bg-emerald-950 border border-emerald-400 text-emerald-200'
                            : isUrgent
                            ? 'bg-rose-600 hover:bg-rose-500 text-white'
                            : 'bg-amber-500 hover:bg-amber-400 text-black'
                        }`}
                      >
                        {isExecuted ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                            <span>Executed</span>
                          </>
                        ) : (
                          <>
                            <Wrench className="w-3.5 h-3.5" />
                            <span>Execute</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="space-y-1.5 text-[11px] text-white leading-relaxed bg-black/60 p-3 rounded-xl border border-white/15">
                      <div>
                        <strong className="text-cyan-300 font-bold">What Happened: </strong>
                        <span className="text-slate-100 font-medium">{action.whatHappened}</span>
                      </div>
                      <div>
                        <strong className="text-amber-300 font-bold">Why It Matters: </strong>
                        <span className="text-slate-100 font-medium">{action.whyItMatters}</span>
                      </div>
                      <div>
                        <strong className="text-sky-300 font-bold">Recommended Action: </strong>
                        <span className="text-slate-100 font-medium">{action.recommendedAction}</span>
                      </div>
                      <div className="text-emerald-300 pt-0.5 font-bold">
                        <strong className="text-emerald-400">Estimated Impact: </strong>
                        {action.estimatedImpact}
                      </div>
                      <div className="text-[10px] text-slate-300 pt-1 font-mono font-medium">
                        Timestamp: {action.timestamp} • Zone: {action.zone}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/[0.12] flex items-center justify-between text-xs text-slate-200 font-medium">
            <span>Autonomous facility decisions ready for execution</span>
            <button
              onClick={() => onNavigate('ai-actions')}
              className="text-violet-300 hover:text-violet-200 font-bold flex items-center gap-1 cursor-pointer"
            >
              <span>View Full AI Actions View</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
