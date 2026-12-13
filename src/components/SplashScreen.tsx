import React, { useEffect, useState } from 'react';

interface SplashScreenProps {
  onComplete: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(3);
  const [statusMessage, setStatusMessage] = useState('Syncing IoT micro-sensors & smart meters (0.0s)');

  useEffect(() => {
    // Check if user prefers reduced motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      const immediateTimer = setTimeout(() => {
        onComplete();
      }, 300);
      return () => clearTimeout(immediateTimer);
    }

    // 3-second timeline stages:
    const t1 = setTimeout(() => {
      setSecondsRemaining(2);
      setStatusMessage('Analyzing diurnal baselines & clean-energy offset (1.0s)');
    }, 1000);

    const t2 = setTimeout(() => {
      setSecondsRemaining(1);
      setStatusMessage('Synthesizing prescriptive AI actions & sector health (2.0s)');
    }, 2000);

    // At 2700ms, begin smooth fade-out (300ms)
    const fadeTimer = setTimeout(() => {
      setIsFadingOut(true);
      setStatusMessage('Opening Campus Overview (3.0s)...');
    }, 2700);

    // At exactly 3000ms (3.0s), open the Overview page directly
    const completeTimer = setTimeout(() => {
      onComplete();
    }, 3000);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(fadeTimer);
      clearTimeout(completeTimer);
    };
  }, [onComplete]);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-[#050814] via-[#070B1A] to-[#0A1026] text-white select-none transition-opacity duration-500 ease-out overflow-hidden ${
        isFadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      role="dialog"
      aria-label="PragyaDrishti Splash Screen"
      aria-modal="true"
    >
      {/* Background Soft Ambient Light Blobs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Blob 1: Cyan / Emerald Center Top */}
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[520px] h-[520px] bg-gradient-to-tr from-cyan-500/15 via-emerald-500/15 to-transparent rounded-full blur-3xl opacity-70 animate-pulse" />
        
        {/* Blob 2: Deep Blue Left Bottom */}
        <div className="absolute -bottom-24 -left-20 w-[420px] h-[420px] bg-blue-600/12 rounded-full blur-3xl opacity-60" />
        
        {/* Blob 3: Violet Right Center */}
        <div className="absolute top-1/3 -right-24 w-[460px] h-[460px] bg-violet-600/12 rounded-full blur-3xl opacity-50" />

        {/* Small floating particles */}
        {[
          { top: '22%', left: '18%', size: 'w-1.5 h-1.5', delay: '0s', dur: '4s' },
          { top: '35%', left: '82%', size: 'w-2 h-2', delay: '1s', dur: '5s' },
          { top: '70%', left: '15%', size: 'w-1 h-1', delay: '0.5s', dur: '4.5s' },
          { top: '65%', left: '85%', size: 'w-1.5 h-1.5', delay: '1.5s', dur: '3.5s' },
          { top: '28%', left: '72%', size: 'w-1 h-1', delay: '2s', dur: '4.2s' },
          { top: '78%', left: '42%', size: 'w-1.5 h-1.5', delay: '0.8s', dur: '4.8s' },
          { top: '15%', left: '48%', size: 'w-1 h-1', delay: '1.2s', dur: '3.8s' },
        ].map((pt, i) => (
          <div
            key={i}
            style={{
              top: pt.top,
              left: pt.left,
              animation: `floatParticle ${pt.dur} ease-in-out infinite`,
              animationDelay: pt.delay,
            }}
            className={`absolute ${pt.size} rounded-full bg-cyan-300/40 blur-[0.5px] pointer-events-none`}
          />
        ))}
      </div>

      {/* Central Brand Unit */}
      <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-md mx-auto">
        {/* Glowing Modern Leaf + Building Logo */}
        <div className="relative animate-logo-entrance mb-8">
          {/* Subtle Ambient Radial Glow behind the icon */}
          <div className="absolute inset-0 -m-6 bg-gradient-to-tr from-emerald-500/25 via-cyan-500/25 to-blue-600/25 rounded-full blur-2xl opacity-80" />
          
          <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-3xl bg-[#091126]/90 border border-white/[0.14] shadow-2xl shadow-cyan-950/50 backdrop-blur-xl flex items-center justify-center p-5">
            {/* Custom Modern Leaf + Building Architectural SVG */}
            <svg
              className="w-full h-full"
              viewBox="0 0 100 100"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <linearGradient id="leafGrad" x1="10" y1="90" x2="90" y2="10" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#10B981" />
                  <stop offset="50%" stopColor="#06B6D4" />
                  <stop offset="100%" stopColor="#38BDF8" />
                </linearGradient>
                <linearGradient id="buildingGrad" x1="20" y1="80" x2="60" y2="25" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#38BDF8" />
                  <stop offset="100%" stopColor="#818CF8" />
                </linearGradient>
                <filter id="neonGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>

              {/* Modern Campus Architecture Grid / Building Pillars */}
              {/* Left Tower */}
              <rect
                x="28"
                y="38"
                width="12"
                height="42"
                rx="2.5"
                fill="url(#buildingGrad)"
                opacity="0.85"
              />
              {/* Central Main High-Tech Facility Tower */}
              <rect
                x="44"
                y="26"
                width="14"
                height="54"
                rx="3"
                fill="url(#buildingGrad)"
                opacity="0.95"
              />
              {/* Building Floor Lines & Smart Grid Nodes */}
              <line x1="31" y1="48" x2="37" y2="48" stroke="#E2E8F0" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
              <line x1="31" y1="58" x2="37" y2="58" stroke="#E2E8F0" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
              <line x1="31" y1="68" x2="37" y2="68" stroke="#E2E8F0" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />

              <line x1="47.5" y1="36" x2="54.5" y2="36" stroke="#E2E8F0" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
              <line x1="47.5" y1="46" x2="54.5" y2="46" stroke="#E2E8F0" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
              <line x1="47.5" y1="56" x2="54.5" y2="56" stroke="#E2E8F0" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
              <line x1="47.5" y1="66" x2="54.5" y2="66" stroke="#E2E8F0" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />

              {/* Intertwined Organic Living Leaf Arch & Apex */}
              {/* Swooping outer leaf curve wrapping from base to top right */}
              <path
                d="M 22 80 C 22 80, 20 48, 48 30 C 62 20, 78 16, 82 14 C 82 14, 82 32, 74 48 C 66 64, 52 76, 22 80 Z"
                fill="url(#leafGrad)"
                filter="url(#neonGlow)"
                opacity="0.95"
              />

              {/* Delicate Leaf Central Vein */}
              <path
                d="M 24 78 C 38 68, 56 50, 80 16"
                stroke="#FFFFFF"
                strokeWidth="2"
                strokeLinecap="round"
                opacity="0.85"
              />

              {/* Side Vein Sprouts */}
              <path
                d="M 44 58 C 50 54, 58 54, 64 56"
                stroke="#FFFFFF"
                strokeWidth="1.5"
                strokeLinecap="round"
                opacity="0.7"
              />
              <path
                d="M 54 46 C 60 40, 68 40, 73 42"
                stroke="#FFFFFF"
                strokeWidth="1.5"
                strokeLinecap="round"
                opacity="0.7"
              />

              {/* Base Horizon Ground Plate */}
              <line
                x1="18"
                y1="82"
                x2="82"
                y2="82"
                stroke="url(#leafGrad)"
                strokeWidth="2.5"
                strokeLinecap="round"
                opacity="0.8"
              />
            </svg>
          </div>
        </div>

        {/* Brand Name: "PragyaDrishti" */}
        <div className="animate-title-reveal flex items-center justify-center gap-2 mb-2">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white font-['Plus_Jakarta_Sans',sans-serif]">
            PragyaDrishti
          </h1>
        </div>

        {/* Brand Motto / Tagline: "Facility Intelligence & Decision Support" */}
        <p className="animate-motto-reveal text-sm sm:text-base font-medium text-slate-300/90 tracking-wide mt-1">
          Facility Intelligence &amp; Decision Support
        </p>

        {/* Minimal Subtle Status Indicator with 3.0s timeline */}
        <div className="mt-8 flex flex-col items-center gap-1 text-center">
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="truncate max-w-[320px]">{statusMessage}</span>
          </div>
          <span className="text-[11px] font-mono text-slate-400">
            Refreshing animation timeline: {secondsRemaining}s remaining
          </span>
        </div>

        {/* Sleek 3.0s Progress Bar Line */}
        <div className="w-56 sm:w-64 h-1.5 bg-white/[0.08] rounded-full overflow-hidden mt-3 p-0.5 border border-white/[0.1]">
          <div className="h-full bg-gradient-to-r from-amber-400 via-emerald-400 to-cyan-400 rounded-full animate-splash-progress-3s" />
        </div>
      </div>
    </div>
  );
};
