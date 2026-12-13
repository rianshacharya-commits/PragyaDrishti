import React, { useState, useMemo } from 'react';
import {
  FileBarChart,
  Download,
  Calendar,
  CheckCircle2,
  TrendingUp,
  Award,
  Zap,
  Droplets,
  Trash2,
  FileSpreadsheet,
  FileText,
  Sparkles,
  Info,
  Car,
  CircleParking,
  Cpu,
  ShieldAlert,
  Factory,
  CloudSun,
  Layers,
  Sun,
  Target,
  ArrowUpRight,
  ArrowDownRight,
  Check,
  Lock,
  Percent,
  BarChart3,
} from 'lucide-react';
import { useSensorData } from '../context/SensorDataContext';
import { TallyFinancialView } from './TallyFinancialView';
import { TenDomainColumnGraph } from './TenDomainColumnGraph';
import { ActivePage } from './HeaderNav';
import { HealthMetricId } from '../types';

interface ReportsViewProps {
  initialTab?: 'existing' | 'tally';
  onNavigate?: (page: ActivePage, metricId?: HealthMetricId) => void;
  onNavigateDomain?: (domainId: HealthMetricId) => void;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  initialTab,
  onNavigate,
  onNavigateDomain,
}) => {
  const { dayData, isLiveDemo, lastUpdatedTime } = useSensorData();
  const [activeSubTab, setActiveSubTab] = useState<'existing' | 'tally'>(() => {
    if (initialTab) return initialTab;
    if (typeof window !== 'undefined') {
      const path = window.location.pathname;
      if (path === '/reports/tally' || path === '/tally' || window.location.hash === '#tally') {
        return 'tally';
      }
    }
    return 'existing';
  });

  React.useEffect(() => {
    if (initialTab) {
      setActiveSubTab(initialTab);
    }
  }, [initialTab]);
  const [selectedRange, setSelectedRange] = useState<string>('Selected Day');
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);

  // Sync tab change with URL for bookmarking / direct link support
  const handleSelectSubTab = (tab: 'existing' | 'tally') => {
    setActiveSubTab(tab);
    if (typeof window !== 'undefined') {
      const newPath = tab === 'tally' ? '/reports/tally' : '/reports';
      window.history.pushState({}, '', newPath);
    }
  };

  // Dynamic Weekly KPI Performance data anchored around selected date's score
  const baseScore = dayData.summary.sustainabilityScore;
  const weeklyData = [
    { day: 'Mon', score: Math.max(60, baseScore - 4), energyKWh: 4420 },
    { day: 'Tue', score: Math.max(60, baseScore - 3), energyKWh: 4350 },
    { day: 'Wed', score: Math.max(60, baseScore - 1), energyKWh: 4280 },
    { day: 'Thu', score: baseScore, energyKWh: dayData.summary.energyTodayKWh },
    { day: 'Fri', score: Math.min(99, baseScore + 1), energyKWh: Math.round(dayData.summary.energyTodayKWh * 0.98) },
    { day: 'Sat', score: Math.min(99, baseScore + 3), energyKWh: Math.round(dayData.summary.energyTodayKWh * 0.65) },
    { day: 'Sun', score: Math.min(99, baseScore + 4), energyKWh: Math.round(dayData.summary.energyTodayKWh * 0.58) },
  ];

  const handleDownload = (format: 'PDF' | 'CSV') => {
    setIsExporting(true);
    setExportSuccess(false);

    setTimeout(() => {
      setIsExporting(false);
      setExportSuccess(true);

      // Trigger synthetic download with current simulated date details
      const element = document.createElement('a');
      const file = new Blob(
        [
          `===================================================\n` +
          `PragyaDrishti - Facility Intelligence & Decision Support Executive Report\n` +
          `Selected Date: ${dayData.formattedLongDate}\n` +
          `Telemetry Stream: ${isLiveDemo ? `Live Simulation (${lastUpdatedTime})` : 'Historical Simulation'}\n` +
          `Notice: Generated from simulated facility models for demonstration.\n` +
          `===================================================\n\n` +
          `METRIC,VALUE,STATUS,BENCHMARK\n` +
          `Sustainability Score,${dayData.summary.sustainabilityScore}/100,${dayData.summary.grade} Ready,85/100\n` +
          `Total Energy Consumed,${dayData.summary.energyTodayKWh} kWh,${dayData.summary.solarOffsetPercent}% Solar Offset,<= 4500 kWh\n` +
          `Rooftop Solar Generated,${dayData.summary.solarGeneratedKWh} kWh,Peak ${dayData.summary.solarPeakKW} kW,>= 1200 kWh\n` +
          `Peak Campus Demand,${dayData.summary.energyPeakKW} kW @ ${dayData.summary.energyPeakTime},Controlled Grid Draw,<= 600 kW\n` +
          `Total Water Consumed,${dayData.summary.waterTodayKL} kL,${dayData.summary.waterLeakActive ? 'Hostel B Anomaly' : 'Nominal'},<= 240 kL\n` +
          `STP Greywater Recycled,${dayData.summary.greywaterKL} kL,${dayData.summary.greywaterOffsetPercent}% Offset,>= 80 kL\n` +
          `Organic Waste Diverted,${dayData.summary.wasteDivertedKg} kg,Biogas Feedstock,>= 300 kg\n` +
          `Average PM2.5 AQI,${dayData.summary.airAvgPM25} ug/m3,${dayData.summary.airAQICategory},<= 60 ug/m3\n` +
          `Active Facility Risks,${dayData.summary.activeRisksCount} Zones,Remedies Queued,0 Urgent\n` +
          `Campus Traffic Transits,${dayData.trafficDomain.vehiclesToday} Vehicles (${dayData.trafficDomain.entriesToday} In / ${dayData.trafficDomain.exitsToday} Out),${dayData.trafficDomain.currentLevel},Gate Delay <= 5m\n` +
          `Parking Occupancy,${dayData.parkingDomain.occupancyPercent}% (${dayData.parkingDomain.availableSpaces} Open Bays / 12 EV Active),Controlled Flow,<= 95%\n` +
          `Equipment Reliability,${dayData.equipmentDomain.avgHealthScore}% Health (${dayData.equipmentDomain.healthyCount}/${dayData.equipmentDomain.totalAssets} Optimal),${dayData.equipmentDomain.attentionCount} Watch,>= 90%\n` +
          `Active Safety Incidents,${dayData.safetyDomain.activeIncidentsCount} Active (${dayData.safetyDomain.incidentsTodayCount} Total),EHS Dispatched,0 Active\n` +
          `Carbon Scope 2 Footprint,${dayData.emissionsDomain.todayTonsCO2} Tons CO2 (Avoided: ${dayData.emissionsDomain.solarAvoidedKgCO2} kg),${dayData.emissionsDomain.monthlyTrend},<= 4.0 Tons\n` +
          `Ambient Climate,${dayData.climateDomain.temperatureC}C / ${dayData.climateDomain.humidityPercent}% RH (Heat Index: ${dayData.climateDomain.heatIndex.split(' ')[0]}),${dayData.climateDomain.condition},Nominal\n` +
          `NAAC Criterion VII Readiness,Compliant,High Scoring Institutional Grade,A+\n`,
        ],
        { type: 'text/plain' }
      );
      element.href = URL.createObjectURL(file);
      element.download = `PragyaDrishti_Report_${dayData.formattedDate}_${selectedRange.replace(/\s+/g, '_')}.${
        format.toLowerCase() === 'pdf' ? 'txt' : 'csv'
      }`;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);

      setTimeout(() => setExportSuccess(false), 4000);
    }, 900);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* REPORTS SUB-TAB NAVIGATION: Existing Reports vs Tally */}
      <div className="flex items-center gap-2 p-1.5 bg-[#070F22] border border-blue-500/30 rounded-2xl shadow-xl w-fit">
        <button
          onClick={() => handleSelectSubTab('existing')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
            activeSubTab === 'existing'
              ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/30 ring-1 ring-blue-400/50'
              : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
          }`}
        >
          <FileBarChart className="w-4 h-4 text-blue-300" />
          <span>Existing Reports</span>
        </button>

        <button
          onClick={() => handleSelectSubTab('tally')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
            activeSubTab === 'tally'
              ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-600/30 ring-1 ring-emerald-400/50'
              : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
          }`}
        >
          <Layers className="w-4 h-4 text-emerald-300" />
          <span>Facility &amp; Operations KPI (Tally)</span>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 uppercase">
            New
          </span>
        </button>
      </div>

      {/* RENDER ACTIVE SUB-TAB */}
      {activeSubTab === 'tally' ? (
        <TallyFinancialView
          onNavigateDomain={(domainId) => {
            if (onNavigateDomain) {
              onNavigateDomain(domainId);
            } else if (onNavigate) {
              onNavigate('campus-health', domainId);
            }
          }}
          onSwitchToExistingReports={() => handleSelectSubTab('existing')}
        />
      ) : (
        <>
          {/* Top Section Header with Date Selector & Download Action */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-300/80">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-pulse"></span>
            <span className="text-xs font-black text-emerald-800 bg-emerald-100/90 border border-emerald-300 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              Executive ESG &amp; NAAC Reporting
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Sustainability Reports
          </h2>
          <p className="text-xs sm:text-sm text-slate-700 mt-1 font-semibold leading-relaxed">
            High-level audits for <strong className="text-slate-950 font-black underline decoration-emerald-500/60 decoration-2">{dayData.formattedLongDate}</strong>. Ready for campus green audit committees and NAAC accreditations.
          </p>
        </div>

        {/* Minimal Date Selector + Download Button */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Date Selector */}
          <div className="flex items-center gap-1.5 bg-[#070F22] border border-slate-700/80 p-1 rounded-xl text-xs shadow-md">
            {['Selected Day', 'Last 7 Days', 'Month to Date', 'Academic Term'].map((range) => (
              <button
                key={range}
                onClick={() => setSelectedRange(range)}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                  selectedRange === range
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {range}
              </button>
            ))}
          </div>

          {/* Download Report Button */}
          <button
            onClick={() => handleDownload('PDF')}
            disabled={isExporting}
            className="px-4 py-2 rounded-xl text-xs font-black bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-lg shadow-emerald-600/30 flex items-center gap-2 cursor-pointer transition-all disabled:opacity-50"
          >
            {isExporting ? (
              <>
                <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin"></span>
                <span>Generating...</span>
              </>
            ) : exportSuccess ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                <span>Report Downloaded!</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>Download Executive Audit</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Safety & Demo Disclaimer Notice */}
      <div className="p-3.5 rounded-2xl bg-[#070F22] border border-cyan-500/40 text-xs text-slate-100 shadow-xl flex items-start gap-2.5">
        <Info className="w-4 h-4 text-cyan-300 shrink-0 mt-0.5" />
        <div className="leading-relaxed text-[11px] sm:text-xs">
          All live values, alerts, forecasts, and recommendations are simulated for demonstration purposes and are not official measurements.
        </div>
      </div>

      {/* 4 Semantic Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Overall Score */}
        <div className="p-5 rounded-[22px] bg-[#070F22] border-2 border-amber-500/50 shadow-2xl shadow-black/50 backdrop-blur-2xl hover:border-amber-400 transition-all duration-200">
          <div className="flex items-center justify-between text-xs text-slate-200 font-bold mb-1">
            <span>Campus Sustainability Index</span>
            <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B]"></span>
          </div>
          <div className="text-3xl font-black font-mono text-white">
            {dayData.summary.sustainabilityScore} / 100
          </div>
          <div className="text-[11px] text-[#FDE047] mt-1.5 font-bold">
            {dayData.summary.scoreDelta} vs baseline ({dayData.summary.grade} Ready)
          </div>
        </div>

        {/* Energy & Solar */}
        <div className="p-5 rounded-[22px] bg-[#070F22] border-2 border-amber-500/50 shadow-2xl shadow-black/50 backdrop-blur-2xl hover:border-amber-400 transition-all duration-200">
          <div className="flex items-center justify-between text-xs text-amber-300 font-bold mb-1">
            <span>Clean Rooftop Solar Harvest</span>
            <Zap className="w-4 h-4 text-[#F59E0B]" />
          </div>
          <div className="text-3xl font-black font-mono text-[#FBBF24]">
            {dayData.summary.solarGeneratedKWh.toLocaleString()} kWh
          </div>
          <div className="text-[11px] text-cyan-300 mt-1.5 font-bold">
            {dayData.summary.solarOffsetPercent}% grid dependency offset
          </div>
        </div>

        {/* Water */}
        <div className="p-5 rounded-[22px] bg-[#070F22] border-2 border-cyan-500/50 shadow-2xl shadow-black/50 backdrop-blur-2xl hover:border-cyan-400 transition-all duration-200">
          <div className="flex items-center justify-between text-xs text-cyan-200 font-bold mb-1">
            <span>Recycled Greywater Discharged</span>
            <Droplets className="w-4 h-4 text-[#22D3EE]" />
          </div>
          <div className="text-3xl font-black font-mono text-[#22D3EE]">
            {dayData.summary.greywaterKL} kL
          </div>
          <div className="text-[11px] text-slate-200 mt-1.5 font-semibold">
            {dayData.summary.greywaterOffsetPercent}% reused for irrigation & flushing
          </div>
        </div>

        {/* Waste */}
        <div className="p-5 rounded-[22px] bg-[#070F22] border-2 border-emerald-500/50 shadow-2xl shadow-black/50 backdrop-blur-2xl hover:border-emerald-400 transition-all duration-200">
          <div className="flex items-center justify-between text-xs text-emerald-300 font-bold mb-1">
            <span>Organic Landfill Diversion</span>
            <Trash2 className="w-4 h-4 text-[#22C55E]" />
          </div>
          <div className="text-3xl font-black font-mono text-[#34D399]">
            {dayData.summary.wasteDivertedKg.toLocaleString()} kg
          </div>
          <div className="text-[11px] text-slate-200 mt-1.5 font-semibold">
            ~{Math.round(dayData.summary.wasteDivertedKg * 0.06)} m³ methane biogas yielded
          </div>
        </div>
      </div>

      {/* Operational Facility Audits: 6 New Domain Cards */}
      <div className="rounded-[22px] p-6 bg-[#070F22] border-2 border-slate-700/80 shadow-2xl backdrop-blur-2xl">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/[0.12]">
          <div className="text-xs font-black text-cyan-300 uppercase tracking-wider flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse"></span>
            <span>Integrated Facility Operational Domains</span>
          </div>
          <span className="text-[11px] text-slate-300 font-mono font-bold">6 Categories Audited</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {/* Traffic */}
          <div className="p-4 rounded-xl bg-[#091328] border-2 border-cyan-500/40 shadow-md hover:border-cyan-400 transition-colors">
            <div className="flex items-center justify-between text-[11px] font-bold text-cyan-300 mb-1">
              <span>Traffic</span>
              <Car className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="text-xl font-black font-mono text-white">
              {dayData.trafficDomain.vehiclesToday}
            </div>
            <div className="text-[10.5px] text-slate-200 mt-1 font-semibold truncate">
              {dayData.trafficDomain.currentLevel} ({dayData.trafficDomain.avgWaitTimeMinutes}m wait)
            </div>
          </div>

          {/* Parking */}
          <div className="p-4 rounded-xl bg-[#091328] border-2 border-purple-500/40 shadow-md hover:border-purple-400 transition-colors">
            <div className="flex items-center justify-between text-[11px] font-bold text-purple-300 mb-1">
              <span>Parking</span>
              <CircleParking className="w-4 h-4 text-purple-400" />
            </div>
            <div className="text-xl font-black font-mono text-white">
              {dayData.parkingDomain.occupancyPercent}%
            </div>
            <div className="text-[10.5px] text-slate-200 mt-1 font-semibold truncate">
              {dayData.parkingDomain.availableSpaces} Open • 12 EV Bays
            </div>
          </div>

          {/* Equipment */}
          <div className="p-4 rounded-xl bg-[#091328] border-2 border-emerald-500/40 shadow-md hover:border-emerald-400 transition-colors">
            <div className="flex items-center justify-between text-[11px] font-bold text-emerald-300 mb-1">
              <span>Equipment</span>
              <Cpu className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-xl font-black font-mono text-white">
              {dayData.equipmentDomain.avgHealthScore}%
            </div>
            <div className="text-[10.5px] text-slate-200 mt-1 font-semibold truncate">
              {dayData.equipmentDomain.healthyCount}/{dayData.equipmentDomain.totalAssets} Optimal
            </div>
          </div>

          {/* Safety */}
          <div className="p-4 rounded-xl bg-[#091328] border-2 border-amber-500/40 shadow-md hover:border-amber-400 transition-colors">
            <div className="flex items-center justify-between text-[11px] font-bold text-amber-300 mb-1">
              <span>Safety</span>
              <ShieldAlert className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-xl font-black font-mono text-white">
              {dayData.safetyDomain.activeIncidentsCount}
            </div>
            <div className="text-[10.5px] text-slate-200 mt-1 font-semibold truncate">
              {dayData.safetyDomain.incidentsTodayCount} Total • 2 Resolved
            </div>
          </div>

          {/* Emissions */}
          <div className="p-4 rounded-xl bg-[#091328] border-2 border-teal-500/40 shadow-md hover:border-teal-400 transition-colors">
            <div className="flex items-center justify-between text-[11px] font-bold text-teal-300 mb-1">
              <span>Emissions</span>
              <Factory className="w-4 h-4 text-teal-400" />
            </div>
            <div className="text-xl font-black font-mono text-white">
              {dayData.emissionsDomain.todayTonsCO2} T
            </div>
            <div className="text-[10.5px] text-slate-200 mt-1 font-semibold truncate">
              -{dayData.emissionsDomain.solarAvoidedKgCO2} kg Solar Avoided
            </div>
          </div>

          {/* Climate */}
          <div className="p-4 rounded-xl bg-[#091328] border-2 border-orange-500/40 shadow-md hover:border-orange-400 transition-colors">
            <div className="flex items-center justify-between text-[11px] font-bold text-orange-300 mb-1">
              <span>Climate</span>
              <CloudSun className="w-4 h-4 text-orange-400" />
            </div>
            <div className="text-xl font-black font-mono text-white">
              {dayData.climateDomain.temperatureC}°C
            </div>
            <div className="text-[10.5px] text-slate-200 mt-1 font-semibold truncate">
              {dayData.climateDomain.condition} ({dayData.climateDomain.humidityPercent}% RH)
            </div>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 5-Day Multi-Domain Generation vs Consumption Column Graph */}
      {/* ======================================================== */}
      <TenDomainColumnGraph
        selectedRange={selectedRange}
        onNavigateDomain={onNavigateDomain}
      />
        </>
      )}
    </div>
  );
};
