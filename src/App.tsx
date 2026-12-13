import React, { useState, useEffect } from 'react';
import { ActivePage } from './components/HeaderNav';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { SmartCampusBackground } from './components/SmartCampusBackground';
import { CommandCenterHomeView } from './components/CommandCenterHomeView';
import { OverviewView } from './components/OverviewView';
import { LiveMonitorView } from './components/LiveMonitorView';
import { AiActionsView } from './components/AiActionsView';
import { ReportsView } from './components/ReportsView';
import { CampusHealthDetailView } from './components/CampusHealthDetailView';
import { HistoricalDataView } from './components/HistoricalDataView';
import { AiInsightsPanel } from './components/AiInsightsPanel';
import { AiFacilityCopilotView } from './components/AiFacilityCopilotView';
import { SplashScreen } from './components/SplashScreen';
import { Footer } from './components/Footer';
import { SensorDataProvider } from './context/SensorDataContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AuthScreen } from './components/AuthScreen';
import { GoogleAuthModal } from './components/GoogleAuthModal';
import { UserProfileModal } from './components/UserProfileModal';
import { NotificationToast } from './components/NotificationToast';
import {
  HealthMetricId,
  HEALTH_METRIC_SLUGS,
  SLUG_TO_HEALTH_METRIC,
} from './types';
import {
  Home,
  Layers,
  Bot,
  Activity,
  Sparkles,
} from 'lucide-react';

