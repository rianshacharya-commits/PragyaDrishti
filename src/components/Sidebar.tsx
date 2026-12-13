import React from 'react';
import {
  ChevronRight,
  Layers,
  X,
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
  Bot,
  Activity,
  CalendarDays,
} from 'lucide-react';
import { ActivePage } from './HeaderNav';
import { useSensorData } from '../context/SensorDataContext';
import { HealthMetricId } from '../types';

export type NavModule =
  | 'overview'
  | 'energy'
  | 'water'
  | 'waste'
  | 'air'
  | 'scorecard'
  | 'simulator'
  | 'ai-copilot'
  | 'historical-data';

interface SidebarProps {
  activePage: ActivePage;
  selectedHealthMetric?: HealthMetricId;
  onSelectPage: (page: ActivePage, metricId?: HealthMetricId) => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  selectedHealthMetric,
  onSelectPage,
  isOpenMobile,
  onCloseMobile,
}) => {
  const { dayData } = useSensorData();

  // Scroll to top helper
  const handleItemClick = (page: ActivePage, metricId?: HealthMetricId) => {
    onSelectPage(page, metricId);
    onCloseMobile();
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }
  };

  // The 10 Facility-Data Domains in wine red box shaped format
  const facilityDomainItems: {
    id: HealthMetricId;
    label: string;
    subtitle: string;
    icon: React.ElementType;
    badge?: string;
  }[] = [
    {
      id: 'energy',
      label: 'Electricity',
      subtitle: 'Power & Solar PV Grid',
      icon: Zap,
    },
    {
      id: 'water',
      label: 'Water Usage',
      subtitle: 'Hydro Flow & Leak Monitor',
      icon: Droplets,
      badge: dayData.summary.waterLeakActive ? 'Alert' : undefined,
    },
    {
      id: 'waste',
      label: 'Waste Generation',
      subtitle: 'Diversion & Recycling Rate',
      icon: Trash2,
    },
    {
      id: 'air',
      label: 'Air Quality',
      subtitle: 'AQI, PM2.5 & Ventilation',
      icon: Wind,
    },
    {
      id: 'traffic',
      label: 'Traffic Flow',
      subtitle: 'Gate Mobility & Vehicle Flow',
      icon: Car,
      badge: dayData.trafficDomain.currentLevel !== 'NORMAL' ? dayData.trafficDomain.currentLevel : undefined,
    },
    {
      id: 'parking',
      label: 'Parking Area',
      subtitle: 'Bays & EV Charging Lots',
      icon: CircleParking,
    },
    {
      id: 'equipment',
      label: 'Equipment Usage',
      subtitle: 'HVAC, Pumps & Machine Health',
      icon: Cpu,
    },
    {
      id: 'safety',
      label: 'Safety Incidents',
      subtitle: 'Risk Matrix & Threat Audit',
      icon: ShieldAlert,
      badge: dayData.safetyDomain.activeIncidentsCount > 0 ? `${dayData.safetyDomain.activeIncidentsCount}` : undefined,
    },
    {
      id: 'emissions',
      label: 'Emissions',
      subtitle: 'Scope 1, 2 & Avoided Carbon',
      icon: Factory,
    },
    {
      id: 'climate',
      label: 'Climate & Environment',
      subtitle: 'Microclimate, Temp & Heat Index',
      icon: CloudSun,
    },
  ];

  // Operations & AI tools in matching wine red box shaped format
  const operationsTools: {
    id: ActivePage;
    label: string;
    subtitle: string;
    icon: React.ElementType;
    badge?: string;
  }[] = [
    {
      id: 'tally',
      label: 'Tally',
      subtitle: 'Operations & Financial KPI',
      icon: Layers,
    },
    {
      id: 'ai-chatbot',
      label: 'AI Chatbot',
      subtitle: 'Interactive Facility Copilot',
      icon: Bot,
    },
    {
      id: 'historical-data',
      label: 'Historical data',
      subtitle: '60-Day Telemetry Archive',
      icon: CalendarDays,
    },
  ];

  return (
    <>
      {/* Mobile Drawer Overlay */}
      {isOpenMobile && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden animate-fade-in"
          aria-hidden="true"
        />
      )}

      {/* Main Sidebar Container with Wine Red Accents */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 xl:w-80 bg-white/98 backdrop-blur-2xl border-r border-[#6B1426]/20 shadow-[4px_0_24px_rgba(107,20,38,0.08)] flex flex-col justify-between transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Top Branding Section (Click logo to go Home) - Cyan Blue Background with Golden Strip Border */}
        <div className="shrink-0 p-3 sm:p-4 border-b border-[#D4AF37]/30 bg-slate-50/70 flex items-center justify-between">
          <div
            onClick={() => handleItemClick('home')}
            className="flex items-center gap-2.5 sm:gap-3 p-2.5 sm:p-3 rounded-2xl bg-gradient-to-r from-[#00A8CC] via-[#0284C7] to-[#0077B6] hover:from-[#00B4D8] hover:to-[#0284C7] border-2 border-[#D4AF37] shadow-[0_4px_16px_rgba(2,132,199,0.35),0_0_14px_rgba(212,175,55,0.45)] cursor-pointer group select-none transition-all duration-200 flex-1 active:scale-[0.98]"
            title="Go to PragyaDrishti Command Center Home"
          >
            <div className="w-8 h-8 rounded-xl bg-white/20 border border-white/40 flex items-center justify-center text-white group-hover:scale-105 transition-all shrink-0 shadow-sm">
              <Activity className="w-4 h-4 text-amber-300" />
            </div>

            <div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <h1 className="font-black text-sm sm:text-base tracking-wide text-white group-hover:text-amber-200 transition-colors drop-shadow-xs">
                  PragyaDrishti
                </h1>
              </div>
              <p className="text-[9.5px] text-cyan-100 font-mono leading-none mt-0.5">
                Facility Intelligence &amp; Decision Support
              </p>
            </div>
          </div>

          {/* Mobile Close Button */}
          <button
            onClick={onCloseMobile}
            className="lg:hidden ml-2 p-1.5 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Close Sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Navigation Section */}
        <div className="flex-1 overflow-y-auto px-3 xl:px-4 py-3 space-y-3 [scrollbar-width:thin] [scrollbar-color:rgba(107,20,38,0.3)_transparent]">
          {/* 1. The 10 Facility-Data Domains in Wine Red Box-Shaped Format */}
          <nav className="space-y-1.5">
            {facilityDomainItems.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === 'campus-health' && selectedHealthMetric === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => handleItemClick('campus-health', item.id)}
                  className={`relative w-full rounded-xl p-2.5 sm:p-3 text-xs text-left transition-all duration-300 group cursor-pointer overflow-hidden ${
                    isActive
                      ? 'bg-gradient-to-br from-[#722F37] via-[#5A101C] to-[#3E0710] text-white border-2 border-[#BE123C] shadow-lg shadow-[#722F37]/35 ring-1 ring-[#FB7185]/40 animate-wine-pulse'
                      : 'bg-white hover:bg-gradient-to-br hover:from-[#722F37]/[0.08] hover:to-[#5A101C]/[0.04] text-slate-900 border-2 border-[#722F37]/25 hover:border-[#881337] shadow-xs hover:shadow-md hover:-translate-y-0.5'
                  }`}
                >
                  {/* Eye-catching Light Shimmer Sweep Effect */}
                  <div
                    className={`absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent pointer-events-none transition-transform duration-700 ${
                      isActive
                        ? 'animate-wine-shimmer'
                        : 'opacity-0 group-hover:opacity-100 -translate-x-full group-hover:translate-x-full'
                    }`}
                  />

                  {/* Icon, Title, and Indicator Row */}
                  <div className="flex items-center justify-between gap-2 relative z-10">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105 ${
                          isActive
                            ? 'bg-[#881337] text-white border border-[#FB7185]/50 shadow-sm'
                            : 'bg-[#722F37]/10 text-[#722F37] border border-[#722F37]/25 group-hover:bg-[#722F37] group-hover:text-white'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0">
                        <div className={`font-black truncate text-xs leading-tight tracking-tight ${
                          isActive ? 'text-white' : 'text-slate-950 group-hover:text-[#722F37]'
                        }`}>
                          {item.label}
                        </div>
                        <div
                          className={`text-[10px] truncate max-w-[145px] font-medium leading-tight mt-0.5 ${
                            isActive ? 'text-rose-100' : 'text-slate-600'
                          }`}
                        >
                          {item.subtitle}
                        </div>
                      </div>
                    </div>

                    {/* Right Indicator: Active Dot or Badge */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      {item.badge && (
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                            isActive
                              ? 'bg-rose-950 text-rose-200 border border-rose-500'
                              : 'bg-rose-100 text-rose-700 border border-rose-300 animate-pulse'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                      {isActive ? (
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FB7185] opacity-75" />
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-400" />
                        </span>
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#722F37] group-hover:translate-x-0.5 transition-all" />
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </nav>

          {/* 2. Operations & AI Section (Hairline divider, no extra headings or badges) */}
          <div className="pt-2.5 border-t border-[#722F37]/20">
            <nav className="space-y-1.5">
              {operationsTools.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;

                return (
                  <button
                    key={item.id}
                    onClick={() => handleItemClick(item.id)}
                    className={`relative w-full rounded-xl p-2.5 sm:p-3 text-xs text-left transition-all duration-300 group cursor-pointer overflow-hidden ${
                      isActive
                        ? 'bg-gradient-to-br from-[#722F37] via-[#5A101C] to-[#3E0710] text-white border-2 border-[#BE123C] shadow-lg shadow-[#722F37]/35 ring-1 ring-[#FB7185]/40 animate-wine-pulse'
                        : 'bg-white hover:bg-gradient-to-br hover:from-[#722F37]/[0.08] hover:to-[#5A101C]/[0.04] text-slate-900 border-2 border-[#722F37]/25 hover:border-[#881337] shadow-xs hover:shadow-md hover:-translate-y-0.5'
                    }`}
                  >
                    {/* Eye-catching Light Shimmer Sweep Effect */}
                    <div
                      className={`absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent pointer-events-none transition-transform duration-700 ${
                        isActive
                          ? 'animate-wine-shimmer'
                          : 'opacity-0 group-hover:opacity-100 -translate-x-full group-hover:translate-x-full'
                      }`}
                    />

                    {/* Icon, Title, and Indicator Row */}
                    <div className="flex items-center justify-between gap-2 relative z-10">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105 ${
                            isActive
                              ? 'bg-[#881337] text-white border border-[#FB7185]/50 shadow-sm'
                              : 'bg-[#722F37]/10 text-[#722F37] border border-[#722F37]/25 group-hover:bg-[#722F37] group-hover:text-white'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0">
                          <div className={`font-black truncate text-xs leading-tight tracking-tight ${
                            isActive ? 'text-white' : 'text-slate-950 group-hover:text-[#722F37]'
                          }`}>
                            {item.label}
                          </div>
                          <div
                            className={`text-[10px] truncate max-w-[145px] font-medium leading-tight mt-0.5 ${
                              isActive ? 'text-rose-100' : 'text-slate-600'
                            }`}
                          >
                            {item.subtitle}
                          </div>
                        </div>
                      </div>

                      {/* Right Indicator: Active Dot or Arrow */}
                      <div className="flex items-center gap-1.5 shrink-0">
                        {isActive ? (
                          <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FB7185] opacity-75" />
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-400" />
                          </span>
                        ) : (
                          <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#722F37] group-hover:translate-x-0.5 transition-all" />
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      </aside>
    </>
  );
};
