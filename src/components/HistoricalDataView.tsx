import React, { useState, useMemo } from 'react';
import {
  CalendarDays,
  Download,
  Filter,
  Search,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Zap,
  Droplets,
  Trash2,
  Wind,
  Factory,
  IndianRupee,
  Activity,
  Layers,
  ArrowLeft,
  Building2,
  Calendar,
  Sparkles,
  Car,
  CircleParking,
  Cpu,
  ShieldAlert,
  CloudSun,
  X,
  ChevronRight,
  Info,
  MapPin,
  ExternalLink,
} from 'lucide-react';
import { useSensorData } from '../context/SensorDataContext';
import { useAuth } from '../context/AuthContext';
import {
  getHistoricalTelemetry,
  FACILITY_BUILDINGS,
  getKolkataDateString,
  CAMPUS_OPTIONS,
} from '../data/sensorSimulation';
import { CampusZone, DailyHistoricalRecord, HealthMetricId, CampusId } from '../types';
import { ActivePage } from './HeaderNav';

interface HistoricalDataViewProps {
  onNavigate?: (page: ActivePage) => void;
  onSelectDomain?: (domain: HealthMetricId) => void;
}

type MetricType = 'energy' | 'water' | 'waste' | 'air' | 'emissions' | 'cost' | 'score';

