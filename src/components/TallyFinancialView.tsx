import React, { useState, useMemo } from 'react';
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
  Building2,
  Calendar,
  Filter,
  Search,
  Download,
  RefreshCw,
  ExternalLink,
  ChevronRight,
  ChevronDown,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Layers,
  PieChart,
  BarChart3,
  Clock,
  X,
  Activity,
  Info,
  SlidersHorizontal,
  Compass,
  FileSpreadsheet,
  Gauge,
  Check,
} from 'lucide-react';
import { useSensorData } from '../context/SensorDataContext';
import { CampusId, HealthMetricId, HEALTH_METRIC_SLUGS } from '../types';
import { CAMPUS_OPTIONS } from '../data/sensorSimulation';
import { TallyDataSource } from '../types/tallyTypes';

type TimeGranularity = 'Hourly' | 'Daily' | 'Weekly' | 'Monthly';
type ResourceFlowDomain = 'energy' | 'water' | 'waste' | 'emissions';

interface TallyFinancialViewProps {
  onNavigateDomain?: (domainId: HealthMetricId) => void;
  onSwitchToExistingReports?: () => void;
}

export const TallyFinancialView: React.FC<TallyFinancialViewProps> = ({
  onNavigateDomain,
  onSwitchToExistingReports,
}) => {
  const {
    dayData,
    selectedCampusId,
    setSelectedCampus,
    selectedCampus,
    lastUpdatedTime,
    triggerManualRefresh,
  } = useSensorData();

  // Navigation to dedicated domain webpage (not popup)
  const handleDomainClick = (domainId: HealthMetricId, e?: React.MouseEvent) => {
    if (e) {
      if (e.ctrlKey || e.metaKey || e.button === 1) {
        return; // allow user to open in new tab if requested
      }
      e.preventDefault();
    }
    if (onNavigateDomain) {
      onNavigateDomain(domainId);
    } else if (typeof window !== 'undefined') {
      const slug = HEALTH_METRIC_SLUGS[domainId] || domainId;
      window.location.href = `/campus-health/${slug}`;
    }
  };

  // TOP FILTER BAR STATES
  const [activeCampusFilter, setActiveCampusFilter] = useState<CampusId | 'all'>(selectedCampusId);
  const [dateRange, setDateRange] = useState<string>('Selected Date');
  const [timeGranularity, setTimeGranularity] = useState<TimeGranularity>('Hourly');
  const [dataSource, setDataSource] = useState<TallyDataSource>('Demo / Simulated Data');
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  // RESOURCE FLOW SELECTOR (Panel 11)
  const [resourceFlowType, setResourceFlowType] = useState<ResourceFlowDomain>('energy');

  // SNAPSHOT TABLE FILTERS (Panel 12)
  const [snapshotSearch, setSnapshotSearch] = useState<string>('');
  const [snapshotStatusFilter, setSnapshotStatusFilter] = useState<string>('ALL');

  // TOOLTIP HOVER STATE
  const [hoverTooltip, setHoverTooltip] = useState<{
    x: number;
    y: number;
    title: string;
    value: string;
    sub?: string;
  } | null>(null);

  // Keep campus filter in sync if user changes it globally
  React.useEffect(() => {
    if (activeCampusFilter !== 'all') {
      setActiveCampusFilter(selectedCampusId);
    }
  }, [selectedCampusId]);

  // Handle Campus selection
  const handleCampusChange = (campus: CampusId | 'all') => {
    setActiveCampusFilter(campus);
    if (campus !== 'all') {
      setSelectedCampus(campus);
    }
  };

  // Campus scale factor for multi-campus adjustments
  const campusScale = useMemo(() => {
    if (activeCampusFilter === 'all') return 3.04;
    if (activeCampusFilter === 'north') return 1.0;
    if (activeCampusFilter === 'south') return 0.82;
    if (activeCampusFilter === 'east') return 0.68;
    return 0.54;
  }, [activeCampusFilter]);

  // Manual refresh handler
  const handleRefresh = () => {
    setIsRefreshing(true);
    triggerManualRefresh();
    setTimeout(() => {
      setIsRefreshing(false);
      setExportNotice('Dashboard KPIs & telemetry updated successfully.');
      setTimeout(() => setExportNotice(null), 3500);
    }, 600);
  };

  // Export CSV handler
  const handleExportData = () => {
    const campusLabel =
      activeCampusFilter === 'all'
        ? 'All Campuses'
        : CAMPUS_OPTIONS.find((c) => c.id === activeCampusFilter)?.name || 'Campus';

    const timestamp = new Date().toISOString();
    const filename = `Sustainability_KPI_Dashboard_${campusLabel.replace(/\s+/g, '_')}_${timestamp.slice(0, 10)}.csv`;

    const csvContent =
      `PRAGYADRISHTI - FACILITY SUSTAINABILITY & OPERATIONS KPI DASHBOARD\n` +
      `Campus: ${campusLabel}\n` +
      `Date Range: ${dateRange}\n` +
      `Granularity: ${timeGranularity}\n` +
      `Data Source: ${dataSource}\n` +
      `Generated At: ${timestamp}\n\n` +
      `DOMAIN,METRIC,VALUE,UNIT,STATUS,TARGET_BENCHMARK\n` +
      `Energy Grid & Solar,Total Electricity Consumed,${Math.round(dayData.summary.energyTodayKWh * campusScale)},kWh,Optimal,Target <= 4500 kWh\n` +
      `Energy Grid & Solar,Rooftop Solar Generated,${Math.round(dayData.summary.solarGeneratedKWh * campusScale)},kWh,Generating,Target >= 1200 kWh\n` +
      `Energy Grid & Solar,Peak Demand,${Math.round(dayData.summary.energyPeakKW * campusScale)},kW,Controlled,Target <= 600 kW\n` +
      `Water Flow,Total Water Consumed,${(dayData.summary.waterTodayKL * campusScale).toFixed(1)},kL,${dayData.summary.waterLeakActive ? 'Watch' : 'Nominal'},Target <= 240 kL\n` +
      `Water Flow,STP Greywater Recycled,${(dayData.summary.greywaterKL * campusScale).toFixed(1)},kL,Active,Target >= 80 kL\n` +
      `Smart Waste,Organic Waste Diverted,${Math.round(dayData.summary.wasteDivertedKg * campusScale)},kg,Optimal,Target >= 300 kg\n` +
      `Air Quality,Average PM2.5,${dayData.summary.airAvgPM25},ug/m3,${dayData.summary.airAQICategory},Target <= 60 ug/m3\n` +
      `Air Quality,Average AQI,${Math.round(dayData.summary.airAvgPM25 * 1.8)},AQI Index,Controlled,Safe Guideline\n` +
      `Traffic Transit,Vehicles Logged,${Math.round(dayData.trafficDomain.vehiclesToday * campusScale)},Vehicles,Optimal,Gate Delay <= 5m\n` +
      `Parking & EV,Occupancy Rate,${dayData.parkingDomain.occupancyPercent},%,Nominal,Target <= 90%\n` +
      `Equipment Reliability,Health Score,${dayData.equipmentDomain.avgHealthScore},%,${dayData.equipmentDomain.avgHealthScore >= 90 ? 'Optimal' : 'Watch'},Target >= 90%\n` +
      `Safety Incidents,Active Incidents,${dayData.safetyDomain.activeIncidentsCount},Count,Controlled,Target 0 Alerts\n` +
      `Carbon Emissions,Scope 2 Footprint,${(dayData.emissionsDomain.todayTonsCO2 * campusScale).toFixed(2)},Tons CO2,Pacing Target,Target <= 4.0 Tons\n` +
      `Carbon Emissions,Solar Avoided,${Math.round(dayData.emissionsDomain.solarAvoidedKgCO2 * campusScale)},kg CO2,Avoided,Clean Offset\n` +
      `Climate,Ambient Temperature,${dayData.climateDomain.temperatureC},deg C,Nominal,Target Setpoint 24C\n` +
      `Climate,Relative Humidity,${dayData.climateDomain.humidityPercent},%,Nominal,Comfort 40-60%\n`;

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setExportNotice(`Exported ${filename} successfully.`);
    setTimeout(() => setExportNotice(null), 4000);
  };

  // Hourly energy trend for Panel 1 (from dayData.hourlyData)
  const hourlyEnergyData = useMemo(() => {
    return (dayData.hourlyData || []).map((pt) => {
      const mult = campusScale;
      const hourLabel = pt.hour;
      const grid = Math.round(Math.max(0, pt.netLoad) * mult);
      const solar = Math.round(pt.solar * mult);
      const demand = Math.round(pt.load * mult);
      return { hourLabel, hour: pt.hourNum, grid, solar, demand };
    });
  }, [dayData.hourlyData, campusScale]);

  // Hourly traffic trend for Panel 5
  const hourlyTrafficData = useMemo(() => {
    return (dayData.hourlyData || []).map((pt) => {
      const total = Math.round(pt.trafficCount * campusScale);
      const isMorning = pt.hourNum >= 8 && pt.hourNum <= 10;
      const entries = Math.round(total * (isMorning ? 0.75 : 0.45));
      const exits = Math.max(0, total - entries);
      return {
        hourLabel: pt.hour,
        hour: pt.hourNum,
        entries,
        exits,
        total,
      };
    });
  }, [dayData.hourlyData, campusScale]);

  // Hourly air quality for Panel 4 (from dayData.hourlyData)
  const hourlyAirData = useMemo(() => {
    return (dayData.hourlyData || []).map((pt) => ({
      hourLabel: pt.hour,
      hour: pt.hourNum,
      aqi: Math.round(pt.pm25 * 1.8),
      pm25: pt.pm25,
      pm10: Math.round(pt.pm25 * 1.55),
      co2: pt.co2,
    }));
  }, [dayData.hourlyData]);

  // Hourly climate for Panel 10 (from dayData.climateDomain and dayData.hourlyData)
  const hourlyClimateData = useMemo(() => {
    const baseHum = dayData.climateDomain.humidityPercent;
    return (dayData.hourlyData || []).map((pt) => ({
      hourLabel: pt.hour,
      hour: pt.hourNum,
      outdoorTemp: pt.temperatureC,
      humidity: Math.max(30, Math.min(95, baseHum)),
      indoorTemp: 24.0,
    }));
  }, [dayData.hourlyData, dayData.climateDomain]);

  // All 10 domains snapshot data for Panel 12
  const snapshotData = useMemo(() => {
    return [
      {
        id: 'energy' as HealthMetricId,
        domain: 'Energy Grid & Solar PV',
        icon: Zap,
        color: '#F59E0B',
        status: dayData.summary.solarOffsetPercent >= 28 ? 'Optimal' : 'Watch',
        metric: `${Math.round(dayData.summary.energyTodayKWh * campusScale)} kWh`,
        subMetric: `${dayData.summary.solarOffsetPercent}% Solar Offset (${Math.round(dayData.summary.solarGeneratedKWh * campusScale)} kWh)`,
        targetBenchmark: 'Target: <= 4,500 kWh (>= 30% Solar)',
        source: 'Substation SCADA & Solar Inverters',
        lastUpdated: lastUpdatedTime,
      },
      {
        id: 'water' as HealthMetricId,
        domain: 'Water & Ultrasonic Flow',
        icon: Droplets,
        color: '#22D3EE',
        status: dayData.summary.waterLeakActive ? 'Watch' : 'Optimal',
        metric: `${(dayData.summary.waterTodayKL * campusScale).toFixed(1)} kL`,
        subMetric: dayData.summary.waterLeakActive ? 'Hostel B Flow Anomaly' : `${dayData.summary.greywaterOffsetPercent}% STP Offset`,
        targetBenchmark: 'Target: <= 240 kL (Zero Leak)',
        source: 'Ultrasonic Flow & Sump Telemetry',
        lastUpdated: lastUpdatedTime,
      },
      {
        id: 'waste' as HealthMetricId,
        domain: 'Smart Waste & Composting',
        icon: Trash2,
        color: '#10B981',
        status: dayData.summary.wasteBinsAtRisk > 0 ? 'Watch' : 'Optimal',
        metric: `${Math.round(dayData.summary.wasteDivertedKg * campusScale)} kg`,
        subMetric: `${dayData.summary.wasteAvgFill}% Avg Bin Fill Level`,
        targetBenchmark: 'Target: >= 300 kg Diverted',
        source: 'Optical Smart Bin IoT Mesh',
        lastUpdated: lastUpdatedTime,
      },
      {
        id: 'air' as HealthMetricId,
        domain: 'Air Quality & Micro-Particles',
        icon: Wind,
        color: '#06B6D4',
        status: dayData.summary.airAvgPM25 <= 60 ? 'Optimal' : 'Watch',
        metric: `${dayData.summary.airAvgPM25} µg/m³`,
        subMetric: `AQI Category: ${dayData.summary.airAQICategory}`,
        targetBenchmark: 'Target: <= 60 µg/m³ (Nominal AQI)',
        source: 'Laser Scattering Particulate Station',
        lastUpdated: lastUpdatedTime,
      },
      {
        id: 'traffic' as HealthMetricId,
        domain: 'Traffic & Vehicle Gate Flow',
        icon: Car,
        color: '#6366F1',
        status: 'Optimal',
        metric: `${Math.round(dayData.trafficDomain.vehiclesToday * campusScale)} Vehicles`,
        subMetric: `${Math.round(dayData.trafficDomain.entriesToday * campusScale)} In / ${Math.round(dayData.trafficDomain.exitsToday * campusScale)} Out`,
        targetBenchmark: 'Target: Peak Gate Delay <= 5m',
        source: 'ANPR Gate Corridor Scanners',
        lastUpdated: lastUpdatedTime,
      },
      {
        id: 'parking' as HealthMetricId,
        domain: 'Parking & EV Charging Bays',
        icon: CircleParking,
        color: '#8B5CF6',
        status: dayData.parkingDomain.occupancyPercent <= 90 ? 'Optimal' : 'Watch',
        metric: `${dayData.parkingDomain.occupancyPercent}% Occupied`,
        subMetric: `${dayData.parkingDomain.availableSpaces} Free Bays / 12 EV Bays`,
        targetBenchmark: 'Target: <= 90% Occupancy',
        source: 'Ultrasonic Bay Sensor Grid',
        lastUpdated: lastUpdatedTime,
      },
      {
        id: 'equipment' as HealthMetricId,
        domain: 'Equipment & Asset Reliability',
        icon: Cpu,
        color: '#EC4899',
        status: dayData.equipmentDomain.avgHealthScore >= 90 ? 'Optimal' : 'Watch',
        metric: `${dayData.equipmentDomain.avgHealthScore}% Health`,
        subMetric: `${dayData.equipmentDomain.healthyCount} Optimal / ${dayData.equipmentDomain.attentionCount} Watch`,
        targetBenchmark: 'Target: >= 95% Reliability',
        source: 'BMS Vibration & Thermal Sentinel',
        lastUpdated: lastUpdatedTime,
      },
      {
        id: 'safety' as HealthMetricId,
        domain: 'Safety Incidents & Response',
        icon: ShieldAlert,
        color: '#EF4444',
        status: dayData.safetyDomain.activeIncidentsCount === 0 ? 'Optimal' : 'Watch',
        metric: `${dayData.safetyDomain.activeIncidentsCount} Active Issues`,
        subMetric: `${dayData.safetyDomain.incidentsTodayCount} Total Logged Today`,
        targetBenchmark: 'Target: 0 Active Incidents',
        source: 'Campus Security & EHS Incident Desk',
        lastUpdated: lastUpdatedTime,
      },
      {
        id: 'emissions' as HealthMetricId,
        domain: 'Carbon Emissions & Offsets',
        icon: Factory,
        color: '#14B8A6',
        status: 'Optimal',
        metric: `${(dayData.emissionsDomain.todayTonsCO2 * campusScale).toFixed(2)} T CO₂`,
        subMetric: `Avoided: ${Math.round(dayData.emissionsDomain.solarAvoidedKgCO2 * campusScale)} kg CO₂`,
        targetBenchmark: 'Target: <= 4.00 T CO₂e / day',
        source: 'GHG Accounting Protocol Engine',
        lastUpdated: lastUpdatedTime,
      },
      {
        id: 'climate' as HealthMetricId,
        domain: 'Climate & Weather Resilience',
        icon: CloudSun,
        color: '#F97316',
        status: 'Optimal',
        metric: `${dayData.climateDomain.temperatureC}°C / ${dayData.climateDomain.humidityPercent}% RH`,
        subMetric: `Condition: ${dayData.climateDomain.condition}`,
        targetBenchmark: 'Target: Heat Index Nominal',
        source: 'Quadrangle Meteorological Mast',
        lastUpdated: lastUpdatedTime,
      },
    ];
  }, [dayData, campusScale, lastUpdatedTime]);

  // Filtered snapshot table rows
  const filteredSnapshotRows = useMemo(() => {
    return snapshotData.filter((row) => {
      const matchesSearch =
        row.domain.toLowerCase().includes(snapshotSearch.toLowerCase()) ||
        row.source.toLowerCase().includes(snapshotSearch.toLowerCase()) ||
        row.metric.toLowerCase().includes(snapshotSearch.toLowerCase());
      const matchesStatus =
        snapshotStatusFilter === 'ALL' || row.status === snapshotStatusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [snapshotData, snapshotSearch, snapshotStatusFilter]);

  return (
    <div className="space-y-6 pb-12 animate-fade-in text-white">
      {/* ======================================================== */}
      {/* 1. TOP HEADER & FILTER BAR                               */}
      {/* ======================================================== */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#0D1D34]/95 border border-[#183957] shadow-[0_12px_36px_rgba(7,20,38,0.7)] backdrop-blur-2xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Title & Subtitle */}
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#22D3EE]">
                Integrated Sustainability Intelligence
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-[#F8FAFC] tracking-tight">
              Facility Sustainability &amp; Operations KPI Dashboard
            </h1>
            <p className="text-xs sm:text-sm text-[#94A3B8] font-medium">
              Campus Resource, Environmental and Operational Performance
            </p>
          </div>

          {/* Quick Actions: Export & Existing Reports Link */}
          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
            {onSwitchToExistingReports && (
              <button
                type="button"
                onClick={onSwitchToExistingReports}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#10233D] hover:bg-[#122945] border border-[#183957] hover:border-[#4F8CFF]/50 text-[#F8FAFC] text-xs font-bold shadow-md transition-all cursor-pointer hover:scale-[1.02] active:scale-95"
                title="View 5-Day Generation vs Consumption Column Graph in Existing Reports"
              >
                <BarChart3 className="w-3.5 h-3.5 text-[#4F8CFF]" />
                <span>Existing Reports (5-Day Graph)</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleExportData}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#22D3EE] to-[#4F8CFF] text-[#071426] text-xs font-bold shadow-md shadow-[#22D3EE]/20 transition-all cursor-pointer hover:brightness-110 active:scale-95"
              title="Download Dashboard KPI CSV"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Dashboard</span>
            </button>
          </div>
        </div>

        {/* CONTROLS ROW: Campus, Date Range, Granularity, Data Source, Last Updated & Refresh */}
        <div className="mt-4 pt-4 border-t border-[#183957] flex flex-wrap items-center justify-between gap-3 text-xs">
          {/* Left Group: Campus, Date, Granularity */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Campus Selector */}
            <div className="flex items-center gap-1.5 bg-[#10233D] border border-[#183957] rounded-xl px-2.5 py-1.5 shadow-inner">
              <Building2 className="w-3.5 h-3.5 text-[#22D3EE] shrink-0" />
              <label htmlFor="dashboard-campus-select" className="text-[11px] text-[#94A3B8] font-medium shrink-0">
                Campus:
              </label>
              <select
                id="dashboard-campus-select"
                value={activeCampusFilter}
                onChange={(e) => handleCampusChange(e.target.value as CampusId | 'all')}
                className="bg-transparent text-[#F8FAFC] font-bold text-xs focus:outline-none cursor-pointer pr-1"
              >
                <option value="all" className="bg-[#10233D] text-[#F8FAFC]">All Campuses</option>
                <option value="north" className="bg-[#10233D] text-[#F8FAFC]">North Campus</option>
                <option value="south" className="bg-[#10233D] text-[#F8FAFC]">South Campus</option>
                <option value="east" className="bg-[#10233D] text-[#F8FAFC]">East Campus</option>
                <option value="west" className="bg-[#10233D] text-[#F8FAFC]">West Campus</option>
              </select>
            </div>

            {/* Date Range Selector */}
            <div className="flex items-center gap-1.5 bg-[#10233D] border border-[#183957] rounded-xl px-2.5 py-1.5 shadow-inner">
              <Calendar className="w-3.5 h-3.5 text-[#22D3EE] shrink-0" />
              <label htmlFor="dashboard-daterange-select" className="text-[11px] text-[#94A3B8] font-medium shrink-0">
                Range:
              </label>
              <select
                id="dashboard-daterange-select"
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="bg-transparent text-[#F8FAFC] font-bold text-xs focus:outline-none cursor-pointer pr-1"
              >
                <option value="Selected Date" className="bg-[#10233D] text-[#F8FAFC]">Selected Date ({dayData.formattedDate})</option>
                <option value="Current Week" className="bg-[#10233D] text-[#F8FAFC]">Current Week</option>
                <option value="Current Month (Sep 2026)" className="bg-[#10233D] text-[#F8FAFC]">Current Month (Sep 2026)</option>
                <option value="Current Quarter (Q2 FY26-27)" className="bg-[#10233D] text-[#F8FAFC]">Current Quarter (Q2 FY26-27)</option>
                <option value="Year to Date" className="bg-[#10233D] text-[#F8FAFC]">Year to Date (FY 2026-27)</option>
              </select>
            </div>

            {/* Time Granularity Tabs */}
            <div className="flex items-center bg-[#10233D] border border-[#183957] rounded-xl p-0.5 shadow-inner">
              {(['Hourly', 'Daily', 'Weekly', 'Monthly'] as TimeGranularity[]).map((gran) => (
                <button
                  key={gran}
                  type="button"
                  onClick={() => setTimeGranularity(gran)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                    timeGranularity === gran
                      ? 'bg-gradient-to-r from-[#22D3EE] to-[#4F8CFF] text-[#071426] shadow-sm'
                      : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  {gran}
                </button>
              ))}
            </div>
          </div>

          {/* Right Group: Data Source, Timestamp, Refresh */}
          <div className="flex items-center gap-3">
            {/* Data Source Indicator */}
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#10233D] border border-[#183957] text-[11px]">
              <span className="text-[#94A3B8]">Source:</span>
              <span className="font-mono font-bold text-[#22D3EE]">{dataSource}</span>
            </div>

            {/* Last Updated Timestamp */}
            <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#94A3B8]">
              <Clock className="w-3.5 h-3.5 text-[#22D3EE]" />
              <span>Updated: {lastUpdatedTime}</span>
            </div>

            {/* Refresh Button */}
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="p-1.5 px-2.5 rounded-xl bg-[#10233D] hover:bg-[#122945] border border-[#183957] text-[#F8FAFC] text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 disabled:opacity-50"
              title="Refresh dashboard telemetry"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[#22D3EE] ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Optional Notification Toast */}
        {exportNotice && (
          <div className="mt-3 p-2.5 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-200 text-xs flex items-center gap-2 animate-fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{exportNotice}</span>
          </div>
        )}
      </div>

      {/* ======================================================== */}
      {/* 2. MULTI-PANEL DASHBOARD GRID (12 PANELS)                */}
      {/* ======================================================== */}

      {/* ----------------- ROW 1 ----------------- */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* PANEL 1: ENERGY GRID & SOLAR PV (Wide, 2 Cols) */}
        <div className="lg:col-span-2 p-4 sm:p-5 rounded-2xl bg-[#0D1D34] border border-[#183957] shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center">
                  <Zap className="w-4 h-4 text-amber-400" />
                </div>
                <div>
                  <a
                    href={`/campus-health/${HEALTH_METRIC_SLUGS['energy']}`}
                    onClick={(e) => handleDomainClick('energy', e)}
                    className="text-sm font-extrabold text-white hover:text-[#22D3EE] transition-colors cursor-pointer flex items-center gap-1.5"
                    title="Open Electricity Consumption Webpage"
                  >
                    <span>1. ELECTRICITY CONSUMPTION &amp; SOLAR PV</span>
                    <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-[#22D3EE]" />
                  </a>
                  <span className="text-[10px] text-slate-400">Demand vs Solar Generation (kWh &amp; kW)</span>
                </div>
              </div>

            </div>

            {/* KPI Badges */}
            <div className="grid grid-cols-4 gap-2 my-3 text-xs">
              <div className="p-2 rounded-xl bg-black/40 border border-white/[0.06]">
                <div className="text-[9px] uppercase text-slate-400 font-bold">Consumption</div>
                <div className="font-mono font-bold text-white mt-0.5">
                  {Math.round(dayData.summary.energyTodayKWh * campusScale)} kWh
                </div>
              </div>
              <div className="p-2 rounded-xl bg-black/40 border border-white/[0.06]">
                <div className="text-[9px] uppercase text-slate-400 font-bold">Solar PV Yield</div>
                <div className="font-mono font-bold text-amber-300 mt-0.5">
                  {Math.round(dayData.summary.solarGeneratedKWh * campusScale)} kWh
                </div>
              </div>
              <div className="p-2 rounded-xl bg-black/40 border border-white/[0.06]">
                <div className="text-[9px] uppercase text-slate-400 font-bold">Peak Demand</div>
                <div className="font-mono font-bold text-cyan-300 mt-0.5">
                  {Math.round(dayData.summary.energyPeakKW * campusScale)} kW
                </div>
              </div>
              <div className="p-2 rounded-xl bg-black/40 border border-white/[0.06]">
                <div className="text-[9px] uppercase text-slate-400 font-bold">Solar Offset</div>
                <div className="font-mono font-bold text-emerald-400 mt-0.5">
                  {dayData.summary.solarOffsetPercent}%
                </div>
              </div>
            </div>

            {/* Interactive SVG Comparison Chart */}
            <div className="h-44 w-full relative">
              <svg className="w-full h-full" viewBox="0 0 500 160" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="solarGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.0" />
                  </linearGradient>
                  <linearGradient id="gridGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                {/* Horizontal Guide Lines */}
                <line x1="0" y1="40" x2="500" y2="40" stroke="#ffffff" strokeOpacity="0.07" strokeDasharray="3 3" />
                <line x1="0" y1="80" x2="500" y2="80" stroke="#ffffff" strokeOpacity="0.07" strokeDasharray="3 3" />
                <line x1="0" y1="120" x2="500" y2="120" stroke="#ffffff" strokeOpacity="0.07" strokeDasharray="3 3" />

                {/* Render Bars and Lines */}
                {hourlyEnergyData.map((pt, i) => {
                  const x = 20 + i * (460 / Math.max(1, hourlyEnergyData.length - 1));
                  const gridHeight = Math.min(130, Math.max(8, (pt.grid / 500) * 110));
                  const solarHeight = Math.min(130, Math.max(0, (pt.solar / 500) * 110));
                  const yGrid = 140 - gridHeight;
                  const ySolar = 140 - solarHeight;

                  return (
                    <g
                      key={pt.hour}
                      className="cursor-pointer group"
                      onMouseEnter={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        setHoverTooltip({
                          x: rect.left + rect.width / 2,
                          y: rect.top,
                          title: `Hour ${pt.hourLabel}`,
                          value: `Grid: ${pt.grid} kW | Solar: ${pt.solar} kW`,
                          sub: `Total Demand: ${pt.demand} kW`,
                        });
                      }}
                      onMouseLeave={() => setHoverTooltip(null)}
                    >
                      {/* Grid Demand Bar */}
                      <rect
                        x={x - 6}
                        y={yGrid}
                        width="5"
                        height={gridHeight}
                        rx="1.5"
                        fill="#3B82F6"
                        className="group-hover:fill-cyan-300 transition-colors"
                      />
                      {/* Solar Generation Bar */}
                      <rect
                        x={x}
                        y={ySolar}
                        width="5"
                        height={solarHeight}
                        rx="1.5"
                        fill="#F59E0B"
                        className="group-hover:fill-yellow-200 transition-colors"
                      />
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-[11px]">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1 text-blue-400">
                <span className="w-2.5 h-2.5 rounded bg-blue-500 inline-block" /> Grid Supply
              </span>
              <span className="flex items-center gap-1 text-amber-400">
                <span className="w-2.5 h-2.5 rounded bg-amber-500 inline-block" /> Solar PV
              </span>
            </div>
            <span className="font-mono text-emerald-300">
              Net Grid Draw: {Math.round(dayData.summary.energyTodayKWh * campusScale - dayData.summary.solarGeneratedKWh * campusScale).toLocaleString('en-IN')} kWh
            </span>
          </div>
        </div>

        {/* PANEL 2: WATER FLOW (1 Col) */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#0D1D34] border border-[#183957] shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center">
                  <Droplets className="w-4 h-4 text-cyan-400" />
                </div>
                <div>
                  <a
                    href={`/campus-health/${HEALTH_METRIC_SLUGS['water']}`}
                    onClick={(e) => handleDomainClick('water', e)}
                    className="text-sm font-extrabold text-white hover:text-[#22D3EE] transition-colors cursor-pointer flex items-center gap-1"
                    title="Open Water Usage Webpage"
                  >
                    <span>2. WATER USAGE &amp; FLOW</span>
                    <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-[#22D3EE]" />
                  </a>
                  <span className="text-[10px] text-slate-400">Supply vs Recycled Greywater (kL)</span>
                </div>
              </div>

            </div>

            {/* KPI Metrics */}
            <div className="grid grid-cols-2 gap-2 my-3 text-xs">
              <div className="p-2 rounded-xl bg-black/40 border border-white/[0.06]">
                <div className="text-[9px] uppercase text-slate-400 font-bold">Total Consumed</div>
                <div className="font-mono font-bold text-white mt-0.5">
                  {(dayData.summary.waterTodayKL * campusScale).toFixed(1)} kL
                </div>
              </div>
              <div className="p-2 rounded-xl bg-black/40 border border-white/[0.06]">
                <div className="text-[9px] uppercase text-slate-400 font-bold">STP Recycled</div>
                <div className="font-mono font-bold text-cyan-300 mt-0.5">
                  {(dayData.summary.greywaterKL * campusScale).toFixed(1)} kL
                </div>
              </div>
            </div>

            {/* Flow Visual Breakdown */}
            <div className="space-y-2 text-xs my-2">
              <div className="flex items-center justify-between">
                <span className="text-slate-300">Municipal Sump Inflow:</span>
                <span className="font-mono font-bold text-white">{(dayData.summary.waterTodayKL * campusScale * 0.72).toFixed(1)} kL</span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div className="bg-cyan-500 h-full rounded-full" style={{ width: '72%' }} />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-300">STP Treated Greywater:</span>
                <span className="font-mono font-bold text-emerald-400">{(dayData.summary.greywaterKL * campusScale).toFixed(1)} kL ({dayData.summary.greywaterOffsetPercent}%)</span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${dayData.summary.greywaterOffsetPercent}%` }} />
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-slate-300">Plumbing Integrity:</span>
                <span className={`font-bold ${dayData.summary.waterLeakActive ? 'text-rose-400' : 'text-emerald-400'}`}>
                  {dayData.summary.waterLeakActive ? 'Hostel B Anomaly Active' : 'Optimal (Zero Leak)'}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-slate-400">
            <span>STP Greywater Recycled: {(dayData.summary.greywaterKL * campusScale).toFixed(1)} kL</span>
            <span className="font-mono text-cyan-300">{dayData.summary.greywaterOffsetPercent}% Offset</span>
          </div>
        </div>

        {/* PANEL 3: SMART WASTE & DISASTER MANAGEMENT (1 Col) */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#0D1D34] border border-[#183957] shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center">
                  <Trash2 className="w-4 h-4 text-emerald-400" />
                </div>
                <div>
                  <a
                    href={`/campus-health/${HEALTH_METRIC_SLUGS['waste']}`}
                    onClick={(e) => handleDomainClick('waste', e)}
                    className="text-sm font-extrabold text-white hover:text-[#22D3EE] transition-colors cursor-pointer flex items-center gap-1"
                    title="Open Waste Generation Webpage"
                  >
                    <span>3. WASTE GENERATION &amp; RECYCLING</span>
                    <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-[#22D3EE]" />
                  </a>
                  <span className="text-[10px] text-slate-400">Composting &amp; Emergency Sentinel</span>
                </div>
              </div>

            </div>

            {/* Waste KPIs */}
            <div className="grid grid-cols-2 gap-2 my-3 text-xs">
              <div className="p-2 rounded-xl bg-black/40 border border-white/[0.06]">
                <div className="text-[9px] uppercase text-slate-400 font-bold">Biogas Diverted</div>
                <div className="font-mono font-bold text-emerald-400 mt-0.5">
                  {Math.round(dayData.summary.wasteDivertedKg * campusScale)} kg
                </div>
              </div>
              <div className="p-2 rounded-xl bg-black/40 border border-white/[0.06]">
                <div className="text-[9px] uppercase text-slate-400 font-bold">Avg Bin Fill</div>
                <div className="font-mono font-bold text-amber-300 mt-0.5">
                  {dayData.summary.wasteAvgFill}%
                </div>
              </div>
            </div>

            {/* Routine Waste Stream Table */}
            <div className="space-y-1.5 text-[11px]">
              <div className="flex items-center justify-between text-slate-300 p-1.5 rounded-lg bg-black/30">
                <span>Organic Canteen Scraps:</span>
                <span className="font-mono font-bold text-emerald-400">{Math.round(dayData.summary.wasteDivertedKg * campusScale * 0.65)} kg (Biogas)</span>
              </div>
              <div className="flex items-center justify-between text-slate-300 p-1.5 rounded-lg bg-black/30">
                <span>Dry Recyclable Paper/Plastic:</span>
                <span className="font-mono font-bold text-blue-300">{Math.round(dayData.summary.wasteDivertedKg * campusScale * 0.35)} kg (MRF)</span>
              </div>
            </div>

            {/* Visually Distinct Emergency / Disaster Alert Box */}
            <div className="mt-3 p-2.5 rounded-xl bg-slate-900/90 border border-white/[0.1] text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Active Emergency Sentinel</span>
                </span>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 font-mono">
                  All Clear
                </span>
              </div>
              <p className="text-[11px] text-slate-300 mt-1">
                Zero active disaster alerts recorded. Storm sirens and structural seismic sensors operating nominal.
              </p>
            </div>
          </div>

          <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-slate-400">
            <span>Collection Routes: 100% Cleared</span>
            <span className="font-mono text-emerald-300">Biogas Yield: 18.4 m³</span>
          </div>
        </div>
      </div>

      {/* ----------------- ROW 2 ----------------- */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* PANEL 4: AIR QUALITY & MICRO-PARTICLES (1 Col) */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#0D1D34] border border-[#183957] shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-teal-500/20 border border-teal-500/40 flex items-center justify-center">
                  <Wind className="w-4 h-4 text-teal-400" />
                </div>
                <div>
                  <a
                    href={`/campus-health/${HEALTH_METRIC_SLUGS['air']}`}
                    onClick={(e) => handleDomainClick('air', e)}
                    className="text-sm font-extrabold text-white hover:text-[#22D3EE] transition-colors cursor-pointer flex items-center gap-1"
                    title="Open Air Quality Webpage"
                  >
                    <span>4. AIR QUALITY &amp; PARTICLES</span>
                    <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-[#22D3EE]" />
                  </a>
                  <span className="text-[10px] text-slate-400">AQI, PM2.5, PM10 &amp; CO₂ Levels</span>
                </div>
              </div>

            </div>

            {/* Current Readings */}
            <div className="grid grid-cols-4 gap-1.5 my-3 text-xs">
              <div className="p-2 rounded-xl bg-black/40 border border-white/[0.06] text-center">
                <div className="text-[9px] uppercase text-slate-400 font-bold">AQI</div>
                <div className="font-mono font-bold text-emerald-400 mt-0.5">
                  {Math.round(dayData.summary.airAvgPM25 * 1.8)}
                </div>
              </div>
              <div className="p-2 rounded-xl bg-black/40 border border-white/[0.06] text-center">
                <div className="text-[9px] uppercase text-slate-400 font-bold">PM2.5</div>
                <div className="font-mono font-bold text-cyan-300 mt-0.5">
                  {dayData.summary.airAvgPM25}
                </div>
                <div className="text-[8px] text-slate-400">µg/m³</div>
              </div>
              <div className="p-2 rounded-xl bg-black/40 border border-white/[0.06] text-center">
                <div className="text-[9px] uppercase text-slate-400 font-bold">PM10</div>
                <div className="font-mono font-bold text-amber-300 mt-0.5">
                  {Math.round(dayData.summary.airAvgPM25 * 1.55)}
                </div>
                <div className="text-[8px] text-slate-400">µg/m³</div>
              </div>
              <div className="p-2 rounded-xl bg-black/40 border border-white/[0.06] text-center">
                <div className="text-[9px] uppercase text-slate-400 font-bold">CO₂</div>
                <div className="font-mono font-bold text-purple-300 mt-0.5">
                  {dayData.summary.airPeakCO2}
                </div>
                <div className="text-[8px] text-slate-400">ppm</div>
              </div>
            </div>

            {/* Sparkline / Trend SVG */}
            <div className="h-28 w-full relative my-1">
              <svg className="w-full h-full" viewBox="0 0 300 100" preserveAspectRatio="none">
                <line x1="0" y1="50" x2="300" y2="50" stroke="#ef4444" strokeOpacity="0.4" strokeDasharray="2 2" />
                <polyline
                  fill="none"
                  stroke="#22D3EE"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  points={hourlyAirData
                    .map((pt, i) => {
                      const x = (i / Math.max(1, hourlyAirData.length - 1)) * 300;
                      const y = 90 - Math.min(80, (pt.pm25 / 100) * 80);
                      return `${x},${y}`;
                    })
                    .join(' ')}
                />
              </svg>
            </div>
          </div>

          <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-slate-400">
            <span>Sensors: Main Gate, Quad &amp; Library</span>
            <span className="font-mono text-emerald-400">Threshold: &le; 60 µg/m³</span>
          </div>
        </div>

        {/* PANEL 5: TRAFFIC & VEHICLE GATE FLOW (1 Col) */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#0D1D34] border border-[#183957] shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center">
                  <Car className="w-4 h-4 text-indigo-400" />
                </div>
                <div>
                  <a
                    href={`/campus-health/${HEALTH_METRIC_SLUGS['traffic']}`}
                    onClick={(e) => handleDomainClick('traffic', e)}
                    className="text-sm font-extrabold text-white hover:text-[#22D3EE] transition-colors cursor-pointer flex items-center gap-1"
                    title="Open Traffic Webpage"
                  >
                    <span>5. TRAFFIC &amp; VEHICLE FLOW</span>
                    <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-[#22D3EE]" />
                  </a>
                  <span className="text-[10px] text-slate-400">Hourly Gate Entries &amp; Exits</span>
                </div>
              </div>

            </div>

            {/* Traffic Summary KPIs */}
            <div className="grid grid-cols-3 gap-2 my-3 text-xs">
              <div className="p-2 rounded-xl bg-black/40 border border-white/[0.06]">
                <div className="text-[9px] uppercase text-slate-400 font-bold">Total Inflow</div>
                <div className="font-mono font-bold text-emerald-400 mt-0.5">
                  {Math.round(dayData.trafficDomain.entriesToday * campusScale)} In
                </div>
              </div>
              <div className="p-2 rounded-xl bg-black/40 border border-white/[0.06]">
                <div className="text-[9px] uppercase text-slate-400 font-bold">Total Outflow</div>
                <div className="font-mono font-bold text-amber-300 mt-0.5">
                  {Math.round(dayData.trafficDomain.exitsToday * campusScale)} Out
                </div>
              </div>
              <div className="p-2 rounded-xl bg-black/40 border border-white/[0.06]">
                <div className="text-[9px] uppercase text-slate-400 font-bold">Peak Window</div>
                <div className="font-mono font-bold text-white mt-0.5 text-[11px]">
                  {dayData.trafficDomain.peakPeriod}
                </div>
              </div>
            </div>

            {/* Hourly Traffic Bar Chart */}
            <div className="h-28 w-full relative my-1">
              <svg className="w-full h-full" viewBox="0 0 300 100" preserveAspectRatio="none">
                {hourlyTrafficData.map((pt, i) => {
                  const x = 15 + i * (270 / Math.max(1, hourlyTrafficData.length - 1));
                  const hIn = Math.min(80, (pt.entries / 70) * 75);
                  const hOut = Math.min(80, (pt.exits / 70) * 75);
                  return (
                    <g key={pt.hour}>
                      <rect x={x - 4} y={90 - hIn} width="3.5" height={hIn} rx="1" fill="#6366F1" />
                      <rect x={x + 1} y={90 - hOut} width="3.5" height={hOut} rx="1" fill="#A855F7" />
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-slate-400">
            <span>Main Gate: 72% | Aux Gate 2: 28%</span>
            <span className="font-mono text-white">Avg Delay: {dayData.trafficDomain.avgWaitTimeMinutes}m</span>
          </div>
        </div>

        {/* PANEL 6: PARKING & EV CHARGING BAYS (1 Col) */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#0D1D34] border border-[#183957] shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-purple-500/20 border border-purple-500/40 flex items-center justify-center">
                  <CircleParking className="w-4 h-4 text-purple-400" />
                </div>
                <div>
                  <a
                    href={`/campus-health/${HEALTH_METRIC_SLUGS['parking']}`}
                    onClick={(e) => handleDomainClick('parking', e)}
                    className="text-sm font-extrabold text-white hover:text-[#22D3EE] transition-colors cursor-pointer flex items-center gap-1"
                    title="Open Parking Webpage"
                  >
                    <span>6. PARKING &amp; EV BAYS</span>
                    <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-[#22D3EE]" />
                  </a>
                  <span className="text-[10px] text-slate-400">Bay Occupancy &amp; Smart Charging</span>
                </div>
              </div>

            </div>

            {/* Donut Visual & Stats */}
            <div className="flex items-center gap-4 my-3">
              <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-slate-800"
                    strokeWidth="3.5"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="text-purple-500"
                    strokeDasharray={`${dayData.parkingDomain.occupancyPercent}, 100`}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div className="absolute text-center leading-none">
                  <div className="text-sm font-black text-white font-mono">
                    {dayData.parkingDomain.occupancyPercent}%
                  </div>
                  <div className="text-[8px] text-slate-400 uppercase mt-0.5">Occupied</div>
                </div>
              </div>

              <div className="flex-1 space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Total Bays:</span>
                  <span className="font-mono font-bold text-white">{dayData.parkingDomain.totalSpaces}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Available:</span>
                  <span className="font-mono font-bold text-emerald-400">{dayData.parkingDomain.availableSpaces} open</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Occupied:</span>
                  <span className="font-mono font-bold text-purple-300">{dayData.parkingDomain.occupiedSpaces}</span>
                </div>
              </div>
            </div>

            {/* EV Charging Bays Status */}
            <div className="p-2.5 rounded-xl bg-black/40 border border-white/[0.06] text-xs">
              <div className="flex items-center justify-between font-bold">
                <span className="text-amber-300 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5" />
                  <span>EV Canopy Bays (12 Bays)</span>
                </span>
                <span className="text-emerald-400 font-mono">8 Active / 4 Free</span>
              </div>
              <div className="flex gap-1 mt-2">
                {[...Array(12)].map((_, idx) => (
                  <span
                    key={idx}
                    className={`h-2 flex-1 rounded-sm ${idx < 8 ? 'bg-amber-400' : 'bg-emerald-500'}`}
                    title={idx < 8 ? 'Active Charging (In Use)' : 'Free Bay (Available)'}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-slate-400">
            <span>Fast Chargers: 60 kW DC</span>
            <span className="font-mono text-emerald-400">Uptime: 100%</span>
          </div>
        </div>
      </div>

      {/* ----------------- ROW 3 ----------------- */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* PANEL 7: EQUIPMENT & ASSET RELIABILITY (1 Col) */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#0D1D34] border border-[#183957] shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-pink-500/20 border border-pink-500/40 flex items-center justify-center">
                  <Cpu className="w-4 h-4 text-pink-400" />
                </div>
                <div>
                  <a
                    href={`/campus-health/${HEALTH_METRIC_SLUGS['equipment']}`}
                    onClick={(e) => handleDomainClick('equipment', e)}
                    className="text-sm font-extrabold text-white hover:text-[#22D3EE] transition-colors cursor-pointer flex items-center gap-1"
                    title="Open Equipment Usage Webpage"
                  >
                    <span>7. EQUIPMENT USAGE &amp; ASSET RELIABILITY</span>
                    <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-[#22D3EE]" />
                  </a>
                  <span className="text-[10px] text-slate-400">Electro-Mechanical Machine Health</span>
                </div>
              </div>

            </div>

            {/* Asset Reliability Stats */}
            <div className="grid grid-cols-3 gap-2 my-3 text-xs">
              <div className="p-2 rounded-xl bg-black/40 border border-white/[0.06]">
                <div className="text-[9px] uppercase text-slate-400 font-bold">Health Score</div>
                <div className="font-mono font-bold text-pink-400 mt-0.5">
                  {dayData.equipmentDomain.avgHealthScore}%
                </div>
              </div>
              <div className="p-2 rounded-xl bg-black/40 border border-white/[0.06]">
                <div className="text-[9px] uppercase text-slate-400 font-bold">Healthy Assets</div>
                <div className="font-mono font-bold text-emerald-400 mt-0.5">
                  {dayData.equipmentDomain.healthyCount} / {dayData.equipmentDomain.totalAssets}
                </div>
              </div>
              <div className="p-2 rounded-xl bg-black/40 border border-white/[0.06]">
                <div className="text-[9px] uppercase text-slate-400 font-bold">Attention Due</div>
                <div className="font-mono font-bold text-amber-300 mt-0.5">
                  {dayData.equipmentDomain.attentionCount} Units
                </div>
              </div>
            </div>

            {/* Status Breakdown Bar */}
            <div className="space-y-1.5 text-xs my-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-300">Fleet Operational Status:</span>
                <span className="font-mono text-emerald-400 font-bold">98.4% Uptime</span>
              </div>
              <div className="flex h-2.5 rounded-full overflow-hidden bg-slate-800">
                <div className="bg-emerald-500 h-full" style={{ width: '84%' }} title="Healthy / Optimal" />
                <div className="bg-amber-400 h-full" style={{ width: '12%' }} title="Under Watch / PM Due" />
                <div className="bg-rose-500 h-full" style={{ width: '4%' }} title="Offline / Maintenance" />
              </div>
              <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                <span>Healthy: {dayData.equipmentDomain.healthyCount}</span>
                <span>Watch: {dayData.equipmentDomain.attentionCount}</span>
                <span>Due: {dayData.equipmentDomain.maintenanceDueCount}</span>
                <span>Offline: {Math.max(0, dayData.equipmentDomain.totalAssets - dayData.equipmentDomain.healthyCount - dayData.equipmentDomain.attentionCount)}</span>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-slate-400">
            <span>Critical Assets: Chiller #2, Exhaust #4</span>
            <span className="font-mono text-pink-300">System Availability: 99.4%</span>
          </div>
        </div>

        {/* PANEL 8: SAFETY INCIDENTS & RESPONSIBILITY (1 Col) */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#0D1D34] border border-[#183957] shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-rose-500/20 border border-rose-500/40 flex items-center justify-center">
                  <ShieldAlert className="w-4 h-4 text-rose-400" />
                </div>
                <div>
                  <a
                    href={`/campus-health/${HEALTH_METRIC_SLUGS['safety']}`}
                    onClick={(e) => handleDomainClick('safety', e)}
                    className="text-sm font-extrabold text-white hover:text-[#22D3EE] transition-colors cursor-pointer flex items-center gap-1"
                    title="Open Safety Incidents Webpage"
                  >
                    <span>8. SAFETY INCIDENTS</span>
                    <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-[#22D3EE]" />
                  </a>
                  <span className="text-[10px] text-slate-400">EHS Sentinel &amp; Assigned Responsibility</span>
                </div>
              </div>

            </div>

            {/* Incident Summary Numbers */}
            <div className="grid grid-cols-3 gap-2 my-3 text-xs">
              <div className="p-2 rounded-xl bg-black/40 border border-white/[0.06]">
                <div className="text-[9px] uppercase text-slate-400 font-bold">Recorded</div>
                <div className="font-mono font-bold text-white mt-0.5">
                  {dayData.safetyDomain.incidentsTodayCount} Today
                </div>
              </div>
              <div className="p-2 rounded-xl bg-black/40 border border-white/[0.06]">
                <div className="text-[9px] uppercase text-slate-400 font-bold">Open Alerts</div>
                <div className="font-mono font-bold text-rose-400 mt-0.5">
                  {dayData.safetyDomain.activeIncidentsCount} Open
                </div>
              </div>
              <div className="p-2 rounded-xl bg-black/40 border border-white/[0.06]">
                <div className="text-[9px] uppercase text-slate-400 font-bold">Closed</div>
                <div className="font-mono font-bold text-emerald-400 mt-0.5">
                  {Math.max(0, dayData.safetyDomain.incidentsTodayCount - dayData.safetyDomain.activeIncidentsCount)} Resolved
                </div>
              </div>
            </div>

            {/* Compact Incident Table */}
            <div className="space-y-1.5 text-[11px]">
              {[
                {
                  id: 'INC-01',
                  title: 'Laboratory Block Fume Hood #4 Differential Pressure',
                  location: 'Science Block C',
                  category: 'HVAC Exhaust',
                  status: dayData.safetyDomain.activeIncidentsCount > 0 ? 'Open' : 'Resolved',
                },
                {
                  id: 'INC-02',
                  title: 'Auxiliary Gate 2 ANPR Optical Sensor Alignment',
                  location: 'South Perimeter Access Gate',
                  category: 'Access Control',
                  status: 'Resolved',
                },
              ].map((inc) => (
                <div
                  key={inc.id}
                  className="p-2 rounded-lg bg-black/30 border border-white/[0.06] flex items-center justify-between"
                >
                  <div className="min-w-0 flex-1 pr-2">
                    <div className="font-bold text-white truncate">{inc.title}</div>
                    <div className="text-[10px] text-slate-400 truncate">{inc.location} • {inc.category}</div>
                  </div>
                  <span
                    className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border shrink-0 ${
                      inc.status === 'Open'
                        ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                        : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    }`}
                  >
                    {inc.status === 'Open' ? 'Assigned' : 'Resolved'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-slate-400">
            <span>Responsible: EHS Lead Desk</span>
            <span className="font-mono text-emerald-400">Status: Under Control</span>
          </div>
        </div>

        {/* PANEL 9: CARBON EMISSIONS & OFFSETS (1 Col) */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#0D1D34] border border-[#183957] shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-teal-500/20 border border-teal-500/40 flex items-center justify-center">
                  <Factory className="w-4 h-4 text-teal-400" />
                </div>
                <div>
                  <a
                    href={`/campus-health/${HEALTH_METRIC_SLUGS['emissions']}`}
                    onClick={(e) => handleDomainClick('emissions', e)}
                    className="text-sm font-extrabold text-white hover:text-[#22D3EE] transition-colors cursor-pointer flex items-center gap-1"
                    title="Open Emissions Webpage"
                  >
                    <span>9. CARBON EMISSIONS</span>
                    <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-[#22D3EE]" />
                  </a>
                  <span className="text-[10px] text-slate-400">Scope 1, 2, 3 &amp; Rooftop Offsets</span>
                </div>
              </div>

            </div>

            {/* Emissions Breakdown Numbers */}
            <div className="grid grid-cols-2 gap-2 my-3 text-xs">
              <div className="p-2 rounded-xl bg-black/40 border border-white/[0.06]">
                <div className="text-[9px] uppercase text-slate-400 font-bold">Scope 2 (Grid)</div>
                <div className="font-mono font-bold text-teal-300 mt-0.5">
                  {(dayData.emissionsDomain.todayTonsCO2 * campusScale).toFixed(2)} T CO₂
                </div>
                <div className="text-[8px] text-slate-400">CEA 0.82 kg/kWh</div>
              </div>
              <div className="p-2 rounded-xl bg-black/40 border border-white/[0.06]">
                <div className="text-[9px] uppercase text-slate-400 font-bold">Solar Avoided</div>
                <div className="font-mono font-bold text-emerald-400 mt-0.5">
                  {Math.round(dayData.emissionsDomain.solarAvoidedKgCO2 * campusScale)} kg
                </div>
                <div className="text-[8px] text-emerald-300/80">Direct Clean Offset</div>
              </div>
            </div>

            {/* Scope Breakdown Stack */}
            <div className="space-y-1.5 text-xs my-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-300">Scope 1 (Backup Diesel Gen):</span>
                <span className="font-mono font-bold text-slate-300">0.24 T CO₂ (Standby)</span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-300">Scope 2 (DISCOM Electricity):</span>
                <span className="font-mono font-bold text-teal-300">{(dayData.emissionsDomain.todayTonsCO2 * campusScale).toFixed(2)} T CO₂ (Measured)</span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-300">Scope 3 (Commuter Transit):</span>
                <span className="font-mono font-bold text-purple-300">1.18 T CO₂ (Modeled)</span>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-slate-400">
            <span>Pacing: On Target (&le; 4.0 T)</span>
            <span className="font-mono text-emerald-400">Net Offset: {dayData.summary.solarOffsetPercent}%</span>
          </div>
        </div>
      </div>

      {/* ----------------- ROW 4 ----------------- */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* PANEL 10: CLIMATE CONDITIONS (1 Col) */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#0D1D34] border border-[#183957] shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-orange-500/20 border border-orange-500/40 flex items-center justify-center">
                  <CloudSun className="w-4 h-4 text-orange-400" />
                </div>
                <div>
                  <a
                    href={`/campus-health/${HEALTH_METRIC_SLUGS['climate']}`}
                    onClick={(e) => handleDomainClick('climate', e)}
                    className="text-sm font-extrabold text-white hover:text-[#22D3EE] transition-colors cursor-pointer flex items-center gap-1"
                    title="Open Climate Related Conditions Webpage"
                  >
                    <span>10. CLIMATE RELATED CONDITIONS</span>
                    <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-[#22D3EE]" />
                  </a>
                  <span className="text-[10px] text-slate-400">Ambient Weather vs Indoor BMS</span>
                </div>
              </div>

            </div>

            {/* Current Climate KPIs */}
            <div className="grid grid-cols-3 gap-1.5 my-3 text-xs">
              <div className="p-2 rounded-xl bg-black/40 border border-white/[0.06] text-center">
                <div className="text-[9px] uppercase text-slate-400 font-bold">Outdoor</div>
                <div className="font-mono font-bold text-orange-400 mt-0.5">
                  {dayData.climateDomain.temperatureC}°C
                </div>
              </div>
              <div className="p-2 rounded-xl bg-black/40 border border-white/[0.06] text-center">
                <div className="text-[9px] uppercase text-slate-400 font-bold">Humidity</div>
                <div className="font-mono font-bold text-cyan-300 mt-0.5">
                  {dayData.climateDomain.humidityPercent}%
                </div>
              </div>
              <div className="p-2 rounded-xl bg-black/40 border border-white/[0.06] text-center">
                <div className="text-[9px] uppercase text-slate-400 font-bold">Indoor Set</div>
                <div className="font-mono font-bold text-emerald-400 mt-0.5">
                  24.0°C
                </div>
              </div>
            </div>

            {/* Climate Mini Chart */}
            <div className="h-28 w-full relative my-1">
              <svg className="w-full h-full" viewBox="0 0 240 80" preserveAspectRatio="none">
                <polyline
                  fill="none"
                  stroke="#F97316"
                  strokeWidth="2"
                  points={hourlyClimateData
                    .map((pt, i) => {
                      const x = (i / Math.max(1, hourlyClimateData.length - 1)) * 240;
                      const y = 70 - Math.min(60, (pt.outdoorTemp / 45) * 60);
                      return `${x},${y}`;
                    })
                    .join(' ')}
                />
                <polyline
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                  points={hourlyClimateData
                    .map((pt, i) => {
                      const x = (i / Math.max(1, hourlyClimateData.length - 1)) * 240;
                      const y = 70 - Math.min(60, (pt.indoorTemp / 45) * 60);
                      return `${x},${y}`;
                    })
                    .join(' ')}
                />
              </svg>
            </div>
          </div>

          <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-slate-400">
            <span>Wind: {dayData.climateDomain.windKmH} km/h</span>
            <span className="font-mono text-orange-300">Heat Index: {dayData.climateDomain.heatIndex.split(' ')[0]}</span>
          </div>
        </div>

        {/* PANEL 11: RESOURCE FLOW OVERVIEW (Wide, 3 Cols on lg) */}
        <div className="lg:col-span-3 p-4 sm:p-5 rounded-2xl bg-[#0D1D34] border border-[#183957] shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-white/[0.08]">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/40 flex items-center justify-center">
                  <Compass className="w-4 h-4 text-indigo-400" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-white tracking-wide">
                    11. CAMPUS RESOURCE FLOW ANALYSIS (Sankey-Inspired Pipeline)
                  </h3>
                  <span className="text-[10px] text-slate-400">Multi-Stream Inflow, Distribution &amp; End-Use Balance</span>
                </div>
              </div>

              {/* Resource Selector Tabs */}
              <div className="flex items-center gap-1 bg-black/40 border border-white/[0.1] rounded-xl p-0.5 self-start sm:self-auto">
                {(['energy', 'water', 'waste', 'emissions'] as ResourceFlowDomain[]).map((domain) => (
                  <button
                    key={domain}
                    type="button"
                    onClick={() => setResourceFlowType(domain)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold capitalize transition-all cursor-pointer ${
                      resourceFlowType === domain
                        ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-black shadow-md font-black'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {domain}
                  </button>
                ))}
              </div>
            </div>

            {/* Connected Resource Flow Diagram */}
            <div className="py-4">
              {resourceFlowType === 'energy' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
                  {/* Step 1: Inflow */}
                  <div className="p-3.5 rounded-xl bg-black/40 border border-amber-500/30">
                    <div className="text-[10px] uppercase font-bold text-amber-400 tracking-wider">1. Power Generation &amp; Inflow</div>
                    <div className="space-y-2 mt-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-300">DISCOM Grid Supply:</span>
                        <span className="font-mono font-bold text-blue-400">{Math.round(dayData.summary.energyTodayKWh * campusScale * (1 - dayData.summary.solarOffsetPercent / 100))} kWh</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-300">Rooftop Solar PV:</span>
                        <span className="font-mono font-bold text-amber-300">{Math.round(dayData.summary.solarGeneratedKWh * campusScale)} kWh ({dayData.summary.solarOffsetPercent}%)</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-300">Backup Diesel Gen:</span>
                        <span className="font-mono font-bold text-slate-400">0 kWh (Standby)</span>
                      </div>
                    </div>
                  </div>

                  {/* Step 2: Distribution */}
                  <div className="p-3.5 rounded-xl bg-black/40 border border-indigo-500/30">
                    <div className="text-[10px] uppercase font-bold text-indigo-400 tracking-wider">2. Distribution &amp; Substation</div>
                    <div className="space-y-2 mt-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-300">Primary Transformer:</span>
                        <span className="font-mono font-bold text-white">11 kV / 415 V</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-300">Distribution Efficiency:</span>
                        <span className="font-mono font-bold text-emerald-400">97.8% (Optimal)</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-300">Feeder Losses:</span>
                        <span className="font-mono font-bold text-slate-400">&lt; 2.2% Managed</span>
                      </div>
                    </div>
                  </div>

                  {/* Step 3: End-Use */}
                  <div className="p-3.5 rounded-xl bg-black/40 border border-cyan-500/30">
                    <div className="text-[10px] uppercase font-bold text-cyan-400 tracking-wider">3. Campus Zone End-Use</div>
                    <div className="space-y-2 mt-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-300">Academic &amp; Labs:</span>
                        <span className="font-mono font-bold text-cyan-300">{Math.round(dayData.summary.energyTodayKWh * campusScale * 0.44)} kWh (44%)</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-300">HVAC Central Chiller:</span>
                        <span className="font-mono font-bold text-white">{Math.round(dayData.summary.energyTodayKWh * campusScale * 0.32)} kWh (32%)</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-300">Hostels &amp; Lighting:</span>
                        <span className="font-mono font-bold text-purple-300">{Math.round(dayData.summary.energyTodayKWh * campusScale * 0.24)} kWh (24%)</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {resourceFlowType === 'water' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
                  <div className="p-3.5 rounded-xl bg-black/40 border border-cyan-500/30">
                    <div className="text-[10px] uppercase font-bold text-cyan-400 tracking-wider">1. Water Sourcing</div>
                    <div className="space-y-2 mt-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-300">Municipal Potable Pipeline:</span>
                        <span className="font-mono font-bold text-white">{(dayData.summary.waterTodayKL * campusScale * 0.72).toFixed(1)} kL</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-300">Rainwater Harvesting Sump:</span>
                        <span className="font-mono font-bold text-cyan-300">Storage at 84%</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-black/40 border border-blue-500/30">
                    <div className="text-[10px] uppercase font-bold text-blue-400 tracking-wider">2. Treatment &amp; Reclamation</div>
                    <div className="space-y-2 mt-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-300">Central STP Output:</span>
                        <span className="font-mono font-bold text-emerald-400">{(dayData.summary.greywaterKL * campusScale).toFixed(1)} kL Recycled</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-300">BOD/COD Compliance:</span>
                        <span className="font-mono font-bold text-white">100% CPCB Standard</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-black/40 border border-emerald-500/30">
                    <div className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider">3. Campus Utilization</div>
                    <div className="space-y-2 mt-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-300">Hostel &amp; Academic Sanitary:</span>
                        <span className="font-mono font-bold text-white">{(dayData.summary.waterTodayKL * campusScale * 0.68).toFixed(1)} kL</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-300">Horticulture Landscaping:</span>
                        <span className="font-mono font-bold text-emerald-300">{(dayData.summary.greywaterKL * campusScale).toFixed(1)} kL (100% Recycled)</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {resourceFlowType === 'waste' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
                  <div className="p-3.5 rounded-xl bg-black/40 border border-emerald-500/30">
                    <div className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider">1. Generation Nodes</div>
                    <div className="space-y-2 mt-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-300">Canteens &amp; Mess Halls:</span>
                        <span className="font-mono font-bold text-white">{Math.round(dayData.summary.wasteDivertedKg * campusScale * 0.68)} kg (Organic)</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-300">Academic &amp; Admin Blocks:</span>
                        <span className="font-mono font-bold text-blue-300">{Math.round(dayData.summary.wasteDivertedKg * campusScale * 0.32)} kg (Recyclable)</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-black/40 border border-teal-500/30">
                    <div className="text-[10px] uppercase font-bold text-teal-400 tracking-wider">2. Sorting &amp; Material Recovery</div>
                    <div className="space-y-2 mt-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-300">Biogas Feedstock Digester:</span>
                        <span className="font-mono font-bold text-emerald-300">{Math.round(dayData.summary.wasteDivertedKg * campusScale)} kg Diverted</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-300">Dry Segregation Accuracy:</span>
                        <span className="font-mono font-bold text-white">94% Certified</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-black/40 border border-amber-500/30">
                    <div className="text-[10px] uppercase font-bold text-amber-400 tracking-wider">3. Circular Product Conversion</div>
                    <div className="space-y-2 mt-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-300">Clean Methane Fuel:</span>
                        <span className="font-mono font-bold text-amber-300">18.4 m³ Gas (Kitchen Stoves)</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-300">Organic Compost Produced:</span>
                        <span className="font-mono font-bold text-emerald-400">140 kg Botanical Fertilizer</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {resourceFlowType === 'emissions' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
                  <div className="p-3.5 rounded-xl bg-black/40 border border-teal-500/30">
                    <div className="text-[10px] uppercase font-bold text-teal-400 tracking-wider">1. Gross Footprint Emission</div>
                    <div className="space-y-2 mt-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-300">Scope 1 (Direct Stationary):</span>
                        <span className="font-mono font-bold text-white">0.24 T CO₂</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-300">Scope 2 (Electricity):</span>
                        <span className="font-mono font-bold text-teal-300">{(dayData.emissionsDomain.todayTonsCO2 * campusScale).toFixed(2)} T CO₂</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-black/40 border border-emerald-500/30">
                    <div className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider">2. Active Decarbonization</div>
                    <div className="space-y-2 mt-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-300">Solar PV Avoided Footprint:</span>
                        <span className="font-mono font-bold text-emerald-300">-{Math.round(dayData.emissionsDomain.solarAvoidedKgCO2 * campusScale)} kg CO₂</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-300">Campus Tree Canopy Carbon Sink:</span>
                        <span className="font-mono font-bold text-white">-120 kg CO₂ / day</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-black/40 border border-blue-500/30">
                    <div className="text-[10px] uppercase font-bold text-blue-400 tracking-wider">3. Net Institutional Carbon</div>
                    <div className="space-y-2 mt-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-300">Net Scope 2 Intensity:</span>
                        <span className="font-mono font-bold text-cyan-300">{(dayData.emissionsDomain.todayTonsCO2 * campusScale * (1 - dayData.summary.solarOffsetPercent / 100)).toFixed(2)} T CO₂</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-300">SDG 13 Climate Action Index:</span>
                        <span className="font-mono font-bold text-emerald-400">High Compliant</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-slate-400">
            <span>Flow Pipeline Mapped to Campus BMS Subsystems</span>
            <span className="font-mono text-[#22D3EE]">Model: Mass-Energy Conservation Protocol</span>
          </div>
        </div>
      </div>

      {/* ----------------- PANEL 12: CAMPUS OPERATIONS SNAPSHOT ----------------- */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#0D1D34] border border-[#183957] shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 mb-4 border-b border-white/[0.08]">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500/20 to-teal-500/20 border border-blue-500/40 flex items-center justify-center">
              <Layers className="w-4 h-4 text-blue-400" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-white tracking-wide">
                12. CAMPUS OPERATIONS SNAPSHOT (10 Comprehensive Domains)
              </h3>
              <span className="text-[10px] text-slate-400">Operational Health, Real-Time Readings, Ledgers &amp; Telemetry Sources</span>
            </div>
          </div>

          {/* Table Search & Status Filter Controls */}
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={snapshotSearch}
                onChange={(e) => setSnapshotSearch(e.target.value)}
                placeholder="Search domain or source..."
                className="pl-8 pr-3 py-1.5 rounded-xl bg-black/40 border border-white/[0.1] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#183957] w-40 sm:w-56"
              />
            </div>

            <select
              value={snapshotStatusFilter}
              onChange={(e) => setSnapshotStatusFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl bg-black/40 border border-white/[0.1] text-xs text-white focus:outline-none cursor-pointer"
            >
              <option value="ALL" className="bg-[#10233D]">All Status</option>
              <option value="Optimal" className="bg-[#10233D]">Optimal</option>
              <option value="Watch" className="bg-[#10233D]">Watch</option>
            </select>
          </div>
        </div>

        {/* Compact Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/[0.08] text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                <th className="py-2.5 px-3">Domain</th>
                <th className="py-2.5 px-3">Current Status</th>
                <th className="py-2.5 px-3">Key Telemetry Metric</th>
                <th className="py-2.5 px-3">Sub-Metric / Detail</th>
                <th className="py-2.5 px-3">Performance Target</th>
                <th className="py-2.5 px-3">Data Source</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {filteredSnapshotRows.map((row) => {
                const Icon = row.icon;
                return (
                  <tr key={row.id} className="hover:bg-white/[0.03] transition-colors group">
                    <td className="py-3 px-3">
                      <a
                        href={`/campus-health/${HEALTH_METRIC_SLUGS[row.id]}`}
                        onClick={(e) => handleDomainClick(row.id, e)}
                        className="flex items-center gap-2.5 cursor-pointer group/item"
                        title={`Open ${row.domain} Webpage`}
                      >
                        <div
                          className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0 group-hover/item:scale-110 transition-transform"
                          style={{ backgroundColor: `${row.color}20`, color: row.color }}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        <span className="font-bold text-white group-hover/item:text-[#22D3EE] transition-colors">
                          {row.domain}
                        </span>
                      </a>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                          row.status === 'Optimal'
                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                            : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono font-bold text-white">{row.metric}</td>
                    <td className="py-3 px-3 text-[11px] text-slate-300">{row.subMetric}</td>
                    <td className="py-3 px-3 font-mono text-[11px] text-emerald-300 font-bold">
                      {row.targetBenchmark}
                    </td>
                    <td className="py-3 px-3 text-[11px] text-slate-400 font-mono">{row.source}</td>
                    <td className="py-3 px-3 text-right">
                      <a
                        href={`/campus-health/${HEALTH_METRIC_SLUGS[row.id]}`}
                        onClick={(e) => handleDomainClick(row.id, e)}
                        className="text-[11px] font-bold text-[#22D3EE] hover:underline inline-flex items-center gap-1 ml-auto cursor-pointer"
                        title={`Open ${row.domain} Webpage`}
                      >
                        <span>Inspect Webpage</span>
                        <ChevronRight className="w-3 h-3" />
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Floating Interactive Tooltip */}
      {hoverTooltip && (
        <div
          className="fixed z-50 pointer-events-none transform -translate-x-1/2 -translate-y-full mb-2 px-3 py-1.5 rounded-xl bg-[#0D1D34]/95 border border-[#183957]/50 text-white shadow-xl backdrop-blur-xl text-xs whitespace-nowrap animate-fade-in"
          style={{ left: hoverTooltip.x, top: hoverTooltip.y - 8 }}
        >
          <div className="font-extrabold text-[#22D3EE] text-[11px]">{hoverTooltip.title}</div>
          <div className="font-mono text-white text-[11px] mt-0.5">{hoverTooltip.value}</div>
          {hoverTooltip.sub && <div className="text-[10px] text-slate-300 mt-0.5">{hoverTooltip.sub}</div>}
        </div>
      )}
    </div>
  );
};