function AppContent() {
  const { currentUser, isLoading } = useAuth();
  const [showSplash, setShowSplash] = useState<boolean>(true);
  const [activePage, setActivePage] = useState<ActivePage>('home');
  const [previousPage, setPreviousPage] = useState<ActivePage>('home');
  const [selectedHealthMetric, setSelectedHealthMetric] = useState<HealthMetricId>('energy');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);

  // Sync routing with browser URL and handle back/forward navigation
  useEffect(() => {
    const handleUrlChange = () => {
      if (typeof window === 'undefined') return;
      const pathname = window.location.pathname;

      if (!currentUser && !isLoading) {
        // If not authenticated and hitting any internal dashboard path, normalize URL to /login
        if (pathname !== '/login') {
          window.history.replaceState(null, '', '/login');
        }
        return;
      }

      const cleanPath = pathname.replace(/^\//, '').replace(/\/$/, '');
      if (pathname.startsWith('/campus-health/')) {
        const slug = pathname.replace('/campus-health/', '').replace(/\/$/, '');
        const metric = SLUG_TO_HEALTH_METRIC[slug] || 'energy';
        setSelectedHealthMetric(metric);
        setActivePage('campus-health');
      } else if (SLUG_TO_HEALTH_METRIC[cleanPath]) {
        setSelectedHealthMetric(SLUG_TO_HEALTH_METRIC[cleanPath]);
        setActivePage('campus-health');
      } else if (pathname === '/ai-chatbot') {
        setActivePage('ai-chatbot');
      } else if (pathname === '/ai-facility-copilot') {
        setActivePage('ai-facility-copilot');
      } else if (pathname === '/historical-data' || pathname === '/historical') {
        setActivePage('historical-data');
      } else if (pathname === '/tally') {
        setActivePage('tally');
      } else if (pathname === '/reports' || pathname === '/reports/tally') {
        setActivePage('tally');
      } else if (pathname === '/' || pathname === '' || pathname === '/home' || pathname === '/overview') {
        setActivePage('home');
      }
    };

    handleUrlChange();
    window.addEventListener('popstate', handleUrlChange);
    return () => window.removeEventListener('popstate', handleUrlChange);
  }, [currentUser, isLoading]);

  // Centralized navigation handler
  const handleNavigate = (page: ActivePage, metricId?: HealthMetricId) => {
    if (page !== activePage) {
      setPreviousPage(activePage);
    }
    if (page === 'campus-health') {
      const targetMetric = metricId || selectedHealthMetric || 'energy';
      setSelectedHealthMetric(targetMetric);
      setActivePage('campus-health');
      if (typeof window !== 'undefined') {
        window.history.pushState({}, '', `/campus-health/${HEALTH_METRIC_SLUGS[targetMetric]}`);
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        document.documentElement.scrollTop = 0;
        document.body.scrollTop = 0;
      }
    } else {
      setActivePage(page);
      if (typeof window !== 'undefined') {
        const path = page === 'home' ? '/' : `/${page}`;
        window.history.pushState({}, '', path);
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        document.documentElement.scrollTop = 0;
        document.body.scrollTop = 0;
      }
    }
  };

  // Ensure scroll position resets to top on every page or domain tab switch
  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }
  }, [activePage, selectedHealthMetric]);

  // Loading state while Firebase restores auth session
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#EBF3FB] flex items-center justify-center text-slate-800 font-['Plus_Jakarta_Sans',sans-serif] relative">
        <SmartCampusBackground />
        <div className="relative z-10 flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-2 border-teal-500 border-t-transparent rounded-full animate-spin shadow-[0_0_20px_rgba(20,184,166,0.3)]" />
          <div className="text-xs font-mono text-slate-600 font-bold tracking-wider">
            Initializing PragyaDrishti...
          </div>
        </div>
      </div>
    );
  }

  // If not authenticated, display Firebase Auth Screen (Sign In / Sign Up)
  if (!currentUser) {
    return (
      <>
        <NotificationToast />
        <AuthScreen />
      </>
    );
  }

  // When authenticated, display the full Facility Intelligence Dashboard
  return (
    <div className="min-h-screen bg-[#EBF3FB] text-slate-800 font-['Plus_Jakarta_Sans',sans-serif] relative selection:bg-teal-400 selection:text-slate-900 flex">
      {/* 3-Second Animation on Login and Page Refresh */}
      {showSplash && (
        <SplashScreen onComplete={() => setShowSplash(false)} />
      )}

      {/* Toast Notification for Real-Time Feedback */}
      <NotificationToast />

      {/* Auth Modals (Profile dialog & Google fallback) */}
      <GoogleAuthModal />
      <UserProfileModal />

      {/* Dynamic Animated Smart Campus Background (#EBF3FB Pale Blue foundation) */}
      <SmartCampusBackground />

      {/* Fixed Left Sidebar (Desktop Fixed + Mobile Slide-Over Drawer) */}
      <Sidebar
        activePage={activePage}
        selectedHealthMetric={selectedHealthMetric}
        onSelectPage={handleNavigate}
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* Main Content Column (Shifted right on desktop by sidebar width) */}
      <div className="flex-1 lg:pl-72 xl:pl-80 flex flex-col min-h-screen relative z-10 w-full transition-all">
        {/* Minimal Enterprise Top Bar (without logout button on upper top tab) */}
        <TopBar
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          onNavigate={handleNavigate}
          activePage={activePage}
        />

        {/* Dynamic Main View Area with generous whitespace and smooth entry */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 transition-opacity duration-300">
          <div key={activePage + (activePage === 'campus-health' ? `-${selectedHealthMetric}` : '')} className="animate-fade-in">
            {/* 1. Default Welcome Webpage: PragyaDrishti Command Center with Glass Effects & Floating Particles */}
            {(activePage === 'home' || activePage === 'overview') && (
              <CommandCenterHomeView onNavigate={handleNavigate} />
            )}

            {/* 2. Tally Operations & Financial KPI View */}
            {activePage === 'tally' && (
              <ReportsView initialTab="tally" onNavigate={handleNavigate} />
            )}

            {/* 3. AI Chatbot Copilot View */}
            {activePage === 'ai-chatbot' && (
              <div className="rounded-[24px] bg-white/95 backdrop-blur-2xl border border-teal-200/90 p-4 sm:p-6 shadow-xl">
                <div className="mb-4 pb-3 border-b border-teal-100 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-600">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="text-base font-extrabold text-slate-900">AI Facility Copilot</h2>
                      <p className="text-[11px] text-slate-500 font-mono">
                        Real-time facility intelligence advisory &amp; work-order generation
                      </p>
                    </div>
                  </div>
                </div>
                <AiInsightsPanel />
              </div>
            )}

            {/* 4. Historical Data Archive View */}
            {activePage === 'historical-data' && (
              <HistoricalDataView
                onNavigate={handleNavigate}
                onSelectDomain={(domainId) => handleNavigate('campus-health', domainId)}
              />
            )}

            {/* 5. AI Facility Copilot Incident SOP & Investigation Webpage */}
            {activePage === 'ai-facility-copilot' && (
              <AiFacilityCopilotView
                onNavigateToWater={() => handleNavigate('campus-health', 'water')}
                onBackToOverview={() => handleNavigate('home')}
              />
            )}

            {/* 6. 10 Facility-Data Domains (Electricity, Water, Waste, Air, Traffic, Parking, Equipment, Safety, Emissions, Climate) */}
            {activePage === 'campus-health' && (
              <CampusHealthDetailView
                metricId={selectedHealthMetric}
                onBack={() => handleNavigate(previousPage === 'tally' ? 'tally' : 'home')}
                onSelectMetric={(id) => handleNavigate('campus-health', id)}
                backTitle={previousPage === 'tally' ? 'Tally' : 'Overview'}
              />
            )}
          </div>
        </main>

        {/* Enterprise Decision-Support Footer */}
        <Footer />

        {/* Mobile Quick Thumb Navigation Bar */}
        <nav
          aria-label="Mobile Navigation"
          className="lg:hidden sticky bottom-0 z-30 bg-white/95 backdrop-blur-2xl border-t border-teal-200/90 px-3 py-2 flex items-center justify-around shadow-lg"
        >
          <button
            onClick={() => handleNavigate('home')}
            className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-xl text-[10px] font-semibold transition-all ${
              activePage === 'home'
                ? 'text-teal-800 bg-teal-50 border border-teal-300 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Home className="w-4 h-4" />
            <span>Home</span>
          </button>

          <button
            onClick={() => setIsMobileSidebarOpen(true)}
            className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-xl text-[10px] font-semibold transition-all ${
              activePage === 'campus-health'
                ? 'text-teal-800 bg-teal-50 border border-teal-300 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>Facility</span>
          </button>

          <button
            onClick={() => handleNavigate('tally')}
            className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-xl text-[10px] font-semibold transition-all ${
              activePage === 'tally'
                ? 'text-teal-800 bg-teal-50 border border-teal-300 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Tally</span>
          </button>

          <button
            onClick={() => handleNavigate('ai-chatbot')}
            className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-xl text-[10px] font-semibold transition-all ${
              activePage === 'ai-chatbot'
                ? 'text-teal-800 bg-teal-50 border border-teal-300 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Bot className="w-4 h-4" />
            <span>Ai Copilot</span>
          </button>
        </nav>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <SensorDataProvider>
        <AppContent />
      </SensorDataProvider>
    </AuthProvider>
  );
}