export const HistoricalDataView: React.FC<HistoricalDataViewProps> = ({ onNavigate, onSelectDomain }) => {
  const { selectedCampus, selectedCampusId, setSelectedCampus, selectedCampusProfile } = useSensorData();
  const { showToast } = useAuth();

  // Range and filter state
  const [rangeDays, setRangeDays] = useState<number>(30);
  const [selectedBuilding, setSelectedBuilding] = useState<CampusZone>('Entire Facility');
  const [activeMetricTab, setActiveMetricTab] = useState<MetricType>('energy');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [showOnlyAnomalies, setShowOnlyAnomalies] = useState<boolean>(false);
  const [hoveredPointIndex, setHoveredPointIndex] = useState<number | null>(null);

  // Selected date record for detailed 10-domain tabular modal/drawer view
  const [selectedRecordForDetail, setSelectedRecordForDetail] = useState<DailyHistoricalRecord | null>(null);

  // Compute start and end dates
  const todayStr = useMemo(() => getKolkataDateString(), []);
  const startDateStr = useMemo(() => {
    const d = new Date(todayStr);
    d.setDate(d.getDate() - rangeDays);
    return d.toISOString().split('T')[0];
  }, [todayStr, rangeDays]);

  // Query historical telemetry for the currently selected campus
  const historicalRecords: DailyHistoricalRecord[] = useMemo(() => {
    return getHistoricalTelemetry(startDateStr, todayStr, selectedBuilding, selectedCampus);
  }, [startDateStr, todayStr, selectedBuilding, selectedCampus]);

  // Summary aggregates
  const aggregates = useMemo(() => {
    if (!historicalRecords.length) {
      return {
        totalEnergyKWh: 0,
        totalWaterKL: 0,
        totalWasteKg: 0,
        avgPM25: 0,
        totalCostINR: 0,
        avgScore: 0,
        peakEnergyKWh: 0,
        totalAlerts: 0,
      };
    }
    const totalEnergy = historicalRecords.reduce((acc, r) => acc + r.energyKWh, 0);
    const totalWater = historicalRecords.reduce((acc, r) => acc + r.waterKL, 0);
    const totalWaste = historicalRecords.reduce((acc, r) => acc + r.wasteKg, 0);
    const avgPM25 = Math.round(historicalRecords.reduce((acc, r) => acc + r.airPM25, 0) / historicalRecords.length);
    const totalCost = historicalRecords.reduce((acc, r) => acc + r.costINR, 0);
    const avgScore = Math.round(historicalRecords.reduce((acc, r) => acc + r.sustainabilityScore, 0) / historicalRecords.length);
    const peakEnergy = Math.max(...historicalRecords.map((r) => r.energyKWh));
    const totalAlerts = historicalRecords.reduce((acc, r) => acc + r.activeAlertsCount, 0);

    return {
      totalEnergyKWh: totalEnergy,
      totalWaterKL: +totalWater.toFixed(1),
      totalWasteKg: totalWaste,
      avgPM25,
      totalCostINR: totalCost,
      avgScore,
      peakEnergyKWh: peakEnergy,
      totalAlerts,
    };
  }, [historicalRecords]);

  // Filtered rows for audit log
  const filteredRecords = useMemo(() => {
    return historicalRecords.filter((record) => {
      const matchSearch =
        record.date.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.dayOfWeek?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.formattedDate.toLowerCase().includes(searchTerm.toLowerCase());
      const matchAnomaly = showOnlyAnomalies ? record.activeAlertsCount > 0 : true;
      return matchSearch && matchAnomaly;
    });
  }, [historicalRecords, searchTerm, showOnlyAnomalies]);

  // Export CSV handler
  const handleExportCSV = () => {
    const headers = [
      'Date',
      'Day',
      'Campus',
      'Building',
      'Energy_kWh',
      'Solar_kWh',
      'Water_kL',
      'Waste_kg',
      'Air_PM25',
      'Traffic_Count',
      'Parking_Occupancy_Percent',
      'Cost_INR',
      'Score_100',
      'Alerts_Count',
    ];

    const csvRows = [headers.join(',')];
    historicalRecords.forEach((r) => {
      csvRows.push([
        r.date,
        r.dayOfWeek,
        `"${selectedCampus}"`,
        `"${selectedBuilding}"`,
        r.energyKWh,
        r.solarKWh,
        r.waterKL,
        r.wasteKg,
        r.airPM25,
        r.trafficCount,
        r.parkingOccupancyPercent,
        r.costINR,
        r.sustainabilityScore,
        r.activeAlertsCount,
      ].join(','));
    });

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `pragyadrishti-historical-${selectedCampus.toLowerCase().replace(/\s+/g, '-')}-${rangeDays}days.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    if (showToast) showToast(`Exported ${historicalRecords.length} records to CSV for ${selectedCampus}`);
  };

  // Export JSON handler
  const handleExportJSON = () => {
    const exportData = {
      campus: selectedCampus,
      campusId: selectedCampusId,
      buildingFilter: selectedBuilding,
      generatedAt: new Date().toISOString(),
      rangeDays,
      aggregates,
      records: historicalRecords,
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `pragyadrishti-historical-${selectedCampus.toLowerCase().replace(/\s+/g, '-')}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    if (showToast) showToast(`Exported JSON telemetry record package for ${selectedCampus}`);
  };

  // Chart data extraction
  const chartPoints = useMemo(() => {
    return historicalRecords.map((r, index) => {
      let val = 0;
      let unit = '';
      if (activeMetricTab === 'energy') {
        val = r.energyKWh;
        unit = 'kWh';
      } else if (activeMetricTab === 'water') {
        val = r.waterKL;
        unit = 'kL';
      } else if (activeMetricTab === 'waste') {
        val = r.wasteKg;
        unit = 'kg';
      } else if (activeMetricTab === 'air') {
        val = r.airPM25;
        unit = 'µg/m³';
      } else if (activeMetricTab === 'emissions') {
        val = r.emissionsTons;
        unit = 't';
      } else if (activeMetricTab === 'cost') {
        val = r.costINR;
        unit = '₹';
      } else if (activeMetricTab === 'score') {
        val = r.sustainabilityScore;
        unit = '/100';
      }

      return {
        date: r.date,
        dayOfWeek: r.dayOfWeek,
        formattedDate: r.formattedDate,
        value: val,
        unit,
        isWeekend: r.isWeekend,
        hasAlert: r.activeAlertsCount > 0,
        index,
      };
    });
  }, [historicalRecords, activeMetricTab]);

  const maxChartValue = useMemo(() => {
    const max = Math.max(...chartPoints.map((p) => p.value), 1);
    return max * 1.15;
  }, [chartPoints]);

  const avgChartValue = useMemo(() => {
    if (!chartPoints.length) return 0;
    const sum = chartPoints.reduce((acc, p) => acc + p.value, 0);
    return +(sum / chartPoints.length).toFixed(1);
  }, [chartPoints]);

  // Definition of the 10 domains for tabular rendering
  const TEN_DOMAINS_CONFIG = [
    {
      id: 'energy' as HealthMetricId,
      name: 'Energy Efficiency',
      category: 'Power & Solar PV',
      icon: Zap,
      badgeColor: 'bg-amber-500/10 text-amber-700 border-amber-200',
    },
    {
      id: 'water' as HealthMetricId,
      name: 'Water Efficiency',
      category: 'Hydro & Recycled Greywater',
      icon: Droplets,
      badgeColor: 'bg-cyan-500/10 text-cyan-700 border-cyan-200',
    },
    {
      id: 'waste' as HealthMetricId,
      name: 'Waste Management',
      category: 'Smart Bins & Biogas Digestion',
      icon: Trash2,
      badgeColor: 'bg-emerald-500/10 text-emerald-700 border-emerald-200',
    },
    {
      id: 'air' as HealthMetricId,
      name: 'Air Quality',
      category: 'Microclimate & Particulates',
      icon: Wind,
      badgeColor: 'bg-indigo-500/10 text-indigo-700 border-indigo-200',
    },
    {
      id: 'traffic' as HealthMetricId,
      name: 'Traffic & Gate Mobility',
      category: 'ANPR Ingress/Egress & Queues',
      icon: Car,
      badgeColor: 'bg-rose-500/10 text-rose-700 border-rose-200',
    },
    {
      id: 'parking' as HealthMetricId,
      name: 'Parking & EV Charging',
      category: 'Solar Canopies & Bay Occupancy',
      icon: CircleParking,
      badgeColor: 'bg-purple-500/10 text-purple-700 border-purple-200',
    },
    {
      id: 'equipment' as HealthMetricId,
      name: 'Equipment Health & Usage',
      category: 'Chillers, Pumps, Gensets & STP',
      icon: Cpu,
      badgeColor: 'bg-sky-500/10 text-sky-700 border-sky-200',
    },
    {
      id: 'safety' as HealthMetricId,
      name: 'Campus Safety & Risk',
      category: 'EHS & Incident Surveillance',
      icon: ShieldAlert,
      badgeColor: 'bg-red-500/10 text-red-700 border-red-200',
    },
    {
      id: 'emissions' as HealthMetricId,
      name: 'Carbon & Emissions',
      category: 'Decarbonization & Scope 1/2',
      icon: Factory,
      badgeColor: 'bg-teal-500/10 text-teal-700 border-teal-200',
    },
    {
      id: 'climate' as HealthMetricId,
      name: 'Climate & Microclimate',
      category: 'Campus Meteorology & Heat Index',
      icon: CloudSun,
      badgeColor: 'bg-orange-500/10 text-orange-700 border-orange-200',
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Top Banner / Header in Wine Red Accent */}
      <div className="rounded-[24px] bg-gradient-to-r from-[#6B1426] via-[#500D1A] to-[#3B0813] border-2 border-[#BE123C]/80 p-5 sm:p-6 text-white shadow-xl shadow-[#6B1426]/20 relative overflow-hidden">
        {/* Shimmer light sweep */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full animate-wine-shimmer pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              {onNavigate && (
                <button
                  onClick={() => onNavigate('home')}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-rose-100 transition-colors mr-1 cursor-pointer"
                  title="Back to Overview"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
              )}
              <div className="w-8 h-8 rounded-xl bg-white/10 border border-rose-300/30 flex items-center justify-center text-rose-200">
                <CalendarDays className="w-4 h-4" />
              </div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                Historical Data Archive
              </h1>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[#BE123C] text-white font-bold tracking-wider">
                LONGITUDINAL ENGINE
              </span>
            </div>
            <p className="text-xs sm:text-sm text-rose-100 max-w-2xl font-normal leading-relaxed">
              Historical cross-domain sensor audit and compliance tracking for <span className="font-bold underline text-white">{selectedCampus}</span> across {selectedBuilding}. Click any date row to inspect complete 10-domain tabular telemetry.
            </p>
          </div>

          {/* Quick Actions (CSV & JSON Exports) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleExportCSV}
              className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-rose-300/40 text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
              title="Download CSV spreadsheet"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
            <button
              onClick={handleExportJSON}
              className="px-3.5 py-2 rounded-xl bg-[#BE123C] hover:bg-[#E11D48] text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-md shadow-[#BE123C]/30 cursor-pointer"
              title="Download Raw JSON package"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export JSON</span>
            </button>
          </div>
        </div>

        {/* Campus Switcher Row - User requirement: History data must differ per campus */}
        <div className="mt-4 pt-3 border-t border-rose-300/20 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-rose-200 uppercase tracking-wider flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-rose-300" />
              Select Campus:
            </span>
            <div className="flex items-center gap-1.5 bg-black/30 p-1 rounded-xl border border-white/15">
              {CAMPUS_OPTIONS.map((c) => {
                const isSelected = selectedCampus === c.name || selectedCampusId === c.id;
                return (
                  <button
                    key={c.id}
                    onClick={() => {
                      setSelectedCampus(c.id);
                      if (showToast) showToast(`Loaded historical archive for ${c.name}`);
                    }}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-white text-[#6B1426] shadow-sm font-extrabold'
                        : 'text-rose-100 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <span>{c.name}</span>
                    {c.id === 'south' ? (
                      <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-rose-600 text-white font-mono font-bold">
                        (Warning action required)
                      </span>
                    ) : (
                      <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-emerald-500/25 text-emerald-200 font-mono font-bold">
                        Healthy
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="text-[11px] text-rose-200 font-mono">
            Active Baseline: <span className="font-bold text-white">{selectedCampusProfile?.totalAreaSqFt || '1.4M sq ft'}</span> • {selectedCampusProfile?.activeBuildings || 14} Buildings
          </div>
        </div>

        {/* Range and Zone Filter Bar */}
        <div className="mt-3 pt-3 border-t border-rose-300/20 flex flex-wrap items-center justify-between gap-3 text-xs">
          {/* Preset Range Selector */}
          <div className="flex items-center gap-1.5 bg-black/25 p-1 rounded-xl border border-white/10">
            <span className="text-[10px] text-rose-200 px-2 font-bold uppercase tracking-wider">Range:</span>
            {[7, 14, 30, 60].map((days) => (
              <button
                key={days}
                onClick={() => setRangeDays(days)}
                className={`px-3 py-1 rounded-lg font-mono font-bold transition-all cursor-pointer ${
                  rangeDays === days
                    ? 'bg-white text-[#6B1426] shadow-sm'
                    : 'text-rose-200 hover:text-white hover:bg-white/10'
                }`}
              >
                {days}D
              </button>
            ))}
          </div>

          {/* Building Zone Selector */}
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-rose-200" />
            <select
              value={selectedBuilding}
              onChange={(e) => setSelectedBuilding(e.target.value as CampusZone)}
              className="bg-black/30 text-white border border-rose-300/30 rounded-xl px-3 py-1.5 text-xs font-medium focus:outline-none focus:border-rose-400 cursor-pointer"
            >
              {FACILITY_BUILDINGS.map((b) => (
                <option key={b} value={b} className="bg-slate-900 text-white">
                  {b}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Aggregate KPI Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        {/* 1. Total Energy */}
        <div className="p-3.5 rounded-2xl bg-white border border-[#6B1426]/20 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">Total Power</span>
            <Zap className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-lg sm:text-xl font-extrabold text-slate-900 font-mono tabular-nums">
            {(aggregates.totalEnergyKWh / 1000).toFixed(1)} MWh
          </div>
          <div className="text-[10px] text-slate-500 font-mono mt-1">
            Peak: {aggregates.peakEnergyKWh.toLocaleString()} kWh
          </div>
        </div>

        {/* 2. Total Water */}
        <div className="p-3.5 rounded-2xl bg-white border border-[#6B1426]/20 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">Water Flow</span>
            <Droplets className="w-4 h-4 text-cyan-500" />
          </div>
          <div className="text-lg sm:text-xl font-extrabold text-slate-900 font-mono tabular-nums">
            {aggregates.totalWaterKL.toLocaleString()} kL
          </div>
          <div className="text-[10px] text-slate-500 font-mono mt-1">
            Avg: {(aggregates.totalWaterKL / Math.max(1, rangeDays)).toFixed(1)} kL/day
          </div>
        </div>

        {/* 3. Total Waste */}
        <div className="p-3.5 rounded-2xl bg-white border border-[#6B1426]/20 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">Waste Output</span>
            <Trash2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-lg sm:text-xl font-extrabold text-slate-900 font-mono tabular-nums">
            {aggregates.totalWasteKg.toLocaleString()} kg
          </div>
          <div className="text-[10px] text-slate-500 font-mono mt-1">
            Organic &amp; Recycled
          </div>
        </div>

        {/* 4. Air Quality Mean */}
        <div className="p-3.5 rounded-2xl bg-white border border-[#6B1426]/20 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">Mean PM2.5</span>
            <Wind className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-lg sm:text-xl font-extrabold text-slate-900 font-mono tabular-nums">
            {aggregates.avgPM25} µg/m³
          </div>
          <div className="text-[10px] text-emerald-600 font-bold font-mono mt-1">
            Good Quality Index
          </div>
        </div>

        {/* 5. Total Cost */}
        <div className="p-3.5 rounded-2xl bg-white border border-[#6B1426]/20 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">OPEX Spend</span>
            <IndianRupee className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-lg sm:text-xl font-extrabold text-slate-900 font-mono tabular-nums">
            ₹{(aggregates.totalCostINR / 100000).toFixed(2)}L
          </div>
          <div className="text-[10px] text-slate-500 font-mono mt-1">
            Tally Ledgers Synced
          </div>
        </div>

        {/* 6. Mean Sustainability Score */}
        <div className="p-3.5 rounded-2xl bg-white border border-[#6B1426]/20 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">Health Index</span>
            <Activity className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-lg sm:text-xl font-extrabold text-teal-700 font-mono tabular-nums">
            {aggregates.avgScore}/100
          </div>
          <div className="text-[10px] text-slate-500 font-mono mt-1">
            {aggregates.totalAlerts} Total Alerts
          </div>
        </div>
      </div>

      {/* Longitudinal Trend Visualizer */}
      <div className="p-5 sm:p-6 rounded-3xl bg-white/95 backdrop-blur-xl border border-[#6B1426]/20 shadow-md space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              Longitudinal Multi-Domain Trends — {selectedCampus}
            </h2>
            <p className="text-xs text-slate-500">
              Daily telemetry over the last {rangeDays} days • Baseline average: {avgChartValue}
            </p>
          </div>

          {/* Metric Selector Tabs */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl overflow-x-auto">
            {(
              [
                { id: 'energy', label: 'Electricity' },
                { id: 'water', label: 'Water' },
                { id: 'waste', label: 'Waste' },
                { id: 'air', label: 'Air' },
                { id: 'cost', label: 'Cost' },
                { id: 'score', label: 'Score' },
              ] as { id: MetricType; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveMetricTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  activeMetricTab === tab.id
                    ? 'bg-[#6B1426] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Visual Bar Chart */}
        <div className="relative pt-6 pb-2">
          {/* Baseline Average Guideline */}
          <div
            className="absolute left-0 right-0 border-b border-dashed border-[#BE123C]/60 pointer-events-none z-10 flex items-center justify-end pr-2"
            style={{
              bottom: `${Math.min(95, Math.max(5, (avgChartValue / maxChartValue) * 100))}%`,
            }}
          >
            <span className="text-[9px] font-mono font-bold text-[#BE123C] bg-white px-1 rounded shadow-xs">
              Avg: {avgChartValue}
            </span>
          </div>

          {/* Bars Grid */}
          <div className="h-56 sm:h-64 flex items-end gap-1 sm:gap-2 px-1">
            {chartPoints.map((point) => {
              const heightPct = Math.min(100, Math.max(6, (point.value / maxChartValue) * 100));
              const isHovered = hoveredPointIndex === point.index;

              return (
                <div
                  key={point.date}
                  className="flex-1 h-full flex flex-col justify-end items-center relative group cursor-pointer"
                  onMouseEnter={() => setHoveredPointIndex(point.index)}
                  onMouseLeave={() => setHoveredPointIndex(null)}
                  onClick={() => {
                    const matched = historicalRecords.find((r) => r.date === point.date);
                    if (matched) setSelectedRecordForDetail(matched);
                  }}
                  title="Click to view all 10 domain details"
                >
                  {/* Tooltip on hover */}
                  {isHovered && (
                    <div className="absolute bottom-full mb-2 z-30 p-2.5 rounded-xl bg-slate-900 text-white text-[11px] font-mono shadow-xl border border-slate-700 whitespace-nowrap pointer-events-none animate-fade-in">
                      <div className="font-bold text-rose-300">
                        {point.formattedDate} ({point.dayOfWeek})
                      </div>
                      <div className="text-white mt-0.5 font-bold">
                        {point.value.toLocaleString()} {point.unit}
                      </div>
                      {point.isWeekend && <div className="text-amber-400 text-[10px]">Weekend Schedule</div>}
                      {point.hasAlert && <div className="text-rose-400 text-[10px]">Alert Triggered</div>}
                      <div className="text-teal-300 text-[10px] mt-1 underline">Click to inspect 10 domains</div>
                    </div>
                  )}

                  {/* The Bar */}
                  <div
                    className={`w-full rounded-t-md transition-all duration-300 ${
                      isHovered
                        ? 'bg-[#BE123C] shadow-md shadow-[#BE123C]/40'
                        : point.hasAlert
                        ? 'bg-rose-500'
                        : point.isWeekend
                        ? 'bg-[#6B1426]/50'
                        : 'bg-[#6B1426] hover:bg-[#881337]'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />

                  {/* Date tick on bottom */}
                  <span className="text-[9px] text-slate-400 font-mono mt-1 hidden sm:inline truncate max-w-[24px]">
                    {point.date.slice(8)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Historical Audit Log Table with Clickable Rows for 10-Domain Breakdown */}
      <div className="p-5 sm:p-6 rounded-3xl bg-white/95 backdrop-blur-xl border border-[#6B1426]/20 shadow-md space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-extrabold text-slate-900">
                Daily Historical Audit Table — {selectedCampus}
              </h2>
              <span className="text-[10px] font-bold bg-[#6B1426]/10 text-[#6B1426] px-2 py-0.5 rounded-full border border-[#6B1426]/20">
                Click any row for 10-domain tabular audit
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Showing {filteredRecords.length} historical records for {selectedCampus} across {selectedBuilding}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search date..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#6B1426]"
              />
            </div>

            {/* Anomaly filter toggle */}
            <button
              onClick={() => setShowOnlyAnomalies(!showOnlyAnomalies)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                showOnlyAnomalies
                  ? 'bg-rose-50 text-rose-800 border-rose-300 shadow-xs'
                  : 'bg-white text-slate-600 border-slate-200 hover:text-slate-900'
              }`}
            >
              Alerts Only
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#6B1426]/[0.05] border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-700">
              <tr>
                <th className="py-3 px-3.5">Date</th>
                <th className="py-3 px-3.5">Day</th>
                <th className="py-3 px-3.5 text-right">Power (kWh)</th>
                <th className="py-3 px-3.5 text-right">Water (kL)</th>
                <th className="py-3 px-3.5 text-right">Waste (kg)</th>
                <th className="py-3 px-3.5 text-right">PM2.5</th>
                <th className="py-3 px-3.5 text-right">Cost (₹)</th>
                <th className="py-3 px-3.5 text-center">Score</th>
                <th className="py-3 px-3.5 text-center">Audit Status</th>
                <th className="py-3 px-3 text-center">10 Domains</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {filteredRecords.map((r) => {
                const isSelected = selectedRecordForDetail?.date === r.date;
                return (
                  <tr
                    key={r.date}
                    onClick={() => setSelectedRecordForDetail(r)}
                    className={`transition-colors cursor-pointer group ${
                      isSelected
                        ? 'bg-[#6B1426]/10 text-slate-900 font-bold border-l-4 border-[#6B1426]'
                        : 'hover:bg-rose-50/60'
                    }`}
                    title="Click to view complete 10-domain breakdown"
                  >
                    <td className="py-2.5 px-3.5 font-bold text-slate-900 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#6B1426]" />
                      <span>{r.date}</span>
                    </td>
                    <td className="py-2.5 px-3.5 text-slate-600 font-sans">
                      {r.dayOfWeek} {r.isWeekend && <span className="text-[10px] text-amber-600 font-mono font-bold">(W/E)</span>}
                    </td>
                    <td className="py-2.5 px-3.5 text-right font-bold text-slate-900 tabular-nums">
                      {r.energyKWh.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3.5 text-right font-bold text-slate-900 tabular-nums">
                      {r.waterKL.toFixed(1)}
                    </td>
                    <td className="py-2.5 px-3.5 text-right font-bold text-slate-900 tabular-nums">
                      {r.wasteKg.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3.5 text-right font-bold text-slate-900 tabular-nums">
                      {r.airPM25}
                    </td>
                    <td className="py-2.5 px-3.5 text-right font-bold text-slate-900 tabular-nums">
                      ₹{r.costINR.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3.5 text-center font-bold text-teal-700 tabular-nums">
                      {r.sustainabilityScore}%
                    </td>
                    <td className="py-2.5 px-3.5 text-center">
                      {r.activeAlertsCount > 0 ? (
                        <span className="text-[10px] font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                          <AlertTriangle className="w-2.5 h-2.5" />
                          <span>{r.activeAlertsCount} Alert</span>
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                          <CheckCircle2 className="w-2.5 h-2.5" />
                          <span>Nominal</span>
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedRecordForDetail(r);
                        }}
                        className="text-[10px] font-sans font-bold px-2 py-1 rounded-lg bg-[#6B1426]/10 hover:bg-[#6B1426] text-[#6B1426] hover:text-white transition-all inline-flex items-center gap-1 cursor-pointer"
                      >
                        <span>View</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 10-DOMAIN TABULAR AUDIT MODAL / SLIDE-OVER */}
      {selectedRecordForDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-[26px] max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl border-2 border-[#BE123C]/50 overflow-hidden">
            {/* Modal Header in Wine Red theme */}
            <div className="p-4 sm:p-5 bg-gradient-to-r from-[#6B1426] via-[#500D1A] to-[#3B0813] text-white flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-rose-200 shrink-0">
                  <CalendarDays className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base sm:text-lg font-black tracking-tight text-white">
                      All 10 Domains Audit — {selectedRecordForDetail.formattedDate}
                    </h3>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/20 text-white font-bold">
                      {selectedRecordForDetail.dayOfWeek}
                    </span>
                    {selectedRecordForDetail.isWeekend && (
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/30 text-amber-200 border border-amber-400/30 font-bold">
                        Weekend
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-rose-200 flex items-center gap-1.5 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-rose-300" />
                    <span>Campus: <strong className="text-white">{selectedCampus}</strong></span>
                    <span>•</span>
                    <span>Building: <strong className="text-white">{selectedBuilding}</strong></span>
                    <span>•</span>
                    <span>Health Score: <strong className="text-white">{selectedRecordForDetail.sustainabilityScore}/100</strong></span>
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedRecordForDetail(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/25 flex items-center justify-center text-white transition-colors cursor-pointer shrink-0"
                title="Close table"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Quick KPI Strip inside modal */}
            <div className="p-3 bg-slate-50 border-b border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono shrink-0">
              <div className="bg-white p-2.5 rounded-xl border border-slate-200 shadow-2xs">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Power Grid Draw</span>
                <span className="text-sm font-extrabold text-slate-900">{selectedRecordForDetail.energyKWh.toLocaleString()} kWh</span>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-slate-200 shadow-2xs">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Solar Generation</span>
                <span className="text-sm font-extrabold text-amber-600">{selectedRecordForDetail.solarKWh.toLocaleString()} kWh</span>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-slate-200 shadow-2xs">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Total OPEX Spend</span>
                <span className="text-sm font-extrabold text-slate-900">₹{selectedRecordForDetail.costINR.toLocaleString()}</span>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-slate-200 shadow-2xs">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Priority Alerts</span>
                <span className={`text-sm font-extrabold ${selectedRecordForDetail.activeAlertsCount > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                  {selectedRecordForDetail.activeAlertsCount} Active
                </span>
              </div>
            </div>

            {/* Complete 10-Domain Tabular Format (User Requirement) */}
            <div className="overflow-y-auto p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
                    Comprehensive 10-Domain Cross-Telemetry Table
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Deterministic sensor readings captured for {selectedRecordForDetail.date} at {selectedCampus}
                  </p>
                </div>
                <span className="text-[10px] font-mono text-slate-400">
                  10 Domains Verified
                </span>
              </div>

              <div className="rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#6B1426]/[0.06] text-slate-800 text-[11px] uppercase tracking-wider font-bold border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3">#</th>
                      <th className="py-2.5 px-3.5">Domain</th>
                      <th className="py-2.5 px-3.5">Primary Telemetry</th>
                      <th className="py-2.5 px-3.5">Secondary Metric</th>
                      <th className="py-2.5 px-3.5">Operating Status</th>
                      <th className="py-2.5 px-3.5 hidden md:table-cell">Engineering Details</th>
                      <th className="py-2.5 px-3 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-sans">
                    {TEN_DOMAINS_CONFIG.map((domainCfg, index) => {
                      const domainData = selectedRecordForDetail.domains?.[domainCfg.id as keyof typeof selectedRecordForDetail.domains];
                      const IconComponent = domainCfg.icon;

                      return (
                        <tr key={domainCfg.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-3 px-3 font-mono text-slate-400 text-[11px] font-bold">
                            {(index + 1).toString().padStart(2, '0')}
                          </td>
                          <td className="py-3 px-3.5">
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-slate-700 shrink-0">
                                <IconComponent className="w-4 h-4 text-[#6B1426]" />
                              </div>
                              <div>
                                <span className="font-extrabold text-slate-900 block leading-tight">
                                  {domainCfg.name}
                                </span>
                                <span className="text-[10px] text-slate-400 block font-normal">
                                  {domainCfg.category}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-3.5 font-bold text-slate-900 font-mono text-xs tabular-nums">
                            {domainData?.value || '—'}
                          </td>
                          <td className="py-3 px-3.5 text-slate-600 text-[11px] font-mono">
                            {domainData?.subValue || '—'}
                          </td>
                          <td className="py-3 px-3.5">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border inline-block whitespace-nowrap ${domainCfg.badgeColor}`}>
                              {domainData?.status || 'Active'}
                            </span>
                          </td>
                          <td className="py-3 px-3.5 text-[11px] text-slate-600 hidden md:table-cell max-w-xs leading-relaxed font-normal">
                            {domainData?.details || 'Sensors calibrated and tracking nominal baseline.'}
                          </td>
                          <td className="py-3 px-3 text-center">
                            {onSelectDomain && (
                              <button
                                onClick={() => {
                                  setSelectedRecordForDetail(null);
                                  onSelectDomain(domainCfg.id);
                                }}
                                className="p-1 rounded-lg text-slate-400 hover:text-[#6B1426] hover:bg-[#6B1426]/10 transition-colors cursor-pointer"
                                title={`Jump to ${domainCfg.name} dashboard`}
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3 text-xs shrink-0">
              <span className="text-slate-500 font-mono text-[11px]">
                Audit ID: <strong>PRAGYA-HIST-{selectedCampus.substring(0, 3).toUpperCase()}-{selectedRecordForDetail.date}</strong>
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedRecordForDetail(null)}
                  className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold transition-colors cursor-pointer text-xs"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    handleExportCSV();
                  }}
                  className="px-4 py-2 rounded-xl bg-[#6B1426] hover:bg-[#881337] text-white font-bold transition-colors shadow-xs cursor-pointer text-xs flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export This Dataset</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

