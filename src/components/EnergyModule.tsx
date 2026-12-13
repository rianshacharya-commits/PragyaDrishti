import React, { useState, useMemo } from 'react';
import {
  Zap,
  Sun,
  Moon,
  AlertTriangle,
  Building,
  TrendingUp,
  Activity,
  ArrowRight,
  Info,
  Calendar,
  Sparkles,
  Sliders,
  CheckCircle2,
  HelpCircle,
  Clock,
  Flame,
} from 'lucide-react';
import { CampusZone, ZoneMetric } from '../types';
import { HOURLY_CAMPUS_PROFILE } from '../data/mockData';
import {
  detectEnergyAnomalies,
  HISTORICAL_ENERGY_7DAYS,
  AnomalyReport,
} from '../utils/anomalyEngine';
import {
  TOMORROW_ENERGY_HOURLY,
  TOMORROW_ENERGY_SUMMARY,
  ENERGY_FORECAST_ASSUMPTIONS,
} from '../utils/forecastEngine';

interface EnergyModuleProps {
  zoneMetrics: Record<CampusZone, ZoneMetric>;
  selectedZone: CampusZone | 'All';
  onSelectZone: (zone: CampusZone) => void;
  onOpenAlertDetail?: () => void;
}

export const EnergyModule: React.FC<EnergyModuleProps> = ({
  zoneMetrics,
  selectedZone,
  onSelectZone,
  onOpenAlertDetail,
}) => {
  const [activeTab, setActiveTab] = useState<'consumption' | 'anomalies' | 'forecast'>('consumption');
  const [anomalyThreshold, setAnomalyThreshold] = useState<number>(20); // 20% deviation threshold
  const [selectedForecastHour, setSelectedForecastHour] = useState<string>('12:00');

  const zoneList: ZoneMetric[] = Object.values(zoneMetrics);
  const totalEnergy = zoneList.reduce((acc, z) => acc + z.energyTodayKWh, 0);
  const totalSolar = zoneList.reduce((acc, z) => acc + (z.solarGeneratedKWh || 0), 0);
  const peakDemandKW = Math.max(...zoneList.map((z) => z.energyPeakKW));
  const maxZoneEnergy = Math.max(...zoneList.map((z) => z.energyTodayKWh));

  // Run real-time anomaly detection logic using recent 7-day historical averages
  const anomalyReports: AnomalyReport[] = useMemo(() => {
    return detectEnergyAnomalies(zoneMetrics, anomalyThreshold);
  }, [zoneMetrics, anomalyThreshold]);

  const flaggedAnomalies = anomalyReports.filter((r) => r.isAnomaly);
  const criticalAnomalies = anomalyReports.filter((r) => r.severity === 'CRITICAL');

  // Selected hour data point for tomorrow's forecast
  const activeForecastPoint =
    TOMORROW_ENERGY_HOURLY.find((p) => p.hour === selectedForecastHour) ||
    TOMORROW_ENERGY_HOURLY[12];

  return (
    <div className="space-y-6">
      {/* Top summary row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Total Campus Consumption</span>
            <Zap className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white">
            {totalEnergy.toLocaleString()} <span className="text-xs text-slate-400 font-sans">kWh</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Sum across 8 monitored zones</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Solar Rooftop Generation</span>
            <Sun className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-400">
            {totalSolar.toLocaleString()} <span className="text-xs text-slate-400 font-sans">kWh</span>
          </div>
          <p className="text-[11px] text-emerald-400/90 mt-1">
            {((totalSolar / totalEnergy) * 100).toFixed(1)}% Grid offset (340 kWp)
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Historical Baseline Drift</span>
            <TrendingUp className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-rose-400">
            {flaggedAnomalies.length} Flagged
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Zones &gt;{anomalyThreshold}% above 7-day average
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Tomorrow 24h Forecast</span>
            <Sparkles className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-cyan-300">
            {TOMORROW_ENERGY_SUMMARY.totalPredictedKWh.toLocaleString()}{' '}
            <span className="text-xs text-slate-400 font-sans">kWh</span>
          </div>
          <p className="text-[11px] text-emerald-400 font-semibold mt-1">
            {TOMORROW_ENERGY_SUMMARY.comparisonWithTodayPercent}% vs today (with BMS setback)
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-2">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('consumption')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'consumption'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            Building Consumption
          </button>
          <button
            onClick={() => setActiveTab('anomalies')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'anomalies'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Anomaly Detection ({flaggedAnomalies.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('forecast')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'forecast'
                ? 'bg-cyan-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Tomorrow&apos;s 24h Forecast & Assumptions</span>
          </button>
        </div>

        {activeTab === 'anomalies' && (
          <div className="flex items-center gap-2 text-xs bg-slate-900 border border-slate-800 px-3 py-1 rounded-lg">
            <Sliders className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-slate-400">Flagging Threshold:</span>
            {[15, 20, 25, 30].map((th) => (
              <button
                key={th}
                onClick={() => setAnomalyThreshold(th)}
                className={`px-2 py-0.5 rounded text-[11px] font-mono transition-colors ${
                  anomalyThreshold === th
                    ? 'bg-amber-500 text-black font-bold'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                +{th}%
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Tab 1: Building Consumption View */}
      {activeTab === 'consumption' && (
        <div className="space-y-6">
          {/* Anomaly Callout Banner if detected */}
          {criticalAnomalies.length > 0 && (
            <div className="bg-amber-950/30 border border-amber-500/40 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-amber-200">
                    High Nighttime Energy Use in {criticalAnomalies[0].zone}
                  </h4>
                  <p className="text-xs text-slate-300">
                    {criticalAnomalies[0].diagnosedCause}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setActiveTab('anomalies')}
                className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-xs font-medium cursor-pointer transition-colors"
              >
                Inspect Statistical Anomaly
              </button>
            </div>
          )}

          {/* Building Comparison Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Building className="w-4 h-4 text-emerald-400" />
                  <span>Energy Consumption by Campus Building</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Comparing today&apos;s load against 7-day rolling historical baseline averages
                </p>
              </div>

              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1 text-slate-400">
                  <span className="w-3 h-3 rounded bg-amber-500"></span> Grid Import
                </span>
                <span className="flex items-center gap-1 text-slate-400">
                  <span className="w-3 h-3 rounded bg-emerald-500"></span> Solar Offset
                </span>
              </div>
            </div>

            {/* Building Bars Table / Chart */}
            <div className="space-y-3.5">
              {zoneList.map((metric) => {
                const isSelected = selectedZone === metric.zone;
                const energyPercent = (metric.energyTodayKWh / maxZoneEnergy) * 100;
                const solarOffset = metric.solarGeneratedKWh || 0;
                const solarPercent = (solarOffset / metric.energyTodayKWh) * 100;
                const report = anomalyReports.find((r) => r.zone === metric.zone);
                const isAnomaly = report?.isAnomaly;

                return (
                  <div
                    key={metric.zone}
                    onClick={() => onSelectZone(metric.zone)}
                    className={`p-3 rounded-lg border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-slate-800/90 border-emerald-500 shadow-md'
                        : isAnomaly
                        ? 'bg-slate-900/90 border-amber-500/50 hover:border-amber-400'
                        : 'bg-slate-950/40 border-slate-800/80 hover:bg-slate-800/40'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-white">{metric.zone}</span>
                        {isAnomaly && (
                          <span className="text-[10px] bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded border border-amber-500/40 font-mono font-bold">
                            ANOMALY: +{report?.deltaPercent}% vs 7-day avg
                          </span>
                        )}
                        {metric.zone === 'Parking Zone' && (
                          <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-500/30">
                            Solar Canopy Export
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-slate-300 font-mono">
                        <span>
                          <strong className="text-white">{metric.energyTodayKWh.toLocaleString()}</strong> kWh
                        </span>
                        <span className="text-slate-500">|</span>
                        <span className="text-slate-400 text-[11px]">
                          7d Baseline: <strong className="text-slate-300">{report?.mean} kWh</strong>
                        </span>
                        <span className="text-slate-500">|</span>
                        <span className="text-emerald-400 text-[11px]">
                          Solar: +{solarOffset} kWh ({solarPercent.toFixed(0)}%)
                        </span>
                      </div>
                    </div>

                    {/* Progress bar visual */}
                    <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden flex">
                      <div
                        style={{ width: `${energyPercent}%` }}
                        className={`h-full rounded-full transition-all duration-500 ${
                          isAnomaly ? 'bg-amber-500' : 'bg-gradient-to-r from-amber-500 to-emerald-500'
                        }`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 24-Hour Campus Hourly Load Profile (kWh) */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm lg:text-base font-bold text-white flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-400" />
                  <span>Today&apos;s 24-Hour Campus Hourly Profile (kWh)</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Highlights nocturnal baselines, chiller setbacks, and midday academic surge
                </p>
              </div>
              <span className="text-xs font-mono text-slate-400 bg-slate-800 px-2.5 py-1 rounded">
                Hourly Smart Sub-meter Aggregation
              </span>
            </div>

            {/* CSS Chart representation */}
            <div className="grid grid-cols-6 sm:grid-cols-12 gap-2 items-end h-44 pt-6 pb-2 border-b border-slate-800">
              {HOURLY_CAMPUS_PROFILE.map((item) => {
                const heightPercent = (item.energyKWh / 600) * 100;
                const isNightAnomaly = item.hour === '02:00' || item.hour === '04:00';
                const isPeak = item.hour === '12:00';

                return (
                  <div key={item.hour} className="flex flex-col items-center gap-1.5 h-full justify-end group">
                    <span className="text-[10px] font-mono text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
                      {item.energyKWh}
                    </span>
                    <div
                      style={{ height: `${heightPercent}%` }}
                      className={`w-full max-w-[28px] rounded-t transition-all ${
                        isPeak
                          ? 'bg-amber-400'
                          : isNightAnomaly
                          ? 'bg-amber-600/90'
                          : 'bg-emerald-500/80 hover:bg-emerald-400'
                      }`}
                      title={`${item.hour}: ${item.energyKWh} kWh`}
                    />
                    <span className="text-[10px] font-mono text-slate-500">{item.hour}</span>
                  </div>
                );
              })}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between text-xs text-slate-400">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded bg-emerald-500"></span> Standard Load
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded bg-amber-400"></span> Midday Peak
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded bg-amber-600"></span> Overnight Inefficiency
                </span>
              </div>
              <span className="text-[11px] text-slate-400 italic">
                Synthetic decision-support data for engineering campus facilities
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Anomaly Detection Center */}
      {activeTab === 'anomalies' && (
        <div className="space-y-6">
          {/* Methodological header explanation */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                  <span>Statistical Anomaly Detection Engine (Energy Telemetry)</span>
                </h3>
                <p className="text-xs text-slate-300 mt-1 max-w-3xl leading-relaxed">
                  The anomaly detection algorithm monitors real-time sub-meter readings across all 8 zones
                  against a 7-day rolling historical baseline (Days T-7 to T-1). A value is dynamically flagged
                  when current consumption exceeds the historical mean by more than{' '}
                  <strong className="text-amber-300">+{anomalyThreshold}%</strong> or drifts outside the standard
                  normal tolerance interval (<span className="font-mono text-cyan-300">&mu; + 1.5&sigma;</span>, Z-score &gt; 1.5).
                </p>
              </div>

              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-right shrink-0">
                <div className="text-[11px] text-slate-400">Detection Sensitivity:</div>
                <div className="text-amber-400 font-mono font-bold text-sm">
                  &gt; +{anomalyThreshold}% Deviation
                </div>
                <div className="text-[10px] text-slate-500">
                  {flaggedAnomalies.length} of 8 zones flagged
                </div>
              </div>
            </div>
          </div>

          {/* Anomaly Breakdown Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {anomalyReports.map((report) => {
              const isAnomaly = report.isAnomaly;
              const isCritical = report.severity === 'CRITICAL';

              return (
                <div
                  key={report.zone}
                  className={`p-5 rounded-xl border flex flex-col justify-between transition-all ${
                    isCritical
                      ? 'bg-amber-950/20 border-amber-500/60 shadow-lg shadow-amber-950/10'
                      : isAnomaly
                      ? 'bg-slate-900/90 border-amber-500/40'
                      : 'bg-slate-950/50 border-slate-800/80'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-white text-sm">{report.zone}</span>
                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                          isCritical
                            ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                            : isAnomaly
                            ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                            : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                        }`}
                      >
                        {report.severity === 'CRITICAL'
                          ? 'CRITICAL ANOMALY'
                          : report.severity === 'ELEVATED'
                          ? 'ELEVATED DRIFT'
                          : 'NORMAL BASELINE'}
                      </span>
                    </div>

                    {/* Metric comparisons */}
                    <div className="grid grid-cols-3 gap-2 bg-slate-950/80 p-3 rounded-lg border border-slate-800 text-xs mb-3 font-mono">
                      <div>
                        <div className="text-[10px] text-slate-400">Current Value:</div>
                        <div className={`font-bold text-sm ${isAnomaly ? 'text-amber-300' : 'text-white'}`}>
                          {report.currentValue} {report.unit}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-400">7-Day Mean (&mu;):</div>
                        <div className="text-slate-200 text-sm font-semibold">
                          {report.mean} {report.unit}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-400">Deviation & Delta:</div>
                        <div
                          className={`text-sm font-bold ${
                            report.deltaPercent > 0
                              ? isAnomaly
                                ? 'text-rose-400'
                                : 'text-amber-400'
                              : 'text-emerald-400'
                          }`}
                        >
                          {report.deltaPercent > 0 ? `+${report.deltaPercent}%` : `${report.deltaPercent}%`}
                        </div>
                      </div>
                    </div>

                    {/* Statistical details */}
                    <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono mb-3 bg-slate-900/90 px-3 py-1.5 rounded border border-slate-800">
                      <span>Std Dev (&sigma;): &plusmn;{report.stdDev}</span>
                      <span>Z-Score: {report.zScore}&sigma;</span>
                      <span>Normal Band: [{report.normalRangeMin} - {report.normalRangeMax}]</span>
                    </div>

                    {/* 7-Day Sparkline bars */}
                    <div className="mb-3">
                      <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                        <span>Recent 7-Day Trend (Days T-7 to T-1)</span>
                        <span className="font-mono">Mean: {report.mean} kWh</span>
                      </div>
                      <div className="flex items-end gap-1.5 h-10 bg-slate-950/60 p-1.5 rounded border border-slate-800">
                        {report.historical7Days.map((val, idx) => {
                          const height = Math.min(100, Math.max(15, ((val - 400) / 1200) * 100));
                          return (
                            <div
                              key={idx}
                              style={{ height: `${height}%` }}
                              title={`Day T-${7 - idx}: ${val} kWh`}
                              className="flex-1 bg-slate-700 hover:bg-slate-500 rounded-xs transition-colors"
                            />
                          );
                        })}
                        {/* Today's value highlighted */}
                        <div
                          style={{
                            height: `${Math.min(100, Math.max(15, ((report.currentValue - 400) / 1200) * 100))}%`,
                          }}
                          title={`Today: ${report.currentValue} kWh`}
                          className={`flex-1 rounded-xs transition-colors ${
                            isAnomaly ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'
                          }`}
                        />
                      </div>
                    </div>

                    {/* Diagnosis explanation */}
                    <div className="text-xs text-slate-300 space-y-1.5 pt-2 border-t border-slate-800/80">
                      <div>
                        <strong className="text-amber-300">Root Cause Diagnosis:</strong>{' '}
                        {report.diagnosedCause}
                      </div>
                      <div>
                        <strong className="text-emerald-400">Corrective Action:</strong>{' '}
                        {report.remedyRecommendation}
                      </div>
                    </div>
                  </div>

                  {isAnomaly && (
                    <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
                      <span className="text-[11px] text-amber-400 font-mono">
                        Excess Draw: +{Math.round(report.currentValue - report.mean)} kWh
                      </span>
                      <button
                        onClick={onOpenAlertDetail}
                        className="text-xs text-amber-300 hover:text-amber-200 font-medium underline cursor-pointer"
                      >
                        BMS Control Action
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 3: Tomorrow's 24-Hour Energy Forecast & Assumptions */}
      {activeTab === 'forecast' && (
        <div className="space-y-6">
          {/* Forecast Summary Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
              <div className="text-slate-400 text-xs mb-1">Tomorrow&apos;s Gross Energy</div>
              <div className="text-2xl font-bold font-mono text-cyan-300">
                {TOMORROW_ENERGY_SUMMARY.totalPredictedKWh.toLocaleString()}{' '}
                <span className="text-xs text-slate-400 font-sans">kWh</span>
              </div>
              <p className="text-[11px] text-emerald-400 mt-1">
                {TOMORROW_ENERGY_SUMMARY.comparisonWithTodayPercent}% vs Today&apos;s load
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
              <div className="text-slate-400 text-xs mb-1">Forecast Solar Offset</div>
              <div className="text-2xl font-bold font-mono text-emerald-400">
                {TOMORROW_ENERGY_SUMMARY.totalSolarGenerationKWh.toLocaleString()}{' '}
                <span className="text-xs text-slate-400 font-sans">kWh</span>
              </div>
              <p className="text-[11px] text-emerald-400/90 mt-1">
                {TOMORROW_ENERGY_SUMMARY.solarOffsetPercent}% clean solar share
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
              <div className="text-slate-400 text-xs mb-1">Net Grid Demand (Purchased)</div>
              <div className="text-2xl font-bold font-mono text-white">
                {TOMORROW_ENERGY_SUMMARY.netGridImportKWh.toLocaleString()}{' '}
                <span className="text-xs text-slate-400 font-sans">kWh</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Projected Clean Offset: {TOMORROW_ENERGY_SUMMARY.solarOffsetPercent}%
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
              <div className="text-slate-400 text-xs mb-1">Peak Demand Hour</div>
              <div className="text-2xl font-bold font-mono text-amber-300">
                {TOMORROW_ENERGY_SUMMARY.predictedPeakDemandKW}{' '}
                <span className="text-xs text-slate-400 font-sans">kW</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Forecasted at {TOMORROW_ENERGY_SUMMARY.peakHour}
              </p>
            </div>
          </div>

          {/* Hourly 24-Hour Forward Forecast Curve */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="text-sm lg:text-base font-bold text-white flex items-center gap-2">
                  <Activity className="w-4 h-4 text-cyan-400" />
                  <span>24-Hour Hourly Prediction: Tomorrow vs Today vs Baseline (kWh)</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Hour-by-hour forecast model factoring academic timetable, solar irradiation, and weather cooling loads
                </p>
              </div>

              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1 text-slate-300">
                  <span className="w-3 h-3 rounded bg-cyan-400"></span> Predicted Tomorrow
                </span>
                <span className="flex items-center gap-1 text-slate-400">
                  <span className="w-3 h-3 rounded bg-emerald-500"></span> Solar PV
                </span>
                <span className="flex items-center gap-1 text-slate-400">
                  <span className="w-3 h-3 rounded bg-amber-500/60"></span> Today Actual
                </span>
              </div>
            </div>

            {/* Visual 24-Hour Chart */}
            <div className="grid grid-cols-12 md:grid-cols-24 gap-1 items-end h-48 pt-6 pb-2 border-b border-slate-800">
              {TOMORROW_ENERGY_HOURLY.map((point) => {
                const heightPercent = (point.predictedLoadKWh / 600) * 100;
                const solarHeight = (point.predictedSolarKWh / 600) * 100;
                const isSelected = selectedForecastHour === point.hour;

                return (
                  <div
                    key={point.hour}
                    onClick={() => setSelectedForecastHour(point.hour)}
                    className={`flex flex-col items-center gap-1 h-full justify-end group cursor-pointer ${
                      isSelected ? 'scale-105' : ''
                    }`}
                  >
                    <div className="w-full relative flex items-end justify-center h-full">
                      {/* Solar portion indicator */}
                      {solarHeight > 0 && (
                        <div
                          style={{ height: `${solarHeight}%` }}
                          className="w-full max-w-[18px] bg-emerald-500/70 rounded-t absolute bottom-0 z-10"
                        />
                      )}
                      {/* Gross predicted load */}
                      <div
                        style={{ height: `${heightPercent}%` }}
                        className={`w-full max-w-[18px] rounded-t transition-all ${
                          isSelected
                            ? 'bg-cyan-300 ring-2 ring-cyan-400'
                            : 'bg-cyan-600/80 group-hover:bg-cyan-500'
                        }`}
                      />
                    </div>
                    <span
                      className={`text-[9px] font-mono ${
                        isSelected ? 'text-cyan-300 font-bold' : 'text-slate-500'
                      }`}
                    >
                      {point.hour.slice(0, 2)}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Selected Hour Telemetry Inspector */}
            <div className="mt-4 p-3 rounded-lg bg-slate-950/80 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-cyan-400" />
                <span className="font-semibold text-white">
                  Telemetry Focus for {activeForecastPoint.hour} IST:
                </span>
              </div>
              <div className="flex items-center gap-4 font-mono text-slate-300">
                <span>
                  Predicted Load: <strong className="text-cyan-300">{activeForecastPoint.predictedLoadKWh} kWh</strong>
                </span>
                <span>
                  Solar Output: <strong className="text-emerald-400">{activeForecastPoint.predictedSolarKWh} kWh</strong>
                </span>
                <span>
                  Net Grid Import: <strong className="text-white">{activeForecastPoint.netDemandKWh} kWh</strong>
                </span>
                <span>
                  Today&apos;s Actual: <strong className="text-amber-300">{activeForecastPoint.todayActualKWh} kWh</strong>
                </span>
              </div>
            </div>
          </div>

          {/* Simple-Language Assumptions Section */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <div className="flex items-center gap-2 mb-2">
              <HelpCircle className="w-4 h-4 text-emerald-400" />
              <h3 className="text-base font-bold text-white">
                Assumptions Behind Tomorrow&apos;s Energy Forecast (In Simple Language)
              </h3>
            </div>
            <p className="text-xs text-slate-400 mb-5 leading-relaxed">
              Every predictive model relies on transparent physical and behavioral hypotheses.
              Here are the exact real-world assumptions our AI engine used to project tomorrow&apos;s 24-hour curve:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {ENERGY_FORECAST_ASSUMPTIONS.map((asm) => (
                <div
                  key={asm.id}
                  className="bg-slate-950/60 border border-slate-800/90 rounded-xl p-4 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px] text-cyan-400 font-semibold mb-1">
                      <span>{asm.category}</span>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    </div>
                    <h4 className="text-sm font-bold text-white mb-2">{asm.title}</h4>
                    <p className="text-xs text-slate-300 leading-relaxed mb-3">
                      {asm.explanation}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-slate-800/80 text-[11px] text-slate-400 bg-slate-900/50 p-2 rounded">
                    <strong className="text-slate-300">Model Impact:</strong> {asm.impactDetail}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
