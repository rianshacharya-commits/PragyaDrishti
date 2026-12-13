import React, { useState } from 'react';
import {
  Sliders,
  Sparkles,
  Zap,
  Droplets,
  Trash2,
  Leaf,
  Award,
  RotateCcw,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';

interface SimulationState {
  solarKWp: number; // 0 - 300 kWp additional
  smartBmsHVAC: boolean; // Nighttime HVAC auto-setback in Academic Blocks
  hostelPlumbingFix: boolean; // Repair Hostel B leak + aerators
  biogasExpansionKg: number; // 0 - 400 kg/day extra
  electricShuttles: boolean; // Replace diesel transit at Main Gate
  smartLightingLED: boolean; // Motion-activated LED retrofits
}

const DEFAULT_SIMULATION: SimulationState = {
  solarKWp: 0,
  smartBmsHVAC: false,
  hostelPlumbingFix: false,
  biogasExpansionKg: 0,
  electricShuttles: false,
  smartLightingLED: false,
};

export const ScenarioSimulator: React.FC = () => {
  const [sim, setSim] = useState<SimulationState>(DEFAULT_SIMULATION);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Baseline metrics
  const baselineScore = 78;

  // Calculators
  // Energy saved (kWh/day)
  const energySavedKWh =
    sim.solarKWp * 4.2 + // 4.2 kWh/kWp in Indian tropical sun
    (sim.smartBmsHVAC ? 320 : 0) + // Academic Block A nighttime setback
    (sim.smartLightingLED ? 140 : 0);

  // Water saved (kL/day)
  const waterSavedKL =
    (sim.hostelPlumbingFix ? 21.5 : 0) + // Hostel B leak eliminated + aerators
    (sim.biogasExpansionKg > 0 ? sim.biogasExpansionKg * 0.005 : 0);

  // Waste diverted (kg/day)
  const wasteDivertedKg =
    sim.biogasExpansionKg + (sim.hostelPlumbingFix ? 20 : 0);

  // Annual Carbon avoided (MT CO2e/year)
  // 0.82 kg CO2 per kWh (Indian grid factor) * 365
  const carbonAvoidedTons = Number(
    (
      (energySavedKWh * 0.82 * 365) / 1000 +
      (sim.electricShuttles ? 48 : 0) +
      (wasteDivertedKg * 0.45 * 365) / 1000
    ).toFixed(1)
  );

  // Financial Savings (₹ Lakhs per year)
  // Commercial tariff ~₹9/kWh, Water ~₹50/kL, Biogas LPG savings ~₹120/day
  const annualSavingsINR = Number(
    (
      (energySavedKWh * 9 * 365 +
        waterSavedKL * 50 * 365 +
        (sim.biogasExpansionKg * 15 * 365) +
        (sim.electricShuttles ? 380000 : 0)) /
      100000
    ).toFixed(2)
  );

  // New Projected Sustainability Score
  let scoreGain = 0;
  if (sim.solarKWp > 0) scoreGain += Math.min(6, (sim.solarKWp / 300) * 6);
  if (sim.smartBmsHVAC) scoreGain += 3.5;
  if (sim.hostelPlumbingFix) scoreGain += 4.2;
  if (sim.biogasExpansionKg > 0) scoreGain += Math.min(3.5, (sim.biogasExpansionKg / 400) * 3.5);
  if (sim.electricShuttles) scoreGain += 2.8;
  if (sim.smartLightingLED) scoreGain += 1.5;

  const projectedScore = Math.min(100, Math.round(baselineScore + scoreGain));

  const applyPreset = (type: 'quick-fix' | 'net-zero' | 'renewable') => {
    if (type === 'quick-fix') {
      setSim({
        ...DEFAULT_SIMULATION,
        smartBmsHVAC: true,
        hostelPlumbingFix: true,
        biogasExpansionKg: 150,
      });
    } else if (type === 'net-zero') {
      setSim({
        solarKWp: 250,
        smartBmsHVAC: true,
        hostelPlumbingFix: true,
        biogasExpansionKg: 350,
        electricShuttles: true,
        smartLightingLED: true,
      });
    } else if (type === 'renewable') {
      setSim({
        ...DEFAULT_SIMULATION,
        solarKWp: 200,
        smartBmsHVAC: true,
      });
    }
  };

  const handleSavePlan = () => {
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                <Sliders className="w-5 h-5" />
              </span>
              <h2 className="text-base lg:text-lg font-bold text-white">
                Interactive Campus Scenario Simulator
              </h2>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Simulate operational interventions to evaluate resource conservation, carbon abatement, and NAAC score progression.
            </p>
          </div>

          {/* Quick Presets */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-400 font-medium">Presets:</span>
            <button
              onClick={() => applyPreset('quick-fix')}
              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-amber-300 rounded-md text-xs font-medium border border-slate-700 cursor-pointer"
            >
              Resolve Active Alerts
            </button>
            <button
              onClick={() => applyPreset('net-zero')}
              className="px-2.5 py-1 bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-300 rounded-md text-xs font-semibold border border-emerald-700/60 cursor-pointer"
            >
              Net-Zero 2030 Plan
            </button>
            <button
              onClick={() => setSim(DEFAULT_SIMULATION)}
              className="p-1.5 text-slate-400 hover:text-white rounded-md hover:bg-slate-800 cursor-pointer"
              title="Reset Levers"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid: Levers on Left, Real-time Impact on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Interventions & Levers (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <h3 className="text-sm font-bold text-white mb-3 flex items-center justify-between">
              <span>Operational Levers & Engineering Interventions</span>
              <span className="text-[11px] font-normal text-slate-400">Toggle or tune each lever</span>
            </h3>

            <div className="space-y-4">
              {/* 1. Solar Rooftop Expansion */}
              <div className="p-3.5 rounded-lg bg-slate-950/60 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-amber-400" />
                    <div>
                      <div className="font-semibold text-white">Rooftop Solar PV Expansion</div>
                      <div className="text-[11px] text-slate-400">Install on Academic Block A & Hostel roofs</div>
                    </div>
                  </div>
                  <span className="font-mono font-bold text-emerald-400 text-sm">
                    +{sim.solarKWp} kWp
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={300}
                  step={25}
                  value={sim.solarKWp}
                  onChange={(e) => setSim({ ...sim, solarKWp: Number(e.target.value) })}
                  className="w-full accent-emerald-500 cursor-pointer h-2 bg-slate-800 rounded-lg"
                />
                <div className="flex justify-between text-[10px] font-mono text-slate-500">
                  <span>0 kWp</span>
                  <span>150 kWp (Block A)</span>
                  <span>300 kWp (Full Phase 2)</span>
                </div>
              </div>

              {/* 2. Automated BMS Nighttime Setback */}
              <div className="p-3.5 rounded-lg bg-slate-950/60 border border-slate-800 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0">
                    <Zap className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-semibold text-white">Academic Block A Automated BMS Setback</div>
                    <div className="text-[11px] text-slate-400">
                      Auto-sleep 65 lab workstations & 21°C chillers at 21:00 nightly
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setSim({ ...sim, smartBmsHVAC: !sim.smartBmsHVAC })}
                  className={`px-3 py-1.5 rounded-lg font-semibold text-xs transition-colors cursor-pointer ${
                    sim.smartBmsHVAC
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {sim.smartBmsHVAC ? 'Enabled (+3.5 pts)' : 'Disabled'}
                </button>
              </div>

              {/* 3. Plumbing Repair & Low-flow Aerators */}
              <div className="p-3.5 rounded-lg bg-slate-950/60 border border-slate-800 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-cyan-500/10 text-cyan-400 flex items-center justify-center shrink-0">
                    <Droplets className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-semibold text-white">Hostel B Leak Isolation & Low-Flow Retrofit</div>
                    <div className="text-[11px] text-slate-400">
                      Fix 42 LPM cistern leak + install 4.5 LPM aerators across 180 showers
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setSim({ ...sim, hostelPlumbingFix: !sim.hostelPlumbingFix })}
                  className={`px-3 py-1.5 rounded-lg font-semibold text-xs transition-colors cursor-pointer ${
                    sim.hostelPlumbingFix
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {sim.hostelPlumbingFix ? 'Enabled (+4.2 pts)' : 'Disabled'}
                </button>
              </div>

              {/* 4. Canteen Food Waste Biogas Digester Expansion */}
              <div className="p-3.5 rounded-lg bg-slate-950/60 border border-slate-800 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Trash2 className="w-4 h-4 text-emerald-400" />
                    <div>
                      <div className="font-semibold text-white">Canteen Biogas Anaerobic Digester Feed</div>
                      <div className="text-[11px] text-slate-400">Route food prep scraps directly into digester intake</div>
                    </div>
                  </div>
                  <span className="font-mono font-bold text-emerald-400 text-sm">
                    +{sim.biogasExpansionKg} kg/day
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={400}
                  step={50}
                  value={sim.biogasExpansionKg}
                  onChange={(e) => setSim({ ...sim, biogasExpansionKg: Number(e.target.value) })}
                  className="w-full accent-emerald-500 cursor-pointer h-2 bg-slate-800 rounded-lg"
                />
                <div className="flex justify-between text-[10px] font-mono text-slate-500">
                  <span>0 kg</span>
                  <span>200 kg (Canteen Only)</span>
                  <span>400 kg (All Messes)</span>
                </div>
              </div>

              {/* 5. Electric Campus Shuttles */}
              <div className="p-3.5 rounded-lg bg-slate-950/60 border border-slate-800 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-teal-500/10 text-teal-400 flex items-center justify-center shrink-0">
                    <Leaf className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-semibold text-white">Main Gate Electric Shuttle & Anti-Idling Zone</div>
                    <div className="text-[11px] text-slate-400">
                      Replace diesel logistics vans with EV buggies & enforce 2-min limit
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setSim({ ...sim, electricShuttles: !sim.electricShuttles })}
                  className={`px-3 py-1.5 rounded-lg font-semibold text-xs transition-colors cursor-pointer ${
                    sim.electricShuttles
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {sim.electricShuttles ? 'Enabled (+2.8 pts)' : 'Disabled'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Projected Real-time Outcomes (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border border-emerald-500/30 rounded-xl p-5 shadow-lg">
            <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span>Projected Operational Impact</span>
            </h3>

            {/* Score Comparison Badge */}
            <div className="bg-slate-950 border border-emerald-500/40 rounded-xl p-4 flex items-center justify-between mb-4">
              <div>
                <div className="text-[11px] text-slate-400">Current Score</div>
                <div className="text-2xl font-bold font-mono text-slate-400">
                  {baselineScore} <span className="text-xs font-sans">/100</span>
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-emerald-400 animate-pulse" />
              <div className="text-right">
                <div className="text-[11px] text-emerald-400 font-semibold">Simulated Score</div>
                <div className="text-3xl font-extrabold font-mono text-emerald-300">
                  {projectedScore} <span className="text-xs font-sans">/100</span>
                </div>
                <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
                  +{projectedScore - baselineScore} Pts Gain ({projectedScore >= 85 ? 'Grade A' : 'Grade B+'})
                </span>
              </div>
            </div>

            {/* Metric impacts */}
            <div className="space-y-2.5 text-xs">
              <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2 text-slate-300">
                  <Zap className="w-4 h-4 text-amber-400" />
                  <span>Energy Saved Daily:</span>
                </div>
                <span className="font-mono font-bold text-white">
                  {energySavedKWh.toLocaleString()} kWh/day
                </span>
              </div>

              <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2 text-slate-300">
                  <Droplets className="w-4 h-4 text-cyan-400" />
                  <span>Water Conserved Daily:</span>
                </div>
                <span className="font-mono font-bold text-white">
                  {waterSavedKL.toFixed(1)} kL/day
                </span>
              </div>

              <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2 text-slate-300">
                  <Leaf className="w-4 h-4 text-emerald-400" />
                  <span>Annual Carbon Offset:</span>
                </div>
                <span className="font-mono font-bold text-emerald-400">
                  {carbonAvoidedTons} Tons CO₂e/yr
                </span>
              </div>

              <div className="p-3 rounded-lg bg-emerald-950/30 border border-emerald-500/40 flex items-center justify-between">
                <div className="flex items-center gap-2 text-emerald-300">
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                  <span>Annual Clean Energy Avoidance:</span>
                </div>
                <span className="font-mono font-bold text-emerald-300 text-sm">
                  {((energySavedKWh * 365) / 1000).toFixed(1)} MWh/yr
                </span>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-800 flex flex-col gap-2">
              <button
                onClick={handleSavePlan}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                {savedSuccess ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-white" />
                    <span>Scenario Exported to Estate Board!</span>
                  </>
                ) : (
                  <>
                    <TrendingUp className="w-4 h-4" />
                    <span>Export Plan to Campus Estate Committee</span>
                  </>
                )}
              </button>
              <p className="text-[10px] text-center text-slate-400 italic">
                Synthetic simulation model calibrated to Indian tropical climate conditions
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
