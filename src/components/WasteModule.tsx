import React, { useState, useMemo } from 'react';
import {
  Trash2,
  AlertTriangle,
  Clock,
  BatteryCharging,
  Recycle,
  CheckCircle2,
  Flame,
  Truck,
  Sparkles,
  HelpCircle,
  TrendingUp,
  Filter,
  Calendar,
  Layers,
} from 'lucide-react';
import { CampusZone, WasteBin } from '../types';
import { WASTE_BINS_DATA } from '../data/mockData';
import {
  generate24HourBinForecast,
  WASTE_FORECAST_ASSUMPTIONS,
  BinForecastDetail,
} from '../utils/forecastEngine';

interface WasteModuleProps {
  selectedZone: CampusZone | 'All';
  onSelectZone: (zone: CampusZone) => void;
  onOpenAlertDetail?: () => void;
}

export const WasteModule: React.FC<WasteModuleProps> = ({
  selectedZone,
  onSelectZone,
  onOpenAlertDetail,
}) => {
  const [activeTab, setActiveTab] = useState<'bins' | 'forecast' | 'assumptions'>('bins');
  const [bins, setBins] = useState<WasteBin[]>(WASTE_BINS_DATA);
  const [clearedBins, setClearedBins] = useState<string[]>([]);
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>('All');
  const [selectedBinForForecast, setSelectedBinForForecast] = useState<string>('BIN-CAN-01');

  const handleEmptyBin = (binId: string) => {
    setClearedBins((prev) => [...prev, binId]);
    setBins((prev) =>
      prev.map((b) =>
        b.id === binId
          ? {
              ...b,
              fillPercentage: 12,
              hoursUntilOverflow: 48,
              status: 'Normal',
              lastEmptied: 'Just now (Truck Dispatched)',
            }
          : b
      )
    );
  };

  const filteredBins = bins.filter((bin) => {
    const matchZone = selectedZone === 'All' || bin.location === selectedZone;
    const matchCat = activeCategoryFilter === 'All' || bin.category === activeCategoryFilter;
    return matchZone && matchCat;
  });

  const overflowRiskCount = bins.filter((b) => b.status === 'Overflow Risk').length;
  const avgFill = Math.round(
    bins.reduce((acc, b) => acc + b.fillPercentage, 0) / bins.length
  );

  // Active bin forecast object
  const activeBinData = bins.find((b) => b.id === selectedBinForForecast) || bins[0];
  const forecastDetail: BinForecastDetail = useMemo(() => {
    return generate24HourBinForecast(activeBinData);
  }, [activeBinData]);

  return (
    <div className="space-y-6">
      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Overflow-Risk Bins (&lt;10h)</span>
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-amber-300">
            {overflowRiskCount} <span className="text-xs text-slate-400 font-sans">Bins</span>
          </div>
          <p className="text-[11px] text-amber-400 mt-1">Canteen dining & food prep</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Average Fill Level</span>
            <Trash2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white">
            {avgFill}%
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Across 42 monitored IoT bins</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>24h Overflow Prediction</span>
            <Sparkles className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-rose-400">
            {forecastDetail.breachClockTime}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            {forecastDetail.binId} breach forecast
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Biogas Digester Feed</span>
            <Flame className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-400">
            320 <span className="text-xs text-slate-400 font-sans">kg/day</span>
          </div>
          <p className="text-[11px] text-emerald-400/90 mt-1">Organic scraps diverted from landfill</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-2">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('bins')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'bins'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            Live Smart Bins ({filteredBins.length})
          </button>
          <button
            onClick={() => setActiveTab('forecast')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'forecast'
                ? 'bg-cyan-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>24-Hour Overflow Trajectory Curve</span>
          </button>
          <button
            onClick={() => setActiveTab('assumptions')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'assumptions'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Forecast Assumptions (Simple Language)</span>
          </button>
        </div>

        {activeTab === 'forecast' && (
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400">Select Bin:</span>
            <select
              value={selectedBinForForecast}
              onChange={(e) => setSelectedBinForForecast(e.target.value)}
              className="bg-slate-900 border border-slate-800 text-white text-xs rounded-lg px-2.5 py-1 font-mono focus:outline-hidden focus:border-cyan-500"
            >
              {bins.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.id} ({b.location} - {b.fillPercentage}%)
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Tab 1: Live Smart Bins Grid */}
      {activeTab === 'bins' && (
        <div className="space-y-6">
          {/* Critical Canteen Warning Card */}
          <div className="bg-amber-950/30 border border-amber-500/50 rounded-xl p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-base font-bold text-white">
                      Canteen Bin Predicted to Overflow in ~8 Hours
                    </h4>
                    <span className="text-[10px] uppercase font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded">
                      Predictive Overflow Alert
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-1 max-w-3xl leading-relaxed">
                    Ultrasonic depth sensors at Central Dining Hall Station 1 recorded accumulation rates of{' '}
                    <strong>+14%/hour post-lunch</strong>. Current fill is at <strong>86%</strong>, triggering an
                    overflow breach forecast at ~07:30 PM before evening dinner service.
                  </p>
                  <div className="mt-3 p-2.5 rounded bg-slate-900/90 border border-slate-800 text-xs text-slate-300 space-y-1">
                    <div>
                      <strong className="text-emerald-400">Explainable Action:</strong> Dispatch waste collection cart #2 to empty Canteen Wet Bins before 03:30 PM. Directly divert ~160 kg organic scraps to the campus anaerobic biogas digester.
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => handleEmptyBin('BIN-CAN-01')}
                  disabled={clearedBins.includes('BIN-CAN-01')}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
                >
                  {clearedBins.includes('BIN-CAN-01') ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                      <span>Cart Dispatched</span>
                    </>
                  ) : (
                    <>
                      <Truck className="w-3.5 h-3.5" />
                      <span>Dispatch Waste Cart #2</span>
                    </>
                  )}
                </button>
                <button
                  onClick={() => {
                    setSelectedBinForForecast('BIN-CAN-01');
                    setActiveTab('forecast');
                  }}
                  className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium border border-slate-700 cursor-pointer"
                >
                  Inspect 24h Curve
                </button>
              </div>
            </div>
          </div>

          {/* Waste Bin Telemetry Grid */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="text-sm lg:text-base font-bold text-white flex items-center gap-2">
                  <Trash2 className="w-4 h-4 text-emerald-400" />
                  <span>Smart Waste Bin Sensors & 24-Hour Overflow Risk</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Live ultrasonic telemetry, fill trajectory, battery levels, and collection routing
                </p>
              </div>

              {/* Category Filter Pills */}
              <div className="flex flex-wrap items-center gap-1.5 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
                {['All', 'Organic / Wet', 'Dry Recyclable', 'Hazardous / E-Waste', 'Paper & Cardboard'].map(
                  (cat) => (
                    <button
                      key={cat}
                      onClick={() => setActiveCategoryFilter(cat)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                        activeCategoryFilter === cat
                          ? 'bg-slate-800 text-emerald-300 shadow-sm'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {cat}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Bins Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {filteredBins.map((bin) => {
                const isRisk = bin.status === 'Overflow Risk';
                const isApproaching = bin.status === 'Approaching Full';

                const statusBadge = isRisk
                  ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                  : isApproaching
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';

                return (
                  <div
                    key={bin.id}
                    className={`p-4 rounded-xl border flex flex-col justify-between transition-all ${
                      isRisk
                        ? 'bg-rose-950/20 border-rose-500/50 shadow-md shadow-rose-950/20'
                        : isApproaching
                        ? 'bg-slate-900/90 border-amber-500/40'
                        : 'bg-slate-950/40 border-slate-800/80 hover:bg-slate-800/40'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs mb-2">
                        <span className="font-mono text-slate-400 font-semibold">{bin.id}</span>
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${statusBadge}`}>
                          {bin.status}
                        </span>
                      </div>

                      <div className="text-sm font-bold text-white mb-0.5">{bin.location}</div>
                      <div className="text-xs text-slate-400 mb-3">{bin.specificSpot}</div>

                      {/* Fill progress meter */}
                      <div className="space-y-1 mb-3">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-400 text-[11px]">{bin.category}</span>
                          <span className="font-mono font-bold text-white">{bin.fillPercentage}%</span>
                        </div>
                        <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                          <div
                            style={{ width: `${bin.fillPercentage}%` }}
                            className={`h-full rounded-full transition-all duration-500 ${
                              isRisk
                                ? 'bg-rose-500'
                                : isApproaching
                                ? 'bg-amber-500'
                                : 'bg-emerald-500'
                            }`}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-400 bg-slate-900/80 p-2 rounded-lg border border-slate-800/80 mb-3">
                        <div>
                          <div className="text-slate-500 text-[10px]">Time to Full:</div>
                          <div className={`font-mono font-semibold ${isRisk ? 'text-rose-400' : 'text-slate-200'}`}>
                            ~{bin.hoursUntilOverflow} hours
                          </div>
                        </div>
                        <div>
                          <div className="text-slate-500 text-[10px]">IoT Battery:</div>
                          <div className="font-mono text-slate-200 flex items-center gap-1">
                            <BatteryCharging className="w-3 h-3 text-emerald-400" />
                            {bin.batteryPercent}%
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between text-xs">
                      <button
                        onClick={() => {
                          setSelectedBinForForecast(bin.id);
                          setActiveTab('forecast');
                        }}
                        className="text-[11px] text-cyan-400 hover:text-cyan-300 font-medium cursor-pointer"
                      >
                        24h Forecast
                      </button>
                      <button
                        onClick={() => handleEmptyBin(bin.id)}
                        className="text-[11px] text-emerald-400 hover:text-emerald-300 font-medium cursor-pointer"
                      >
                        Clear Bin
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: 24-Hour Overflow Trajectory Curve */}
      {activeTab === 'forecast' && (
        <div className="space-y-6">
          {/* Selected Bin Summary Banner */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-xs bg-slate-800 text-cyan-300 px-2 py-0.5 rounded border border-slate-700">
                    {forecastDetail.binId}
                  </span>
                  <span className="text-sm font-bold text-white">
                    {forecastDetail.binLocation} — {forecastDetail.specificSpot}
                  </span>
                  <span className="text-xs text-slate-400">({forecastDetail.category})</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">
                  Projected 24-hour hour-by-hour fill trajectory based on historical disposal velocity, dining rush hours, and footfall density models.
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div className="text-right">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold">Predicted Overflow Breach</div>
                  <div className="text-xl font-bold font-mono text-rose-400">
                    {forecastDetail.breachClockTime}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    (~{forecastDetail.predictedOverflowHours} hours remaining)
                  </div>
                </div>

                <button
                  onClick={() => handleEmptyBin(forecastDetail.binId)}
                  className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors"
                >
                  <Truck className="w-3.5 h-3.5" />
                  <span>Dispatch Cart</span>
                </button>
              </div>
            </div>
          </div>

          {/* 24-Hour Fill Percentage Chart */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="text-sm lg:text-base font-bold text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-cyan-400" />
                  <span>24-Hour Forward Fill Level Projection (%)</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Visualizes fill accumulation rate vs 100% capacity breach threshold over the next 24 hours
                </p>
              </div>

              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1 text-slate-400">
                  <span className="w-3 h-3 rounded bg-cyan-400"></span> Normal Fill
                </span>
                <span className="flex items-center gap-1 text-slate-400">
                  <span className="w-3 h-3 rounded bg-amber-400"></span> Approaching (&gt;80%)
                </span>
                <span className="flex items-center gap-1 text-slate-400">
                  <span className="w-3 h-3 rounded bg-rose-500"></span> Breach (100%)
                </span>
              </div>
            </div>

            {/* 100% Danger line visual + 25-point bar chart */}
            <div className="relative pt-6 pb-2 border-b border-slate-800">
              {/* 100% capacity dashed guideline */}
              <div className="absolute top-10 left-0 right-0 border-t-2 border-dashed border-rose-500/60 flex items-center justify-end pr-2 pointer-events-none z-10">
                <span className="text-[10px] font-mono text-rose-400 bg-slate-900 px-1.5 py-0.5 rounded border border-rose-500/40">
                  100% Overflow Breach Threshold
                </span>
              </div>

              <div className="grid grid-cols-12 sm:grid-cols-25 gap-1 items-end h-48">
                {forecastDetail.hourlyPoints.map((point) => {
                  const heightPercent = Math.min(100, point.fillPercent);
                  const isBreached = point.fillPercent >= 100;
                  const isApproaching = point.fillPercent >= 80;

                  return (
                    <div
                      key={point.hoursAhead}
                      className="flex flex-col items-center gap-1 h-full justify-end group"
                    >
                      <span className="text-[9px] font-mono text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
                        {point.fillPercent}%
                      </span>
                      <div
                        style={{ height: `${heightPercent}%` }}
                        className={`w-full max-w-[20px] rounded-t transition-all ${
                          isBreached
                            ? 'bg-rose-500'
                            : isApproaching
                            ? 'bg-amber-400'
                            : 'bg-cyan-500 hover:bg-cyan-400'
                        }`}
                        title={`+${point.hoursAhead}h (${point.clockTime}): ${point.fillPercent}% fill (${point.activityState})`}
                      />
                      <span className="text-[8px] sm:text-[9px] font-mono text-slate-500">
                        {point.hoursAhead === 0 ? 'Now' : `+${point.hoursAhead}h`}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Timeline summary points */}
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800">
                <span className="text-slate-400 block text-[11px]">Current Fill Level:</span>
                <span className="text-base font-bold font-mono text-white">
                  {forecastDetail.currentFill}% Full
                </span>
              </div>
              <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800">
                <span className="text-slate-400 block text-[11px]">Peak Hourly Rate:</span>
                <span className="text-base font-bold font-mono text-amber-300">
                  +14% / hour (Lunch Meal Surge)
                </span>
              </div>
              <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800">
                <span className="text-slate-400 block text-[11px]">Predicted Breach Time:</span>
                <span className="text-base font-bold font-mono text-rose-400">
                  {forecastDetail.breachClockTime} (in ~{forecastDetail.predictedOverflowHours}h)
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Forecast Assumptions in Simple Language */}
      {activeTab === 'assumptions' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-2">
            <HelpCircle className="w-4 h-4 text-emerald-400" />
            <h3 className="text-base font-bold text-white">
              Assumptions Behind 24-Hour Bin Overflow Forecasts (In Simple Language)
            </h3>
          </div>
          <p className="text-xs text-slate-400 mb-5 leading-relaxed">
            These simple, transparent operational rules govern how our predictive model estimates when bins will reach 100% capacity:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {WASTE_FORECAST_ASSUMPTIONS.map((asm) => (
              <div
                key={asm.id}
                className="bg-slate-950/60 border border-slate-800/90 rounded-xl p-4 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-[11px] text-emerald-400 font-semibold mb-1">
                    <span>{asm.category}</span>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  </div>
                  <h4 className="text-sm font-bold text-white mb-2">{asm.title}</h4>
                  <p className="text-xs text-slate-300 leading-relaxed mb-3">
                    {asm.explanation}
                  </p>
                </div>
                <div className="pt-2 border-t border-slate-800/80 text-[11px] text-slate-400 bg-slate-900/50 p-2 rounded">
                  <strong className="text-slate-300">Operational Consequence:</strong> {asm.impactDetail}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
