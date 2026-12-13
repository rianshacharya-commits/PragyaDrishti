import React, { useState, useMemo } from 'react';
import {
  Droplets,
  AlertTriangle,
  Waves,
  TrendingDown,
  Gauge,
  CheckCircle2,
  Filter,
  Wrench,
  Layers,
  Sliders,
  Activity,
  Info,
  Calendar,
  Volume2,
} from 'lucide-react';
import { CampusZone, ZoneMetric, WaterTank } from '../types';
import { WATER_TANKS_DATA } from '../data/mockData';
import {
  detectWaterAnomalies,
  getOvernightWaterFlowAnomaly,
  HISTORICAL_WATER_7DAYS,
  AnomalyReport,
} from '../utils/anomalyEngine';

interface WaterModuleProps {
  zoneMetrics: Record<CampusZone, ZoneMetric>;
  selectedZone: CampusZone | 'All';
  onSelectZone: (zone: CampusZone) => void;
  onOpenAlertDetail?: () => void;
}

export const WaterModule: React.FC<WaterModuleProps> = ({
  zoneMetrics,
  selectedZone,
  onSelectZone,
  onOpenAlertDetail,
}) => {
  const [activeTab, setActiveTab] = useState<'consumption' | 'anomalies' | 'storage'>('consumption');
  const [tanks, setTanks] = useState<WaterTank[]>(WATER_TANKS_DATA);
  const [valveThrottled, setValveThrottled] = useState(false);
  const [anomalyThreshold, setAnomalyThreshold] = useState<number>(18); // 18% deviation threshold

  const zoneList: ZoneMetric[] = Object.values(zoneMetrics);
  const totalWater = zoneList.reduce((acc, z) => acc + z.waterTodayKL, 0);
  const totalBaseline = zoneList.reduce((acc, z) => acc + z.waterBaselineKL, 0);
  const maxZoneWater = Math.max(...zoneList.map((z) => z.waterTodayKL));

  // Run statistical anomaly detection logic on water telemetry
  const anomalyReports: AnomalyReport[] = useMemo(() => {
    return detectWaterAnomalies(zoneMetrics, anomalyThreshold);
  }, [zoneMetrics, anomalyThreshold]);

  const flaggedAnomalies = anomalyReports.filter((r) => r.isAnomaly);
  const criticalAnomalies = anomalyReports.filter((r) => r.severity === 'CRITICAL');
  const acousticAnomaly = getOvernightWaterFlowAnomaly();

  const handleThrottleValve = () => {
    setValveThrottled(true);
    // Update Hostel B tank risk state
    setTanks((prev) =>
      prev.map((t) =>
        t.id === 'TANK-HB-OHT'
          ? { ...t, flowRateLPM: 14, leakRisk: 'Moderate' }
          : t
      )
    );
  };

  return (
    <div className="space-y-6">
      {/* Top summary stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Total Water Used Today</span>
            <Droplets className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white">
            {totalWater.toFixed(1)} <span className="text-xs text-slate-400 font-sans">kL</span>
          </div>
          <p className="text-[11px] text-rose-400 mt-1 font-semibold">
            +{(((totalWater - totalBaseline) / totalBaseline) * 100).toFixed(1)}% above {totalBaseline.toFixed(1)} kL baseline
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>STP Recycled Greywater</span>
            <Waves className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-400">
            82.5 <span className="text-xs text-slate-400 font-sans">kL</span>
          </div>
          <p className="text-[11px] text-emerald-400/90 mt-1">
            41.6% offset for campus horticulture & flushing
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Water Anomaly Flags</span>
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-amber-300">
            {flaggedAnomalies.length} Zones
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Exceeding 7-day average by &gt;{anomalyThreshold}%
          </p>
        </div>

        <div className="bg-slate-900 border border-rose-900/50 rounded-xl p-4 relative overflow-hidden bg-rose-950/20">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Acoustic Nocturnal Leak</span>
            <Volume2 className="w-4 h-4 text-rose-400 animate-pulse" />
          </div>
          <div className="text-2xl font-bold font-mono text-rose-400">
            {valveThrottled ? 'Throttled' : '42.0 LPM Spike'}
          </div>
          <p className="text-[11px] text-rose-300 mt-1">
            {acousticAnomaly.multiplierFactor}x normal baseline (Hostel B)
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-2">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('consumption')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'consumption'
                ? 'bg-cyan-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            Zone Water Telemetry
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
            <span>Anomaly Diagnostics ({flaggedAnomalies.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('storage')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'storage'
                ? 'bg-teal-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Tanks & Sump Telemetry</span>
          </button>
        </div>

        {activeTab === 'anomalies' && (
          <div className="flex items-center gap-2 text-xs bg-slate-900 border border-slate-800 px-3 py-1 rounded-lg">
            <Sliders className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-slate-400">Anomaly Threshold:</span>
            {[15, 18, 25, 30].map((th) => (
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

      {/* Tab 1: Zone Water Consumption */}
      {activeTab === 'consumption' && (
        <div className="space-y-6">
          {/* Critical Alert Card: Hostel B */}
          <div className="bg-rose-950/30 border border-rose-500/40 rounded-xl p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-lg bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0 mt-0.5">
                  <Droplets className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-base font-bold text-white">
                      Unusual Water Consumption in Hostel B
                    </h4>
                    <span className="text-[10px] uppercase font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30 px-2 py-0.5 rounded">
                      Critical Anomaly Flag
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-1 max-w-3xl leading-relaxed">
                    Ultrasonic flow meters recorded steady <strong>42 LPM flow between 02:00 AM - 05:00 AM</strong>.
                    Today&apos;s total is <strong>62.4 kL</strong> vs 7-day historical baseline of <strong>41.5 kL</strong> (+50.4% unmetered loss, Z=+3.6&sigma;).
                  </p>
                  <div className="mt-3 p-2.5 rounded bg-slate-900/90 border border-slate-800 text-xs text-slate-300 space-y-1">
                    <div>
                      <strong className="text-emerald-400">Explainable Recommendation:</strong> Isolate Sectional Gate Valve B-2 (Floor 2 shaft) to halt unmetered loss. Inspect underground cistern float valves and common washrooms B201-B212.
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Estimated Resource Impact: ~{acousticAnomaly.estimatedHourlyLossLiters.toLocaleString()} Liters/hour loss + excess booster pump runtime.
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 shrink-0">
                {!valveThrottled ? (
                  <button
                    onClick={handleThrottleValve}
                    className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-semibold flex items-center gap-2 shadow-sm cursor-pointer transition-colors"
                  >
                    <Wrench className="w-3.5 h-3.5" />
                    <span>Remote Throttle Valve B-2 (50%)</span>
                  </button>
                ) : (
                  <div className="px-3 py-2 bg-emerald-950/80 border border-emerald-700/80 text-emerald-300 rounded-lg text-xs flex items-center gap-1.5 font-medium">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Line Pressure Throttled (Flow: 14 LPM)</span>
                  </div>
                )}
                <button
                  onClick={() => setActiveTab('anomalies')}
                  className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium border border-slate-700 cursor-pointer"
                >
                  View Historical Baselines
                </button>
              </div>
            </div>
          </div>

          {/* Zone Water Consumption Distribution */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <h3 className="text-sm lg:text-base font-bold text-white mb-1 flex items-center gap-2">
              <Droplets className="w-4 h-4 text-cyan-400" />
              <span>Water Consumption by Campus Zone (kL) vs 7-Day Baselines</span>
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Real-time ultrasonic telemetry compared to recent historical averages with automated anomaly detection
            </p>

            <div className="space-y-3">
              {zoneList.map((z) => {
                const percent = (z.waterTodayKL / maxZoneWater) * 100;
                const report = anomalyReports.find((r) => r.zone === z.zone);
                const isAnomaly = report?.isAnomaly;
                const isCritical = report?.severity === 'CRITICAL';

                return (
                  <div
                    key={z.zone}
                    onClick={() => onSelectZone(z.zone)}
                    className={`p-3 rounded-lg border transition-all cursor-pointer ${
                      selectedZone === z.zone
                        ? 'bg-slate-800 border-cyan-500'
                        : isCritical
                        ? 'bg-rose-950/20 border-rose-500/50 hover:border-rose-400'
                        : isAnomaly
                        ? 'bg-slate-900/90 border-amber-500/40 hover:border-amber-400'
                        : 'bg-slate-950/40 border-slate-800/80 hover:bg-slate-800/40'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-semibold text-white flex items-center gap-2">
                        {z.zone}
                        {isCritical && (
                          <span className="text-[10px] bg-rose-500/20 text-rose-300 border border-rose-500/40 px-2 py-0.5 rounded font-mono font-bold">
                            CRITICAL LEAK (+{report?.deltaPercent}%)
                          </span>
                        )}
                        {report?.severity === 'ELEVATED' && (
                          <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2 py-0.5 rounded font-mono font-bold">
                            ELEVATED DRIFT (+{report?.deltaPercent}%)
                          </span>
                        )}
                      </span>
                      <span className="font-mono text-slate-300">
                        <strong className="text-white">{z.waterTodayKL.toFixed(1)}</strong> kL /{' '}
                        <span className="text-slate-400">7d Mean: {report?.mean} kL</span>
                      </span>
                    </div>

                    <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        style={{ width: `${percent}%` }}
                        className={`h-full rounded-full transition-all duration-500 ${
                          isCritical
                            ? 'bg-rose-500'
                            : isAnomaly
                            ? 'bg-amber-500'
                            : 'bg-gradient-to-r from-cyan-500 to-teal-400'
                        }`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Anomaly Diagnostics Center */}
      {activeTab === 'anomalies' && (
        <div className="space-y-6">
          {/* Overview of the Anomaly Logic */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <h3 className="text-base font-bold text-white flex items-center gap-2 mb-1">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>Water Anomaly Detection Logic & Baseline Comparison</span>
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">
              Telemetry values are benchmarked against 7-day rolling historical averages.
              Anomalies are flagged whenever daily water volume exceeds the historical baseline by{' '}
              <strong className="text-amber-300">&gt;+{anomalyThreshold}%</strong> or when acoustic flow rate
              exhibits flatline unmetered draw during nighttime low-occupancy hours (02:00 – 05:00 AM).
            </p>

            {/* Acoustic Leak Highlight Card */}
            <div className="mt-4 p-4 rounded-xl bg-rose-950/20 border border-rose-500/50 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <div className="flex items-center gap-2 text-rose-300 font-bold mb-1">
                  <Volume2 className="w-4 h-4 text-rose-400" />
                  <span>Nocturnal Acoustic Flow Sensor Spike Isolated: {acousticAnomaly.location}</span>
                </div>
                <p className="text-slate-300">
                  Recorded continuous flat <strong>{acousticAnomaly.currentFlowLPM} LPM</strong> flow from {acousticAnomaly.startTime} onwards vs standard baseline of{' '}
                  <strong>{acousticAnomaly.normalBaselineLPM} LPM</strong> ({acousticAnomaly.multiplierFactor}x excess loss).
                </p>
              </div>

              <div className="font-mono text-right shrink-0">
                <div className="text-rose-400 font-bold">~{acousticAnomaly.estimatedHourlyLossLiters} Liters/hour Wasted</div>
                <div className="text-[11px] text-slate-400">Continuous Unmetered Flow Loss</div>
              </div>
            </div>
          </div>

          {/* Anomaly Reports Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {anomalyReports.map((report) => {
              const isCritical = report.severity === 'CRITICAL';
              const isAnomaly = report.isAnomaly;

              return (
                <div
                  key={report.zone}
                  className={`p-5 rounded-xl border flex flex-col justify-between transition-all ${
                    isCritical
                      ? 'bg-rose-950/20 border-rose-500/50 shadow-md shadow-rose-950/20'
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
                          ? 'CRITICAL SPIKE'
                          : report.severity === 'ELEVATED'
                          ? 'ELEVATED USAGE'
                          : 'NORMAL BASELINE'}
                      </span>
                    </div>

                    {/* Metric comparisons */}
                    <div className="grid grid-cols-3 gap-2 bg-slate-950/80 p-3 rounded-lg border border-slate-800 text-xs mb-3 font-mono">
                      <div>
                        <div className="text-[10px] text-slate-400">Current Reading:</div>
                        <div className={`font-bold text-sm ${isAnomaly ? 'text-rose-300' : 'text-white'}`}>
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
                        <div className="text-[10px] text-slate-400">Delta vs Baseline:</div>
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
                      <span>Tolerance: [{report.normalRangeMin} - {report.normalRangeMax}]</span>
                    </div>

                    {/* 7-Day Sparkline */}
                    <div className="mb-3">
                      <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                        <span>Recent 7-Day Water Telemetry</span>
                        <span className="font-mono">Mean: {report.mean} kL</span>
                      </div>
                      <div className="flex items-end gap-1.5 h-10 bg-slate-950/60 p-1.5 rounded border border-slate-800">
                        {report.historical7Days.map((val, idx) => {
                          const height = Math.min(100, Math.max(15, ((val - 5) / 65) * 100));
                          return (
                            <div
                              key={idx}
                              style={{ height: `${height}%` }}
                              title={`Day T-${7 - idx}: ${val} kL`}
                              className="flex-1 bg-slate-700 hover:bg-slate-500 rounded-xs transition-colors"
                            />
                          );
                        })}
                        {/* Today's bar */}
                        <div
                          style={{
                            height: `${Math.min(100, Math.max(15, ((report.currentValue - 5) / 65) * 100))}%`,
                          }}
                          title={`Today: ${report.currentValue} kL`}
                          className={`flex-1 rounded-xs transition-colors ${
                            isCritical
                              ? 'bg-rose-500 animate-pulse'
                              : isAnomaly
                              ? 'bg-amber-400'
                              : 'bg-cyan-400'
                          }`}
                        />
                      </div>
                    </div>

                    {/* Diagnostic Explanation */}
                    <div className="text-xs text-slate-300 space-y-1.5 pt-2 border-t border-slate-800/80">
                      <div>
                        <strong className="text-amber-300">Diagnosed Cause:</strong>{' '}
                        {report.diagnosedCause}
                      </div>
                      <div>
                        <strong className="text-emerald-400">Action Plan:</strong>{' '}
                        {report.remedyRecommendation}
                      </div>
                    </div>
                  </div>

                  {isAnomaly && (
                    <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
                      <span className="text-[11px] text-rose-400 font-mono">
                        Excess Draw: +{(report.currentValue - report.mean).toFixed(1)} kL
                      </span>
                      {report.zone === 'Hostel B' && !valveThrottled && (
                        <button
                          onClick={handleThrottleValve}
                          className="text-xs text-rose-300 hover:text-white underline font-medium cursor-pointer"
                        >
                          Throttle Valve B-2
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 3: Storage Tanks & Sump Telemetry */}
      {activeTab === 'storage' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h3 className="text-sm lg:text-base font-bold text-white mb-1 flex items-center gap-2">
            <Layers className="w-4 h-4 text-teal-400" />
            <span>Water Tanks & Sump Telemetry</span>
          </h3>
          <p className="text-xs text-slate-400 mb-4">
            Real-time level sensors, discharge rates, and leak risk indicators
          </p>

          <div className="space-y-3">
            {tanks.map((tank) => {
              const isHighRisk = tank.leakRisk === 'High';
              return (
                <div
                  key={tank.id}
                  className={`p-3 rounded-lg border text-xs ${
                    isHighRisk
                      ? 'bg-rose-950/20 border-rose-500/50'
                      : 'bg-slate-950/40 border-slate-800/80'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div>
                      <div className="font-semibold text-white">{tank.name}</div>
                      <div className="text-[11px] text-slate-400">{tank.zone}</div>
                    </div>
                    <div className="text-right">
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
                          isHighRisk
                            ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                            : tank.leakRisk === 'Moderate'
                            ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                            : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                        }`}
                      >
                        {tank.leakRisk} Leak Risk
                      </span>
                      <div className="text-[11px] font-mono text-slate-300 mt-1">
                        Flow: {tank.flowRateLPM} LPM
                      </div>
                    </div>
                  </div>

                  {/* Level bar */}
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        style={{ width: `${tank.fillPercentage}%` }}
                        className={`h-full rounded-full ${
                          tank.fillPercentage < 40
                            ? 'bg-rose-500'
                            : tank.fillPercentage > 75
                            ? 'bg-emerald-500'
                            : 'bg-cyan-500'
                        }`}
                      />
                    </div>
                    <span className="font-mono text-[11px] text-slate-300 w-12 text-right">
                      {tank.fillPercentage}%
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                    <span>{tank.currentLevelKL} kL Current</span>
                    <span>Cap: {tank.capacityKL} kL</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
