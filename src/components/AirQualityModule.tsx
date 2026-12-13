import React, { useState } from 'react';
import {
  Wind,
  AlertTriangle,
  MapPin,
  CheckCircle2,
  Droplets,
  HelpCircle,
  Clock,
  Gauge,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { CampusZone, ZoneMetric } from '../types';

interface AirQualityModuleProps {
  zoneMetrics: Record<CampusZone, ZoneMetric>;
  selectedZone: CampusZone | 'All';
  onSelectZone: (zone: CampusZone) => void;
  onOpenAlertDetail?: () => void;
}

export const AirQualityModule: React.FC<AirQualityModuleProps> = ({
  zoneMetrics,
  selectedZone,
  onSelectZone,
  onOpenAlertDetail,
}) => {
  const [mistCannonActive, setMistCannonActive] = useState(false);
  const [gatePM25, setGatePM25] = useState(168);

  const handleToggleMist = () => {
    if (!mistCannonActive) {
      setMistCannonActive(true);
      setGatePM25(92); // dropped to moderate
    } else {
      setMistCannonActive(false);
      setGatePM25(168);
    }
  };

  const zones: ZoneMetric[] = (Object.values(zoneMetrics) as ZoneMetric[]).map((z) =>
    z.zone === 'Main Gate' ? { ...z, pm25: gatePM25 } : z
  );

  const avgPM25 = Math.round(
    zones.reduce((acc, z) => acc + z.pm25, 0) / zones.length
  );

  const getCPCBRating = (pm: number) => {
    if (pm <= 30) return { label: 'Good', color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30' };
    if (pm <= 60) return { label: 'Satisfactory', color: 'text-teal-400', bg: 'bg-teal-500/10', border: 'border-teal-500/30' };
    if (pm <= 90) return { label: 'Moderate', color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/30' };
    if (pm <= 120) return { label: 'Poor', color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/30' };
    if (pm <= 250) return { label: 'Very Poor', color: 'text-rose-400', bg: 'bg-rose-500/10', border: 'border-rose-500/30' };
    return { label: 'Severe', color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/30' };
  };

  return (
    <div className="space-y-6">
      {/* Top summary row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Campus Average PM2.5</span>
            <Wind className="w-4 h-4 text-teal-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white">
            {avgPM25} <span className="text-xs text-slate-400 font-sans">µg/m³</span>
          </div>
          <p className="text-[11px] text-teal-400 mt-1">CPCB Category: Satisfactory-to-Moderate</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Cleanest Campus Zone</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-400">
            38 <span className="text-xs text-slate-400 font-sans">µg/m³</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Central Library Botanical Courtyard</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Peak Particulate Hotspot</span>
            <AlertTriangle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-rose-400">
            {gatePM25} <span className="text-xs text-slate-400 font-sans">µg/m³</span>
          </div>
          <p className="text-[11px] text-rose-300 mt-1">Main Gate Arrival Arterial</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
            <span>Canopy Green Cover</span>
            <Sparkles className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white">
            38.4%
          </div>
          <p className="text-[11px] text-emerald-400 mt-1">Native neem, peepal & banyan grove</p>
        </div>
      </div>

      {/* Main Gate Hotspot Alert Card */}
      <div className="bg-rose-950/30 border border-rose-500/50 rounded-xl p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-9 h-9 rounded-lg bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0 mt-0.5">
              <Wind className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-base font-bold text-white">
                  PM2.5 Hotspot Near Main Gate
                </h4>
                <span className="text-[10px] uppercase font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30 px-2 py-0.5 rounded">
                  {mistCannonActive ? 'Misting Active' : 'Critical Hotspot'}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1 max-w-3xl leading-relaxed">
                Localized ambient sensor recorded <strong>{gatePM25} µg/m³</strong> during 08:30 - 10:00 AM.
                Concentration triggered by 24 diesel college buses and auto-rickshaw idling at the drop-off rotary under calm morning winds.
              </p>
              <div className="mt-3 p-2.5 rounded bg-slate-900/90 border border-slate-800 text-xs text-slate-300 space-y-1">
                <div>
                  <strong className="text-emerald-400">Explainable Recommendation:</strong> Trigger the high-pressure mist cannon installed at the Main Gate rotary, re-route heavy delivery trucks to Service Gate C, and enforce the 2-minute vehicle idling cap.
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 shrink-0">
            <button
              onClick={handleToggleMist}
              className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer shadow-sm ${
                mistCannonActive
                  ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                  : 'bg-rose-600 text-white hover:bg-rose-500'
              }`}
            >
              <Droplets className="w-3.5 h-3.5" />
              <span>{mistCannonActive ? 'Misting Active (-45% PM2.5)' : 'Trigger Misting Cannon'}</span>
            </button>
            <button
              onClick={onOpenAlertDetail}
              className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium border border-slate-700 cursor-pointer"
            >
              Notify Gate Security
            </button>
          </div>
        </div>
      </div>

      {/* CPCB Scale Reference & Zone Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-sm lg:text-base font-bold text-white flex items-center gap-2">
              <Wind className="w-4 h-4 text-emerald-400" />
              <span>PM2.5 Telemetry Across 8 Campus Zones</span>
            </h3>
            <p className="text-xs text-slate-400">
              Benchmarked against Indian Central Pollution Control Board (CPCB) National Air Quality Index standards
            </p>
          </div>

          {/* CPCB Legend */}
          <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-slate-400 bg-slate-950 p-1.5 rounded-lg border border-slate-800">
            <span className="font-semibold text-slate-300 mr-1">CPCB Bands:</span>
            <span className="text-emerald-400 bg-emerald-950/60 px-1.5 py-0.5 rounded">Good (0-30)</span>
            <span className="text-teal-400 bg-teal-950/60 px-1.5 py-0.5 rounded">Satisfactory (31-60)</span>
            <span className="text-amber-400 bg-amber-950/60 px-1.5 py-0.5 rounded">Moderate (61-90)</span>
            <span className="text-orange-400 bg-orange-950/60 px-1.5 py-0.5 rounded">Poor (91-120)</span>
            <span className="text-rose-400 bg-rose-950/60 px-1.5 py-0.5 rounded">Very Poor (121-250)</span>
          </div>
        </div>

        {/* Zones Table / Card Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {zones.map((z) => {
            const rating = getCPCBRating(z.pm25);
            const isHotspot = z.zone === 'Main Gate';
            const isSelected = selectedZone === z.zone;

            return (
              <div
                key={z.zone}
                onClick={() => onSelectZone(z.zone)}
                className={`p-4 rounded-xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-slate-800 border-teal-400'
                    : isHotspot
                    ? 'bg-rose-950/20 border-rose-500/50'
                    : 'bg-slate-950/40 border-slate-800/80 hover:bg-slate-800/40'
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-bold text-white text-xs truncate">{z.zone}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${rating.bg} ${rating.color} ${rating.border}`}>
                    {rating.label}
                  </span>
                </div>

                <div className="flex items-baseline gap-1 mb-2">
                  <span className="text-3xl font-bold font-mono text-white">{z.pm25}</span>
                  <span className="text-xs text-slate-400">µg/m³ PM2.5</span>
                </div>

                {/* Meter gauge bar */}
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden mb-2">
                  <div
                    style={{ width: `${Math.min(100, (z.pm25 / 200) * 100)}%` }}
                    className={`h-full rounded-full transition-all duration-500 ${
                      z.pm25 > 120
                        ? 'bg-rose-500'
                        : z.pm25 > 90
                        ? 'bg-orange-500'
                        : z.pm25 > 60
                        ? 'bg-amber-500'
                        : z.pm25 > 30
                        ? 'bg-teal-500'
                        : 'bg-emerald-500'
                    }`}
                  />
                </div>

                <div className="text-[11px] text-slate-400 flex items-center justify-between">
                  <span>Sensor: IoT-OPT-0{z.zone.length}</span>
                  <span className="text-slate-500">2 min ago</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
