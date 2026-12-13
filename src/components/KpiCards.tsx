import React from 'react';
import {
  Zap,
  Droplets,
  Trash2,
  Wind,
  AlertTriangle,
  Award,
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle2,
  Info,
} from 'lucide-react';
import { NavModule } from './Sidebar';

interface KpiCardsProps {
  totalEnergyKWh: number;
  totalSolarKWh: number;
  totalWaterKL: number;
  waterBaselineKL: number;
  overflowBinsCount: number;
  totalBinsCount: number;
  avgPM25: number;
  activeAlertsCount: number;
  sustainabilityScore: number;
  onNavigate: (module: NavModule) => void;
}

export const KpiCards: React.FC<KpiCardsProps> = ({
  totalEnergyKWh,
  totalSolarKWh,
  totalWaterKL,
  waterBaselineKL,
  overflowBinsCount,
  totalBinsCount,
  avgPM25,
  activeAlertsCount,
  sustainabilityScore,
  onNavigate,
}) => {
  const solarShare = ((totalSolarKWh / totalEnergyKWh) * 100).toFixed(1);
  const waterDiffPercent = (((totalWaterKL - waterBaselineKL) / waterBaselineKL) * 100).toFixed(1);

  // PM2.5 CPCB classification
  const getPMLabel = (val: number) => {
    if (val <= 30) return { label: 'Good', color: 'text-emerald-400', bg: 'bg-emerald-500/10' };
    if (val <= 60) return { label: 'Satisfactory', color: 'text-teal-400', bg: 'bg-teal-500/10' };
    if (val <= 90) return { label: 'Moderate', color: 'text-amber-400', bg: 'bg-amber-500/10' };
    if (val <= 120) return { label: 'Poor', color: 'text-orange-400', bg: 'bg-orange-500/10' };
    return { label: 'Very Poor', color: 'text-rose-400', bg: 'bg-rose-500/10' };
  };

  const pmMeta = getPMLabel(avgPM25);

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 lg:gap-4 mb-6">
      {/* 1. Total Energy Used Today */}
      <div
        onClick={() => onNavigate('energy')}
        className="bg-slate-900/90 border border-slate-800 hover:border-emerald-500/50 rounded-xl p-4 transition-all duration-200 hover:shadow-lg hover:shadow-emerald-950/20 cursor-pointer group flex flex-col justify-between"
      >
        <div>
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Total Energy Today
            </span>
            <div className="w-7 h-7 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <Zap className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono tracking-tight text-white">
              {totalEnergyKWh.toLocaleString()}
            </span>
            <span className="text-xs text-slate-400 font-medium">kWh</span>
          </div>
        </div>

        <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
          <span className="text-emerald-400 font-medium flex items-center gap-0.5">
            <ArrowDownRight className="w-3 h-3 text-emerald-400" />
            {solarShare}% Solar
          </span>
          <span className="text-slate-400 text-[10px]">
            {totalSolarKWh.toLocaleString()} kWh Gen
          </span>
        </div>
      </div>

      {/* 2. Water Use Today */}
      <div
        onClick={() => onNavigate('water')}
        className="bg-slate-900/90 border border-slate-800 hover:border-cyan-500/50 rounded-xl p-4 transition-all duration-200 hover:shadow-lg hover:shadow-cyan-950/20 cursor-pointer group flex flex-col justify-between"
      >
        <div>
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Water Use Today
            </span>
            <div className="w-7 h-7 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
              <Droplets className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono tracking-tight text-white">
              {totalWaterKL.toFixed(1)}
            </span>
            <span className="text-xs text-slate-400 font-medium">kL (k-Litres)</span>
          </div>
        </div>

        <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
          <span className="text-rose-400 font-medium flex items-center gap-0.5">
            <ArrowUpRight className="w-3 h-3 text-rose-400" />+{waterDiffPercent}% Surge
          </span>
          <span className="text-rose-300 text-[10px] bg-rose-950/60 px-1.5 py-0.2 rounded border border-rose-800/40">
            Hostel B Leak
          </span>
        </div>
      </div>

      {/* 3. Overflow-Risk Bins */}
      <div
        onClick={() => onNavigate('waste')}
        className="bg-slate-900/90 border border-slate-800 hover:border-amber-500/50 rounded-xl p-4 transition-all duration-200 hover:shadow-lg hover:shadow-amber-950/20 cursor-pointer group flex flex-col justify-between"
      >
        <div>
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Overflow-Risk Bins
            </span>
            <div className="w-7 h-7 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <Trash2 className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono tracking-tight text-amber-300">
              {overflowBinsCount}
            </span>
            <span className="text-xs text-slate-400 font-medium">/ {totalBinsCount} Monitored</span>
          </div>
        </div>

        <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
          <span className="text-amber-400 font-medium">Canteen Bin: &lt;8h</span>
          <span className="text-slate-400 text-[10px]">Ultrasonic IoT</span>
        </div>
      </div>

      {/* 4. Average PM2.5 */}
      <div
        onClick={() => onNavigate('air')}
        className="bg-slate-900/90 border border-slate-800 hover:border-teal-500/50 rounded-xl p-4 transition-all duration-200 hover:shadow-lg hover:shadow-teal-950/20 cursor-pointer group flex flex-col justify-between"
      >
        <div>
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Average PM2.5
            </span>
            <div className="w-7 h-7 rounded-lg bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400">
              <Wind className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono tracking-tight text-white">
              {avgPM25}
            </span>
            <span className="text-xs text-slate-400 font-medium">µg/m³</span>
          </div>
        </div>

        <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
          <span className={`font-semibold ${pmMeta.color}`}>{pmMeta.label}</span>
          <span className="text-rose-300 text-[10px] bg-rose-950/50 px-1 py-0.2 rounded">
            Gate: 168 µg/m³
          </span>
        </div>
      </div>

      {/* 5. Active Operational Alerts */}
      <div
        onClick={() => onNavigate('overview')}
        className="bg-slate-900/90 border border-slate-800 hover:border-rose-500/50 rounded-xl p-4 transition-all duration-200 hover:shadow-lg hover:shadow-rose-950/20 cursor-pointer group flex flex-col justify-between"
      >
        <div>
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Active Alerts
            </span>
            <div className="w-7 h-7 rounded-lg bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
              <AlertTriangle className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono tracking-tight text-rose-400">
              {activeAlertsCount}
            </span>
            <span className="text-xs text-slate-400 font-medium">Requiring Action</span>
          </div>
        </div>

        <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
          <span className="text-rose-300 font-medium">2 Critical / 2 Warn</span>
          <span className="text-slate-400 text-[10px]">Explainable AI</span>
        </div>
      </div>

      {/* 6. Sustainability Score out of 100 */}
      <div
        onClick={() => onNavigate('scorecard')}
        className="bg-slate-900/90 border border-emerald-500/40 hover:border-emerald-400 rounded-xl p-4 transition-all duration-200 hover:shadow-lg hover:shadow-emerald-900/30 cursor-pointer group flex flex-col justify-between relative overflow-hidden"
      >
        <div className="absolute -right-6 -bottom-6 w-20 h-20 rounded-full bg-emerald-500/5 pointer-events-none"></div>
        <div>
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
              Sustainability Score
            </span>
            <div className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <Award className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono tracking-tight text-emerald-400">
              {sustainabilityScore}
            </span>
            <span className="text-xs text-slate-400 font-medium">/ 100</span>
          </div>
        </div>

        <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
          <span className="text-emerald-300 font-medium">Grade B+ (Target: 85)</span>
          <span className="text-[10px] bg-emerald-950/70 text-emerald-400 px-1.5 py-0.2 rounded border border-emerald-800/50">
            NAAC VII
          </span>
        </div>
      </div>
    </section>
  );
};
