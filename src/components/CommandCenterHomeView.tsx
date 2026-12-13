import React from 'react';
import {
  Sparkles,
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
  Layers,
  Bot,
  ArrowRight,
  ShieldCheck,
  Activity,
  CalendarDays,
} from 'lucide-react';
import { ActivePage } from './HeaderNav';
import { HealthMetricId } from '../types';

interface CommandCenterHomeViewProps {
  onNavigate: (page: ActivePage, metricId?: HealthMetricId) => void;
}

export const CommandCenterHomeView: React.FC<CommandCenterHomeViewProps> = ({ onNavigate }) => {

  // Floating background micro-particles in subtle cyan, tech blue and soft emerald
  const particles = [
    { top: '8%', left: '12%', size: 'w-1.5 h-1.5', color: 'bg-[#22D3EE]', dur: '7s', delay: '0s' },
    { top: '15%', left: '85%', size: 'w-2 h-2', color: 'bg-[#4F8CFF]', dur: '8s', delay: '1s' },
    { top: '22%', left: '6%', size: 'w-1.5 h-1.5', color: 'bg-[#19D3E6]', dur: '6s', delay: '2s' },
    { top: '28%', left: '92%', size: 'w-2 h-2', color: 'bg-[#34D399]', dur: '9s', delay: '0.5s' },
    { top: '35%', left: '20%', size: 'w-2.5 h-2.5', color: 'bg-[#38BDF8]', dur: '7.5s', delay: '1.5s' },
    { top: '12%', left: '50%', size: 'w-1.5 h-1.5', color: 'bg-[#22D3EE]', dur: '8.5s', delay: '2.5s' },
    { top: '48%', left: '80%', size: 'w-1.5 h-1.5', color: 'bg-[#4F8CFF]', dur: '6.5s', delay: '0.8s' },
    { top: '55%', left: '10%', size: 'w-2 h-2', color: 'bg-[#10B981]', dur: '7.8s', delay: '3s' },
    { top: '75%', left: '90%', size: 'w-2 h-2', color: 'bg-[#22D3EE]', dur: '7.2s', delay: '1.2s' },
    { top: '82%', left: '15%', size: 'w-1.5 h-1.5', color: 'bg-[#38BDF8]', dur: '8.2s', delay: '2.1s' },
    { top: '90%', left: '52%', size: 'w-2 h-2', color: 'bg-[#19D3E6]', dur: '7.5s', delay: '1.8s' },
  ];

  // Exactly 10 Facility-Data Domains with strict semantic colors
  const quickPillars: {
    id: HealthMetricId;
    name: string;
    icon: React.ElementType;
    color: string;
    border: string;
  }[] = [
    { id: 'energy', name: 'Electricity Consumption', icon: Zap, color: '#F5C542', border: 'hover:border-[#F5C542]/50' },
    { id: 'water', name: 'Water Usage', icon: Droplets, color: '#22D3EE', border: 'hover:border-[#22D3EE]/50' },
    { id: 'waste', name: 'Waste Generation', icon: Trash2, color: '#34D399', border: 'hover:border-[#34D399]/50' },
    { id: 'air', name: 'Air Quality', icon: Wind, color: '#8B7CFF', border: 'hover:border-[#8B7CFF]/50' },
    { id: 'traffic', name: 'Traffic', icon: Car, color: '#F43F5E', border: 'hover:border-[#F43F5E]/50' },
    { id: 'parking', name: 'Parking', icon: CircleParking, color: '#A855F7', border: 'hover:border-[#A855F7]/50' },
    { id: 'equipment', name: 'Equipment Usage', icon: Cpu, color: '#38BDF8', border: 'hover:border-[#38BDF8]/50' },
    { id: 'safety', name: 'Safety Incidents', icon: ShieldAlert, color: '#FB7185', border: 'hover:border-[#FB7185]/50' },
    { id: 'emissions', name: 'Emissions', icon: Factory, color: '#10B981', border: 'hover:border-[#10B981]/50' },
    { id: 'climate', name: 'Climate & Environment', icon: CloudSun, color: '#F59E0B', border: 'hover:border-[#F59E0B]/50' },
  ];

  return (
    <div className="relative min-h-[calc(100vh-140px)] flex flex-col items-center justify-center py-6 sm:py-10 px-3 sm:px-6 overflow-hidden select-none">
      {/* Subtle Atmospheric Environmental Shapes (Dark Blue & Cyan with low opacity) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        {particles.map((p, idx) => (
          <div
            key={`particle-${idx}`}
            style={{
              top: p.top,
              left: p.left,
              animation: `floatParticle ${p.dur} ease-in-out infinite`,
              animationDelay: p.delay,
            }}
            className={`absolute ${p.size} rounded-full ${p.color} opacity-40 blur-[1px] shadow-[0_0_8px_currentColor]`}
          />
        ))}

        {/* Ambient Dark Blue & Subtle Cyan Glows */}
        <div className="absolute top-12 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-tr from-teal-400/20 via-cyan-400/25 to-transparent rounded-full blur-3xl opacity-60 pointer-events-none" />
        <div className="absolute top-1/3 -left-24 w-[420px] h-[420px] bg-emerald-400/15 rounded-full blur-3xl opacity-50 pointer-events-none" />
        <div className="absolute top-1/4 -right-24 w-[420px] h-[420px] bg-cyan-400/20 rounded-full blur-3xl opacity-50 pointer-events-none" />
      </div>

      {/* ========================================================================= */}
      {/* 1. HERO SECTION: AI + Infrastructure + Sustainability + Intelligence     */}
      {/* ========================================================================= */}
      <div className="relative z-10 w-full max-w-5xl text-center mb-6 sm:mb-8 animate-fade-in overflow-visible">
        {/* Floating Top Badge with Cyan/Teal Accent */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/70 border border-teal-500/40 shadow-sm backdrop-blur-md mb-4 sm:mb-5">
          <div className="w-2 h-2 rounded-full bg-teal-500 animate-pulse shadow-[0_0_8px_#14B8A6]" />
          <span className="text-xs sm:text-xs font-bold font-mono tracking-wider text-teal-800 uppercase">
            Facility Intelligence &amp; Operations Command Center
          </span>
          <span className="text-[10px] text-teal-700 font-mono">v4.2</span>
        </div>

        {/* Central Brand Title: Brand Gradient ONLY on PragyaDrishti */}
        <div className="space-y-3 sm:space-y-4 overflow-visible">
          <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black tracking-tight leading-[1.18] sm:leading-[1.2] pb-2 sm:pb-3 overflow-visible">
            <span className="bg-gradient-to-r from-teal-600 via-cyan-600 to-emerald-600 bg-clip-text text-transparent inline-block px-1 pb-1 overflow-visible drop-shadow-sm">
              PragyaDrishti
            </span>
          </h1>

          {/* Subtitle: Clean Heading for "Facility Intelligence & Decision Support." */}
          <div className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight flex items-center justify-center flex-wrap gap-2 sm:gap-3 text-slate-900 pb-1">
            <span className="text-teal-600 text-3xl sm:text-5xl lg:text-6xl font-black">
              —
            </span>
            <span className="text-slate-900 drop-shadow-sm">
              Facility Intelligence
            </span>
            <span className="text-teal-600 font-serif italic text-3xl sm:text-5xl">
              &amp;
            </span>
            <span className="text-slate-900 drop-shadow-sm">
              Decision Support.
            </span>
          </div>

          {/* Supporting Highlight Tagline in Cyan/Teal */}
          <div className="pt-1 sm:pt-2">
            <p className="inline-block text-xs sm:text-sm lg:text-base font-semibold px-4 sm:px-6 py-2 rounded-xl bg-white/75 border border-teal-300/80 backdrop-blur-md text-slate-700 shadow-sm">
              <span className="text-teal-700 font-bold">Autonomous Facility Sensing</span>
              <span className="mx-2 text-slate-400">·</span>
              <span className="text-cyan-700 font-bold">Real-Time Telemetry</span>
              <span className="mx-2 text-slate-400">·</span>
              <span className="text-emerald-700 font-bold">Campus Decarbonization Roadmap</span>
            </p>
          </div>
        </div>

        {/* Subtle Tech Conduit / Connector to the 10 Domains Box below */}
        <div className="flex flex-col items-center justify-center mt-5 sm:mt-6 pointer-events-none">
          <div className="w-[1px] h-6 sm:h-8 bg-gradient-to-b from-teal-500 via-cyan-400 to-teal-300 opacity-60" />
          <div className="w-2 h-2 rounded-full bg-teal-500 shadow-[0_0_8px_#14B8A6] -mt-1 ring-2 ring-teal-400/20 animate-pulse" />
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. THE 10 DOMAINS BOX: Floating Cyan Glass Panel                          */}
      {/* ========================================================================= */}
      <div className="relative z-10 w-full max-w-5xl rounded-[24px] sm:rounded-[28px] bg-cyan-50/90 backdrop-blur-2xl border-2 border-cyan-400 shadow-[0_20px_50px_rgba(6,182,212,0.22)] p-5 sm:p-7 lg:p-8 transition-all duration-300 animate-float-slow-light">
        {/* Header Label inside box */}
        <div className="flex items-center gap-2 pb-2.5 mb-3.5 border-b border-cyan-200/80">
          <Activity className="w-4 h-4 text-cyan-600 animate-pulse" />
          <span className="text-xs font-black uppercase tracking-wider text-cyan-950">
            Operational Data Domains
          </span>
        </div>

        {/* 10 Domains Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3">
          {quickPillars.map((p) => {
            const Icon = p.icon;
            return (
              <button
                key={p.id}
                onClick={() => onNavigate('campus-health', p.id)}
                className={`p-3 rounded-2xl bg-cyan-100/70 hover:bg-cyan-200/90 border border-cyan-300 hover:border-cyan-500 transition-all duration-300 cursor-pointer flex flex-col items-start gap-2 group text-left shadow-xs hover:shadow-md hover:-translate-y-1`}
              >
                <div
                  className="w-8 h-8 rounded-xl bg-white/95 group-hover:bg-white border border-cyan-200 flex items-center justify-center transition-transform group-hover:scale-105 shrink-0 shadow-xs"
                  style={{ color: p.color }}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-cyan-950 group-hover:text-cyan-900 transition-colors leading-snug">
                    {p.name}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Dedicated Operations Buttons: Tally, AI Chatbot, and Historical Data */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3.5 pt-3.5 border-t border-cyan-200/80">
          <button
            onClick={() => onNavigate('tally')}
            className="p-3.5 rounded-2xl bg-white/90 hover:bg-cyan-100/70 border border-cyan-300 hover:border-cyan-400 transition-all duration-300 cursor-pointer flex items-center justify-between group shadow-xs hover:shadow-md hover:-translate-y-0.5"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-cyan-100 border border-cyan-300 flex items-center justify-center text-cyan-700 group-hover:scale-105 transition-transform">
                <Layers className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="text-sm font-bold text-cyan-950 group-hover:text-cyan-900 transition-colors">
                  Tally
                </div>
                <div className="text-[11px] text-cyan-800/80">
                  Operations &amp; Financial KPI
                </div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-cyan-600 group-hover:translate-x-1 transition-transform" />
          </button>

          <button
            onClick={() => onNavigate('ai-chatbot')}
            className="p-3.5 rounded-2xl bg-white/90 hover:bg-cyan-100/70 border border-cyan-300 hover:border-cyan-400 transition-all duration-300 cursor-pointer flex items-center justify-between group shadow-xs hover:shadow-md hover:-translate-y-0.5"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-cyan-100 border border-cyan-300 flex items-center justify-center text-cyan-700 group-hover:scale-105 transition-transform">
                <Bot className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="text-sm font-bold text-cyan-950 group-hover:text-cyan-900 transition-colors">
                  Ai Chatbot
                </div>
                <div className="text-[11px] text-cyan-800/80">
                  Facility Copilot Assistant
                </div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-cyan-600 group-hover:translate-x-1 transition-transform" />
          </button>

          <button
            onClick={() => onNavigate('historical-data')}
            className="p-3.5 rounded-2xl bg-white/90 hover:bg-cyan-100/70 border border-cyan-300 hover:border-cyan-400 transition-all duration-300 cursor-pointer flex items-center justify-between group shadow-xs hover:shadow-md hover:-translate-y-0.5"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-cyan-100 border border-cyan-300 flex items-center justify-center text-cyan-700 group-hover:scale-105 transition-transform">
                <CalendarDays className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="text-sm font-bold text-cyan-950 group-hover:text-cyan-900 transition-colors">
                  Historical data
                </div>
                <div className="text-[11px] text-cyan-800/80">
                  60-Day Telemetry Archive
                </div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-cyan-600 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
};
