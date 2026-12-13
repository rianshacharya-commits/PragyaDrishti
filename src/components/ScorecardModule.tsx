import React from 'react';
import {
  Award,
  TrendingUp,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Zap,
  Droplets,
  Trash2,
  Wind,
  Sun,
  FileCheck,
  Leaf,
  ChevronRight,
} from 'lucide-react';
import { SUSTAINABILITY_PILLARS } from '../data/mockData';
import { NavModule } from './Sidebar';

interface ScorecardModuleProps {
  onNavigateToSimulator: () => void;
  onNavigateToModule: (mod: NavModule) => void;
}

export const ScorecardModule: React.FC<ScorecardModuleProps> = ({
  onNavigateToSimulator,
  onNavigateToModule,
}) => {
  // Aggregate score calculation
  const aggregateScore = Math.round(
    SUSTAINABILITY_PILLARS.reduce(
      (acc, p) => acc + (p.score * p.weight) / 100,
      0
    )
  );

  const getPillarIcon = (name: string) => {
    if (name.includes('Energy')) return Zap;
    if (name.includes('Water')) return Droplets;
    if (name.includes('Waste')) return Trash2;
    if (name.includes('Air')) return Wind;
    return Sun;
  };

  return (
    <div className="space-y-6">
      {/* Top Banner with Big Score */}
      <div className="bg-gradient-to-r from-slate-900 via-emerald-950/40 to-slate-900 border border-emerald-500/30 rounded-2xl p-6 relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-6 relative z-10">
          <div className="space-y-2 max-w-xl">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                NAAC & NIRF Green Campus Criterion VII
              </span>
              <span className="text-xs text-slate-400">AY 2026-27 Benchmarks</span>
            </div>
            <h2 className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
              Campus Sustainability Scorecard
            </h2>
            <p className="text-xs lg:text-sm text-slate-300 leading-relaxed">
              Real-time multi-dimensional scoring synthesized from 48 campus IoT sub-meters, flow sensors, ambient air quality monitors, and ultrasonic waste telemetry.
            </p>
          </div>

          <div className="flex items-center gap-5 bg-slate-900/90 border border-emerald-500/40 rounded-2xl p-5 shadow-xl">
            <div className="text-center">
              <div className="text-4xl lg:text-5xl font-black font-mono text-emerald-400">
                {aggregateScore}
              </div>
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mt-1">
                Out of 100
              </div>
            </div>
            <div className="h-12 w-px bg-slate-800"></div>
            <div className="space-y-1 text-xs">
              <div className="flex items-center gap-1.5 font-bold text-emerald-300 text-sm">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Grade B+ (Good)</span>
              </div>
              <div className="text-slate-400 text-[11px]">Target: 85 (Grade A)</div>
              <button
                onClick={onNavigateToSimulator}
                className="text-emerald-400 hover:text-emerald-300 font-semibold underline text-[11px] flex items-center gap-0.5 pt-1 cursor-pointer"
              >
                <span>Simulate 85+ Target</span>
                <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 5 Pillars Breakdown Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {SUSTAINABILITY_PILLARS.map((pillar) => {
          const Icon = getPillarIcon(pillar.name);
          const isAhead = pillar.status === 'Ahead';
          const isNeedsAttention = pillar.status === 'Needs Attention';

          return (
            <div
              key={pillar.name}
              className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-emerald-400">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-white text-sm lg:text-base leading-tight">
                        {pillar.name}
                      </h3>
                      <div className="text-xs text-slate-400">
                        Weight: <strong className="text-slate-300">{pillar.weight}%</strong> of total index
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-2xl font-bold font-mono text-emerald-400">
                      {pillar.score}
                    </span>
                    <span className="text-xs text-slate-400">/100</span>
                    <div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                          isAhead
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                            : isNeedsAttention
                            ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                            : 'bg-teal-500/20 text-teal-300 border-teal-500/30'
                        }`}
                      >
                        {pillar.status}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="space-y-1 mb-4">
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>{pillar.metric}</span>
                    <span className="font-mono">Target: {pillar.target}/100</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${pillar.score}%` }}
                      className={`h-full rounded-full transition-all duration-500 ${
                        isNeedsAttention
                          ? 'bg-amber-500'
                          : isAhead
                          ? 'bg-emerald-400'
                          : 'bg-emerald-500'
                      }`}
                    />
                  </div>
                </div>

                {/* Highlights */}
                <div className="space-y-1.5 pt-2 border-t border-slate-800/80 text-xs">
                  {pillar.highlights.map((h, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-slate-300 text-[11px]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between text-xs">
                <span className="text-[11px] text-slate-500 font-mono">
                  Weighted Score: {((pillar.score * pillar.weight) / 100).toFixed(1)} pts
                </span>
                <button
                  onClick={() => {
                    if (pillar.name.includes('Energy')) onNavigateToModule('energy');
                    else if (pillar.name.includes('Water')) onNavigateToModule('water');
                    else if (pillar.name.includes('Waste')) onNavigateToModule('waste');
                    else if (pillar.name.includes('Air')) onNavigateToModule('air');
                    else onNavigateToModule('energy');
                  }}
                  className="text-emerald-400 hover:text-emerald-300 font-medium cursor-pointer"
                >
                  Inspect Telemetry &rarr;
                </button>
              </div>
            </div>
          );
        })}

        {/* NAAC Criterion VII Summary Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-400">
                <FileCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-white text-base">
                  NAAC Criterion 7.1 Compliance Checklist
                </h3>
                <p className="text-xs text-slate-400">Institutional Values & Green Audit Verification</p>
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800 flex items-center justify-between">
                <span className="text-slate-300">7.1.2: Alternate Sources of Energy & Energy Conservation</span>
                <span className="text-emerald-400 font-bold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800">
                  Compliant (340 kWp Solar + LED)
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800 flex items-center justify-between">
                <span className="text-slate-300">7.1.3: Management of Degradable & Non-degradable Waste</span>
                <span className="text-amber-400 font-bold bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800">
                  Partial (Biogas Active / Need Canteen Fix)
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800 flex items-center justify-between">
                <span className="text-slate-300">7.1.4: Water Conservation Facilities & RWH Structures</span>
                <span className="text-emerald-400 font-bold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800">
                  Compliant (STP + Recharge Wells)
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800 flex items-center justify-between">
                <span className="text-slate-300">7.1.5: Green Campus Initiatives (Clean & Green Campus)</span>
                <span className="text-emerald-400 font-bold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800">
                  Compliant (38% Canopy Cover)
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
            <span className="text-slate-400">Green Audit Report Cycle: 2026</span>
            <button
              onClick={onNavigateToSimulator}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-lg text-xs cursor-pointer transition-colors"
            >
              Test Interventions in Simulator
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
