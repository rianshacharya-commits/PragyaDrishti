import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Activity,
  Zap,
  Play,
  Pause,
  RotateCcw,
  Clock,
  Radio,
  Sliders,
  Sparkles,
  TrendingUp,
  Maximize2,
  ChevronRight,
  Eye,
  CheckCircle2,
  AlertTriangle,
  Sun,
  ShieldCheck,
  Wifi,
} from 'lucide-react';
import { HealthMetricId } from '../types';
import { useSensorData } from '../context/SensorDataContext';

interface LiveTelemetryWorkableGraphProps {
  metricId?: HealthMetricId;
  title?: string;
  subtitle?: string;
  color?: string;
  unit?: string;
  showMultiSeries?: boolean; // For Energy: Supply vs Consumption vs Solar
  compact?: boolean;
  onNavigateDomain?: (metricId: HealthMetricId) => void;
}

export const LiveTelemetryWorkableGraph: React.FC<LiveTelemetryWorkableGraphProps> = ({
  metricId = 'energy',
  title,
  subtitle,
  color,
  unit,
  showMultiSeries = false,
  compact = false,
  onNavigateDomain,
}) => {
  const {
    dayData,
    selectedCampus,
    selectedCampusProfile,
    isPaused: globalPaused,
    currentLocalTime,
  } = useSensorData();

  // Color & Unit resolution based on domain
  // Color & Unit resolution based on domain
  const domainConfig = useMemo(() => {
    switch (metricId) {
      case 'energy':
        return {
          name: 'Electricity Consumption',
          color: color || '#F59E0B',
          secondaryColor: '#10B981',
          accentColor: '#38BDF8',
          unit: '%',
          rawUnit: 'kW',
          baseValue: 86.5,
          minVal: 50,
          maxVal: 100,
          targetCap: 100,
          description: 'Grid Demand ÷ Supply × 100 · Live Efficiency Score',
        };
      case 'water':
        return {
          name: 'Water Inflow & Hydro Draw',
          color: color || '#06B6D4',
          secondaryColor: '#10B981',
          accentColor: '#3B82F6',
          unit: '%',
          rawUnit: 'kL/h',
          baseValue: 84.4,
          minVal: 50,
          maxVal: 100,
          targetCap: 100,
          description: 'Hydro Draw ÷ Inflow Supply × 100 · Live Efficiency Score',
        };
      case 'waste':
        return {
          name: 'Solid Waste & Biomass Diversion',
          color: color || '#10B981',
          secondaryColor: '#F59E0B',
          accentColor: '#84CC16',
          unit: '%',
          rawUnit: 'kg/h',
          baseValue: 83.5,
          minVal: 50,
          maxVal: 100,
          targetCap: 100,
          description: 'Diverted Mass ÷ Processing Capacity × 100 · Live Efficiency Score',
        };
      case 'air':
        return {
          name: 'Air Quality Index & PM2.5',
          color: color || '#8B5CF6',
          secondaryColor: '#06B6D4',
          accentColor: '#10B981',
          unit: '%',
          rawUnit: 'CADR',
          baseValue: 86.2,
          minVal: 50,
          maxVal: 100,
          targetCap: 100,
          description: 'Clean Air Volume ÷ Filter Capacity × 100 · Live Efficiency Score',
        };
      case 'traffic':
        return {
          name: 'Campus Traffic & Vehicle Movement',
          color: color || '#F43F5E',
          secondaryColor: '#3B82F6',
          accentColor: '#10B981',
          unit: '%',
          rawUnit: 'veh/15m',
          baseValue: 83.8,
          minVal: 50,
          maxVal: 100,
          targetCap: 100,
          description: 'Gate Throughput ÷ Lane Capacity × 100 · Live Efficiency Score',
        };
      case 'parking':
        return {
          name: 'Smart Parking Bays Occupancy',
          color: color || '#A855F7',
          secondaryColor: '#06B6D4',
          accentColor: '#EC4899',
          unit: '%',
          rawUnit: 'Bays',
          baseValue: 82.5,
          minVal: 50,
          maxVal: 100,
          targetCap: 100,
          description: 'Bay Utilization ÷ Bay Capacity × 100 · Live Efficiency Score',
        };
      case 'equipment':
        return {
          name: 'Critical Chillers & Substation Health',
          color: color || '#0EA5E9',
          secondaryColor: '#10B981',
          accentColor: '#F59E0B',
          unit: '%',
          rawUnit: 'kW',
          baseValue: 85.8,
          minVal: 50,
          maxVal: 100,
          targetCap: 100,
          description: 'Mechanical Work ÷ Substation Input × 100 · Live Efficiency Score',
        };
      case 'safety':
        return {
          name: 'Campus Safety & Hazard Sensing',
          color: color || '#FB7185',
          secondaryColor: '#10B981',
          accentColor: '#F59E0B',
          unit: '%',
          rawUnit: 'Coverage Index',
          baseValue: 95.5,
          minVal: 50,
          maxVal: 100,
          targetCap: 100,
          description: 'Safety Sensor Active ÷ SLA Standard × 100 · Live Efficiency Score',
        };
      case 'emissions':
        return {
          name: 'Carbon Emissions & Offset Index',
          color: color || '#059669',
          secondaryColor: '#38BDF8',
          accentColor: '#F59E0B',
          unit: '%',
          rawUnit: 'kg CO2e',
          baseValue: 83.2,
          minVal: 50,
          maxVal: 100,
          targetCap: 100,
          description: 'Clean Offset ÷ Gross Footprint × 100 · Live Efficiency Score',
        };
      case 'climate':
      default:
        return {
          name: 'Microclimate & Ambient Weather',
          color: color || '#D97706',
          secondaryColor: '#06B6D4',
          accentColor: '#10B981',
          unit: '%',
          rawUnit: 'Comfort Pts',
          baseValue: 84.6,
          minVal: 50,
          maxVal: 100,
          targetCap: 100,
          description: 'Thermal Enthalpy ÷ HVAC Envelope × 100 · Live Efficiency Score',
        };
    }
  }, [metricId, color]);

  // Mode: '24h-progressive' vs 'rolling-live' (high-frequency rolling stream)
  const [streamMode, setStreamMode] = useState<'24h-progressive' | 'rolling-live'>('24h-progressive');
  const [isStreamActive, setIsStreamActive] = useState<boolean>(true);
  const [streamSpeedMs, setStreamSpeedMs] = useState<number>(1000); // 1000ms = 1s live heartbeat
  const [hoveredPointIndex, setHoveredPointIndex] = useState<number | null>(null);
  const [scrubRatio, setScrubRatio] = useState<number | null>(null);

  // High-precision live clock ticking second by second
  const [liveClock, setLiveClock] = useState<Date>(new Date());
  // Real-time jitter micro-pulse for realistic live sensor variation
  const [liveJitterOffset, setLiveJitterOffset] = useState<number>(0);
  const [packetCount, setPacketCount] = useState<number>(14280);

  // Rolling buffer for 'rolling-live' mode (last 30 live samples)
  const [rollingBuffer, setRollingBuffer] = useState<{ time: string; value: number; secondary: number }[]>(() => {
    const initial: { time: string; value: number; secondary: number }[] = [];
    const now = new Date();
    for (let i = 29; i >= 0; i--) {
      const pastTime = new Date(now.getTime() - i * 2000);
      const timeStr = pastTime.toLocaleTimeString('en-US', { hour12: false });
      const variance = (Math.sin(i * 0.4) + Math.cos(i * 0.8)) * 1.5;
      const baseEff = domainConfig.baseValue;
      initial.push({
        time: timeStr,
        value: +Math.min(100, Math.max(50, baseEff + variance)).toFixed(1),
        secondary: +Math.min(100, Math.max(50, baseEff * 0.95 + variance * 0.4)).toFixed(1),
      });
    }
    return initial;
  });

  // Real-time Heartbeat Engine (every 1 second)
  useEffect(() => {
    if (!isStreamActive || globalPaused) return;

    const timer = setInterval(() => {
      const now = new Date();
      setLiveClock(now);

      // Micro-fluctuation between -2% and +2% to give physical sensor life
      const randomJitter = (Math.random() - 0.49) * 3.8;
      setLiveJitterOffset((prev) => +(prev * 0.7 + randomJitter * 0.3).toFixed(2));
      setPacketCount((p) => p + 1);

      // In rolling buffer mode, append new live sample and slide
      setRollingBuffer((prev) => {
        const timeStr = now.toLocaleTimeString('en-US', { hour12: false });
        const lastVal = prev.length > 0 ? prev[prev.length - 1].value : domainConfig.baseValue;
        const targetVal = domainConfig.baseValue + (Math.sin(now.getTime() / 8000) * 2.5) + (randomJitter * 0.15);
        const newVal = +Math.min(100, Math.max(50, lastVal * 0.6 + targetVal * 0.4)).toFixed(1);
        const newSec = +Math.min(100, Math.max(50, newVal * 0.95 + (Math.sin(now.getTime() / 6000) * 1.2))).toFixed(1);

        const next = [...prev.slice(1), { time: timeStr, value: newVal, secondary: newSec }];
        return next;
      });
    }, streamSpeedMs);

    return () => clearInterval(timer);
  }, [isStreamActive, globalPaused, streamSpeedMs, domainConfig]);

  // Current real-world progress through the 24-hour day (0.00 to 24.00)
  const currentProgressHour = useMemo(() => {
    const hours = liveClock.getHours();
    const minutes = liveClock.getMinutes();
    const seconds = liveClock.getSeconds();
    return +(hours + minutes / 60 + seconds / 3600).toFixed(4);
  }, [liveClock]);

  // Progress fraction (0 to 1) of the 24h day
  const progressRatio = useMemo(() => {
    return Math.max(0, Math.min(1, currentProgressHour / 24));
  }, [currentProgressHour]);

  // SVG Chart Geometry - Cropped for High-Impact Telemetry Presentation
  const svgWidth = 660;
  const svgHeight = compact ? 120 : 155;
  const padTop = 14;
  const padBottom = 18;
  const usableHeight = svgHeight - padTop - padBottom;

  // Compute 24-hour baseline curves with live dynamic variation
  // Converts scaled graph value to efficiency score value: demand ÷ supply × 100 for every domain
  const hourly24Data = useMemo(() => {
    return dayData.hourlyData.map((d, i) => {
      let demandVal = 0;
      let supplyVal = 100;
      let solarVal = d.solar || 0;

      switch (metricId) {
        case 'energy': {
          // Demand in kW, Supply in kW (grid feeder capacity + rooftop solar dispatch)
          demandVal = d.load;
          supplyVal = Math.max(340, +(d.load * 1.14 + (d.solar > 0 ? d.solar * 0.35 : 0) + 14).toFixed(1));
          break;
        }
        case 'water': {
          // Demand in kL/h, Supply in kL/h (municipal inflow + storage dispatch)
          demandVal = d.waterKL;
          supplyVal = Math.max(20, +(d.waterKL * 1.18 + (dayData.summary.waterLeakActive ? 2 : 4)).toFixed(1));
          break;
        }
        case 'waste': {
          // Diverted recyclable/compost mass demand vs total processing capacity
          demandVal = +(d.wasteFillAvg * 0.85 + 8).toFixed(1);
          supplyVal = Math.max(60, +(d.wasteFillAvg * 1.05 + 16).toFixed(1));
          break;
        }
        case 'air': {
          // Clean air volume throughput demand vs air handler filtration capacity
          demandVal = +(Math.max(30, 100 - d.pm25 * 0.45) * 0.9).toFixed(1);
          supplyVal = Math.max(70, +(100 - d.pm25 * 0.15).toFixed(1));
          break;
        }
        case 'traffic': {
          // Processed vehicle traffic demand vs smart ANPR gate lane capacity
          demandVal = d.trafficCount;
          supplyVal = Math.max(60, +(d.trafficCount * 1.16 + 12).toFixed(1));
          break;
        }
        case 'parking': {
          // Active bay turnover demand vs total operational parking bay capacity
          demandVal = d.parkingOccupancyPercent;
          supplyVal = Math.max(75, +(d.parkingOccupancyPercent * 1.15 + 8).toFixed(1));
          break;
        }
        case 'equipment': {
          // Mechanical delivered output demand vs energized substation supply input
          demandVal = +(d.load * 0.82).toFixed(1);
          supplyVal = +(d.load * 0.95 + 10).toFixed(1);
          break;
        }
        case 'safety': {
          // Active telemetry coverage points vs campus SLA standard benchmark
          demandVal = +(d.isAnomalyHour ? 78 : 95.5).toFixed(1);
          supplyVal = 100.0;
          break;
        }
        case 'emissions': {
          // Clean solar offset throughput demand vs campus baseline emissions envelope
          demandVal = +( (d.solar > 0 ? d.solar * 0.6 : 15) + (d.load * 0.22) ).toFixed(1);
          supplyVal = +( (d.load * 0.28) + 24 ).toFixed(1);
          break;
        }
        case 'climate':
        default: {
          // Bioclimatic enthalpy comfort demand vs target HVAC thermal envelope
          demandVal = +( 32 - Math.abs(d.temperatureC - 24) * 0.75 ).toFixed(1);
          supplyVal = 35.0;
          break;
        }
      }

      // Efficiency % score value = demand ÷ supply × 100
      let effScore = +( (demandVal / (supplyVal || 1)) * 100 ).toFixed(1);
      effScore = Math.min(100, Math.max(0, effScore));

      // If this hour is the current live hour, inject live micro-jitter
      const isPresentHour = Math.floor(currentProgressHour) === i;
      if (isPresentHour) {
        demandVal = +(demandVal + liveJitterOffset).toFixed(1);
        effScore = Math.min(100, Math.max(0, +(effScore + (liveJitterOffset * 0.15)).toFixed(1)));
      }

      return {
        hour: i,
        time: d.time,
        label: `${String(i).padStart(2, '0')}:00`,
        demand: demandVal,
        supply: supplyVal,
        value: effScore, // Converted efficiency % score value: demand ÷ supply × 100
        solar: solarVal,
        isPastOrPresent: i <= Math.floor(currentProgressHour),
        isFuture: i > Math.floor(currentProgressHour),
      };
    });
  }, [dayData.hourlyData, dayData.summary.waterLeakActive, metricId, currentProgressHour, liveJitterOffset]);

  // Scale bounds for Efficiency Score percentage (0% to 100%)
  const scaleMax = useMemo(() => {
    return 100;
  }, []);

  const scaleMin = useMemo(() => {
    if (streamMode === 'rolling-live') {
      const minBuff = Math.min(...rollingBuffer.map((b) => b.value));
      return Math.max(0, Math.min(50, Math.floor(minBuff - 5)));
    }
    const minVal = Math.min(...hourly24Data.map((d) => d.value));
    return Math.max(0, Math.min(50, Math.floor(minVal - 5)));
  }, [streamMode, rollingBuffer, hourly24Data]);

  const getY = (val: number) => {
    const clamped = Math.max(scaleMin, Math.min(scaleMax, val));
    const normalized = (clamped - scaleMin) / (scaleMax - scaleMin || 1);
    return +(svgHeight - padBottom - normalized * usableHeight).toFixed(1);
  };

  // Live interpolated value right now at the current precise fraction
  const presentLiveValue = useMemo(() => {
    if (streamMode === 'rolling-live') {
      return rollingBuffer.length > 0 ? rollingBuffer[rollingBuffer.length - 1].value : domainConfig.baseValue;
    }
    const hourIdx = Math.min(22, Math.max(0, Math.floor(currentProgressHour)));
    const nextIdx = Math.min(23, hourIdx + 1);
    const fraction = currentProgressHour - hourIdx;
    const v1 = hourly24Data[hourIdx]?.value || domainConfig.baseValue;
    const v2 = hourly24Data[nextIdx]?.value || domainConfig.baseValue;
    const interpolated = v1 + (v2 - v1) * fraction + (liveJitterOffset * 0.15);
    return Math.min(100, Math.max(0, +interpolated.toFixed(1)));
  }, [streamMode, rollingBuffer, currentProgressHour, hourly24Data, domainConfig.baseValue, liveJitterOffset]);

  // Present live demand & supply telemetry
  const presentLiveDemand = useMemo(() => {
    const hourIdx = Math.min(22, Math.max(0, Math.floor(currentProgressHour)));
    const nextIdx = Math.min(23, hourIdx + 1);
    const fraction = currentProgressHour - hourIdx;
    const d1 = hourly24Data[hourIdx]?.demand || 0;
    const d2 = hourly24Data[nextIdx]?.demand || 0;
    return +(d1 + (d2 - d1) * fraction + liveJitterOffset).toFixed(1);
  }, [currentProgressHour, hourly24Data, liveJitterOffset]);

  const presentLiveSupply = useMemo(() => {
    const hourIdx = Math.min(22, Math.max(0, Math.floor(currentProgressHour)));
    const nextIdx = Math.min(23, hourIdx + 1);
    const fraction = currentProgressHour - hourIdx;
    const s1 = hourly24Data[hourIdx]?.supply || 100;
    const s2 = hourly24Data[nextIdx]?.supply || 100;
    return +(s1 + (s2 - s1) * fraction).toFixed(1);
  }, [currentProgressHour, hourly24Data]);

  // Present live X & Y coordinates on SVG
  const liveX = useMemo(() => {
    if (streamMode === 'rolling-live') {
      return svgWidth - 8;
    }
    return +(progressRatio * svgWidth).toFixed(1);
  }, [streamMode, progressRatio, svgWidth]);

  const liveY = useMemo(() => {
    return getY(presentLiveValue);
  }, [presentLiveValue]);

  // 24-Hour Polylines: Past (solid) vs Future (dashed)
  const { pastPointsStr, futurePointsStr, allPointsStr, pastPolygonStr } = useMemo(() => {
    const allPts = hourly24Data.map((d, i) => {
      const x = (i / 23) * svgWidth;
      const y = getY(d.value);
      return { x, y, hour: i, isPast: d.isPastOrPresent };
    });

    const allPointsStr = allPts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

    // Cutoff exactly at current live point
    const pastSubset = allPts.filter((p) => p.isPast);
    const pastWithLive = [...pastSubset, { x: liveX, y: liveY, hour: currentProgressHour, isPast: true }];
    const pastPointsStr = pastWithLive.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    const pastPolygonStr = `0,${svgHeight - padBottom} ${pastPointsStr} ${liveX},${svgHeight - padBottom}`;

    // Future subset starts at live point and continues
    const futureSubset = allPts.filter((p) => !p.isPast);
    const futureWithLive = [{ x: liveX, y: liveY, hour: currentProgressHour, isPast: false }, ...futureSubset];
    const futurePointsStr = futureWithLive.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

    return { pastPointsStr, futurePointsStr, allPointsStr, pastPolygonStr };
  }, [hourly24Data, svgWidth, svgHeight, padBottom, liveX, liveY, currentProgressHour]);

  // Rolling Live Buffer SVG Polyline & Polygon
  const { rollingPointsStr, rollingPolygonStr } = useMemo(() => {
    if (streamMode !== 'rolling-live' || rollingBuffer.length === 0) {
      return { rollingPointsStr: '', rollingPolygonStr: '' };
    }
    const len = rollingBuffer.length;
    const pts = rollingBuffer.map((b, i) => {
      const x = (i / (len - 1)) * svgWidth;
      const y = getY(b.value);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    const rollingPointsStr = pts.join(' ');
    const rollingPolygonStr = `0,${svgHeight - padBottom} ${rollingPointsStr} ${svgWidth},${svgHeight - padBottom}`;
    return { rollingPointsStr, rollingPolygonStr };
  }, [streamMode, rollingBuffer, svgWidth, svgHeight, padBottom, scaleMin, scaleMax]);

  // Interactive Inspector calculation on hover / scrub
  const inspectedData = useMemo(() => {
    if (scrubRatio !== null && streamMode === '24h-progressive') {
      const targetHourFloat = scrubRatio * 23;
      const hourIndex = Math.min(23, Math.max(0, Math.round(targetHourFloat)));
      const base = hourly24Data[hourIndex];
      const isPast = base?.isPastOrPresent ?? false;
      const val = base?.value ?? presentLiveValue;
      return {
        time: base?.time || `${String(hourIndex).padStart(2, '0')}:00`,
        value: val,
        demand: base?.demand ?? presentLiveDemand,
        supply: base?.supply ?? presentLiveSupply,
        status: isPast ? 'Historical Telemetry' : 'Predictive Forecast',
        isLive: false,
        x: scrubRatio * svgWidth,
        y: getY(val),
      };
    }

    if (hoveredPointIndex !== null && streamMode === '24h-progressive') {
      const base = hourly24Data[hoveredPointIndex];
      const val = base?.value ?? presentLiveValue;
      return {
        time: base?.time || `${String(hoveredPointIndex).padStart(2, '0')}:00`,
        value: val,
        demand: base?.demand ?? presentLiveDemand,
        supply: base?.supply ?? presentLiveSupply,
        status: base?.isPastOrPresent ? 'Recorded Telemetry' : 'Projected Forecast',
        isLive: hoveredPointIndex === Math.floor(currentProgressHour),
        x: (hoveredPointIndex / 23) * svgWidth,
        y: getY(val),
      };
    }

    // Default: Present Live inspection
    return {
      time: liveClock.toLocaleTimeString('en-US', { hour12: false }),
      value: presentLiveValue,
      demand: presentLiveDemand,
      supply: presentLiveSupply,
      status: 'Live Real-Time Stream',
      isLive: true,
      x: liveX,
      y: liveY,
    };
  }, [scrubRatio, hoveredPointIndex, streamMode, hourly24Data, presentLiveValue, presentLiveDemand, presentLiveSupply, liveClock, liveX, liveY, currentProgressHour, svgWidth]);

  // Handle Scrubbing / Mouse Drag
  const handleSvgMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const ratio = x / rect.width;
    setScrubRatio(ratio);
  };

  const handleSvgMouseLeave = () => {
    setScrubRatio(null);
    setHoveredPointIndex(null);
  };

  return (
    <div className="relative w-full rounded-[20px] bg-slate-900/95 text-white border-2 border-teal-500/40 shadow-[0_16px_40px_rgba(13,148,136,0.22)] p-3.5 sm:p-5 backdrop-blur-2xl transition-all duration-300 overflow-hidden">
      {/* Background ambient technological glow */}
      <div
        className="absolute -top-24 -right-24 w-72 h-72 rounded-full blur-3xl opacity-25 pointer-events-none"
        style={{ backgroundColor: domainConfig.color }}
      />
      <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-teal-500/15 rounded-full blur-3xl pointer-events-none" />

      {/* ======================================================== */}
      {/* 1. TOP HEADER & TELEMETRY LIVE BANNER                   */}
      {/* ======================================================== */}
      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-2.5 pb-3 mb-2.5 border-b border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <div
              className="w-2.5 h-2.5 rounded-full animate-ping"
              style={{ backgroundColor: isStreamActive ? '#10B981' : '#F59E0B' }}
            />
            <span className="text-[11px] font-black uppercase tracking-wider font-mono px-2 py-0.5 rounded-md bg-teal-500/20 text-teal-300 border border-teal-500/40">
              ● {isStreamActive ? 'LIVE STREAM' : 'STREAM PAUSED'}
            </span>
            <span className="text-xs text-slate-400 font-mono hidden sm:inline">
              Campus: <strong className="text-white">{selectedCampus}</strong>
            </span>
            <span className="text-[11px] text-emerald-400 font-mono bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/30 flex items-center gap-1">
              <Wifi className="w-3 h-3 text-emerald-400 animate-pulse" />
              <span>100% Signal · 14ms Latency</span>
            </span>
          </div>

          <div className="flex items-baseline gap-2.5 flex-wrap">
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              <span style={{ color: domainConfig.color }}>
                {title || domainConfig.name}
              </span>
            </h2>
            <p className="text-xs text-slate-400 font-mono">
              {subtitle || domainConfig.description}
            </p>
          </div>
        </div>

        {/* Present Live Data Display HUD */}
        <div className="flex items-center gap-3 bg-slate-950/90 border border-slate-800 p-2.5 rounded-xl shadow-inner">
          <div className="text-right">
            <div className="text-[10px] font-mono text-slate-400 font-semibold uppercase tracking-wider">
              Efficiency Score
            </div>
            <div className="text-2xl sm:text-3xl font-black font-mono tracking-tight text-white tabular-nums flex items-baseline justify-end gap-1.5">
              <span style={{ color: domainConfig.color }}>
                {presentLiveValue.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
              </span>
              <span className="text-base text-emerald-400 font-mono font-bold">
                %
              </span>
            </div>
          </div>

          <div className="h-10 w-[1px] bg-slate-800 hidden sm:block" />

          {/* Demand ÷ Supply Live Breakdown */}
          <div className="hidden sm:flex flex-col text-left">
            <span className="text-[10px] font-mono text-emerald-400 font-bold flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              <span>Demand ÷ Supply × 100</span>
            </span>
            <span className="text-[10px] font-mono text-slate-300">
              {presentLiveDemand.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} ÷ {presentLiveSupply.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} {domainConfig.rawUnit}
            </span>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 2. INTERACTIVE CONTROLS TOOLBAR                         */}
      {/* ======================================================== */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2.5 mb-3 text-xs">
        {/* Stream Status Indicator */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950/90 border border-slate-800 text-teal-400 font-mono font-bold text-xs">
          <Activity className="w-3.5 h-3.5 text-teal-400 animate-pulse" />
          <span>Live 24h Stream</span>
        </div>

        {/* Workable Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
        </div>
      </div>

      {/* ======================================================== */}
      {/* 3. WORKABLE SVG LIVE GRAPH WITH PROGRESSIVE TRACER      */}
      {/* ======================================================== */}
      <div className="relative w-full select-none">
        {/* Floating Active Inspector HUD Overlay */}
        <div className="absolute top-2 left-2 z-20 pointer-events-none flex items-center gap-2 bg-slate-950/85 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-700/80 shadow-md">
          <div
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: inspectedData.isLive ? '#10B981' : domainConfig.color }}
          />
          <span className="text-[11px] font-mono text-slate-300">
            {inspectedData.status}:
          </span>
          <span className="text-xs font-mono font-bold text-white">
            {inspectedData.time}
          </span>
          <span className="text-xs font-mono font-black" style={{ color: domainConfig.color }}>
            ➔ {inspectedData.value}% Efficiency Score
          </span>
          <span className="text-[10px] font-mono text-slate-400 hidden sm:inline">
            ({inspectedData.demand} ÷ {inspectedData.supply} {domainConfig.rawUnit})
          </span>
        </div>

        {/* Main Canvas SVG - Cropped for Sleek Format */}
        <div className="relative w-full h-[140px] sm:h-[165px]">
          <svg
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            className="w-full h-full overflow-visible cursor-crosshair"
            preserveAspectRatio="none"
            onMouseMove={handleSvgMouseMove}
            onMouseLeave={handleSvgMouseLeave}
          >
            <defs>
              {/* Dynamic Live Glowing Gradient for Past / Present telemetry */}
              <linearGradient id={`liveProgGrad_${metricId}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={domainConfig.color} stopOpacity="0.45" />
                <stop offset="60%" stopColor={domainConfig.color} stopOpacity="0.15" />
                <stop offset="100%" stopColor={domainConfig.color} stopOpacity="0.0" />
              </linearGradient>

              {/* Rolling Stream Gradient */}
              <linearGradient id="rollingGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#0D9488" stopOpacity="0.1" />
                <stop offset="80%" stopColor={domainConfig.color} stopOpacity="0.35" />
                <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.5" />
              </linearGradient>

              {/* Animated Laser Pulse for Live Working Wire */}
              <filter id="liveGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Horizontal Guide Grid Lines */}
            <line x1="0" y1={padTop} x2={svgWidth} y2={padTop} stroke="#334155" strokeDasharray="4 4" strokeWidth="1" opacity="0.6" />
            <line x1="0" y1={padTop + usableHeight * 0.33} x2={svgWidth} y2={padTop + usableHeight * 0.33} stroke="#334155" strokeDasharray="4 4" strokeWidth="1" opacity="0.5" />
            <line x1="0" y1={padTop + usableHeight * 0.66} x2={svgWidth} y2={padTop + usableHeight * 0.66} stroke="#334155" strokeDasharray="4 4" strokeWidth="1" opacity="0.5" />
            <line x1="0" y1={svgHeight - padBottom} x2={svgWidth} y2={svgHeight - padBottom} stroke="#475569" strokeWidth="1.2" opacity="0.8" />

            {/* 80% Benchmark Target Guide Line */}
            <line
              x1="0"
              y1={getY(80)}
              x2={svgWidth}
              y2={getY(80)}
              stroke="#059669"
              strokeDasharray="4 4"
              strokeWidth="1.2"
              opacity="0.65"
            />
            <text
              x={svgWidth - 65}
              y={getY(80) - 4}
              fill="#10B981"
              fontSize="9"
              fontFamily="monospace"
              fontWeight="bold"
            >
              Target 80%
            </text>

            {/* ---------------------------------------------------- */}
            {/* MODE A: 24-HOUR PROGRESSIVE STREAM                   */}
            {/* ---------------------------------------------------- */}
            {streamMode === '24h-progressive' && (
              <>
                {/* 1. Past Progressive Shaded Area (Solid & Glowing) */}
                <polygon
                  points={pastPolygonStr}
                  fill={`url(#liveProgGrad_${metricId})`}
                  className="transition-all duration-300"
                />

                {/* 3. Future Projected Curve (Dashed & Translucent) */}
                <polyline
                  points={futurePointsStr}
                  fill="none"
                  stroke={domainConfig.color}
                  strokeWidth="2.2"
                  strokeDasharray="5 5"
                  opacity="0.4"
                  strokeLinecap="round"
                />

                {/* 4. Past Recorded Curve (Solid, Vivid & Glowing) */}
                <polyline
                  points={pastPointsStr}
                  fill="none"
                  stroke={domainConfig.color}
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  filter="url(#liveGlow)"
                />

                {/* 5. Animated Laser Scan Wave moving forward with time */}
                <line
                  x1={liveX}
                  y1={padTop}
                  x2={liveX}
                  y2={svgHeight - padBottom}
                  stroke="#FDE047"
                  strokeWidth="2"
                  strokeDasharray="4 2"
                  className="animate-pulse"
                />

                {/* 6. Present Live Radar Beacon on the curve */}
                <g transform={`translate(${liveX}, ${liveY})`}>
                  {/* Outer pulsating sonar ring */}
                  <circle
                    r="12"
                    fill="none"
                    stroke="#FDE047"
                    strokeWidth="1.5"
                    opacity="0.6"
                    className="animate-ping"
                  />
                  {/* Middle radiant aura */}
                  <circle
                    r="6.5"
                    fill={domainConfig.color}
                    opacity="0.8"
                    filter="url(#liveGlow)"
                  />
                  {/* Inner brilliant core */}
                  <circle r="3.5" fill="#FFFFFF" stroke="#000000" strokeWidth="0.8" />
                </g>

                {/* 7. Top Live Beacon Badge Label */}
                <g transform={`translate(${liveX}, ${padTop + 4})`}>
                  <rect
                    x="-42"
                    y="-12"
                    width="84"
                    height="18"
                    rx="4"
                    fill="#0F172A"
                    stroke="#FDE047"
                    strokeWidth="1"
                  />
                  <text
                    x="0"
                    y="0"
                    textAnchor="middle"
                    fill="#FDE047"
                    fontSize="9"
                    fontFamily="monospace"
                    fontWeight="bold"
                  >
                    ● LIVE NOW
                  </text>
                </g>

                {/* 8. Interactive Hourly Nodes */}
                {hourly24Data.map((d, i) => {
                  const cx = (i / 23) * svgWidth;
                  const cy = getY(d.value);
                  const isHovered = hoveredPointIndex === i;

                  return (
                    <g key={i} className="cursor-pointer" onMouseEnter={() => setHoveredPointIndex(i)}>
                      <circle
                        cx={cx}
                        cy={cy}
                        r={isHovered ? '5' : d.isPastOrPresent ? '2.5' : '1.5'}
                        fill={isHovered ? '#FFFFFF' : d.isPastOrPresent ? domainConfig.color : '#64748B'}
                        stroke={isHovered ? domainConfig.color : 'none'}
                        strokeWidth={isHovered ? '2' : '0'}
                      />
                      <rect x={cx - 10} y={padTop} width="20" height={usableHeight} fill="transparent" />
                    </g>
                  );
                })}
              </>
            )}

            {/* ---------------------------------------------------- */}
            {/* MODE B: LIVE ROLLING HIGH-FREQUENCY STREAM          */}
            {/* ---------------------------------------------------- */}
            {streamMode === 'rolling-live' && (
              <>
                {/* 1. Shaded area below rolling curve */}
                <polygon
                  points={rollingPolygonStr}
                  fill="url(#rollingGrad)"
                  className="transition-all duration-300"
                />

                {/* 2. Vivid live rolling polyline */}
                <polyline
                  points={rollingPointsStr}
                  fill="none"
                  stroke={domainConfig.color}
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  filter="url(#liveGlow)"
                />

                {/* 3. Rolling nodes */}
                {rollingBuffer.map((b, i) => {
                  const x = (i / (rollingBuffer.length - 1)) * svgWidth;
                  const y = getY(b.value);
                  const isLast = i === rollingBuffer.length - 1;

                  return (
                    <g key={i}>
                      <circle
                        cx={x}
                        cy={y}
                        r={isLast ? '6' : '2'}
                        fill={isLast ? '#FDE047' : domainConfig.color}
                        stroke={isLast ? '#FFFFFF' : 'none'}
                        strokeWidth={isLast ? '2' : '0'}
                      />
                      {isLast && (
                        <circle
                          cx={x}
                          cy={y}
                          r="14"
                          fill="none"
                          stroke="#FDE047"
                          strokeWidth="1.5"
                          className="animate-ping"
                        />
                      )}
                    </g>
                  );
                })}

                {/* 4. Live edge indicator at rightmost margin */}
                <line
                  x1={svgWidth - 4}
                  y1={padTop}
                  x2={svgWidth - 4}
                  y2={svgHeight - padBottom}
                  stroke="#10B981"
                  strokeWidth="2"
                  className="animate-pulse"
                />
              </>
            )}

            {/* ---------------------------------------------------- */}
            {/* INSPECTION CURSOR LINE ON USER HOVER / SCRUB        */}
            {/* ---------------------------------------------------- */}
            {scrubRatio !== null && (
              <g>
                <line
                  x1={inspectedData.x}
                  y1={padTop}
                  x2={inspectedData.x}
                  y2={svgHeight - padBottom}
                  stroke="#06B6D4"
                  strokeWidth="1.5"
                  strokeDasharray="2 2"
                />
                <circle
                  cx={inspectedData.x}
                  cy={inspectedData.y}
                  r="5.5"
                  fill="#06B6D4"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />
              </g>
            )}
          </svg>
        </div>

        {/* ======================================================== */}
        {/* 4. TIME X-AXIS TICKS & PRESENT TIME MARKER              */}
        {/* ======================================================== */}
        <div className="flex justify-between items-center text-[10px] font-mono text-slate-400 mt-1 pt-1.5 border-t border-slate-800">
          {streamMode === '24h-progressive' ? (
            <>
              <span>00:00</span>
              <span>04:00</span>
              <span>08:00</span>
              <span>12:00</span>
              <span>16:00</span>
              <span>20:00</span>
              <span className="text-amber-400 font-bold">23:59 (Today)</span>
            </>
          ) : (
            <>
              <span>-60s (Past)</span>
              <span>-45s</span>
              <span>-30s</span>
              <span>-15s</span>
              <span className="text-emerald-400 font-bold flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                NOW (Live Stream)
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
