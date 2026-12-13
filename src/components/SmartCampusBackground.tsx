import React from 'react';

export const SmartCampusBackground: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden z-0 select-none bg-[#EBF3FB]"
    >
      {/* 1. Base Pale Blue Foundation */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#EBF3FB] via-[#DFEEFA] to-[#E8F3FD]" />

      {/* 2. Soft atmospheric environmental gradients */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Soft pale blue glow on top-left */}
        <div className="absolute -top-40 -left-20 w-[650px] h-[650px] rounded-full bg-[radial-gradient(circle,rgba(59,130,246,0.10)_0%,rgba(235,243,251,0.05)_50%,transparent_70%)] blur-[100px] pointer-events-none" />

        {/* Soft cyan/sky glow on top-right */}
        <div className="absolute -top-32 right-[-5%] w-[680px] h-[680px] rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.12)_0%,rgba(235,243,251,0.05)_50%,transparent_70%)] blur-[110px] pointer-events-none" />

        {/* Center / Mid-Screen Soft Ambient Sky Field */}
        <div className="absolute top-[35%] left-1/3 w-[600px] h-[500px] rounded-full bg-[radial-gradient(ellipse,rgba(14,165,233,0.08)_0%,transparent_65%)] blur-[120px] pointer-events-none" />

        {/* Bottom Soft Pale Blue Environmental Sustainability hint */}
        <div className="absolute -bottom-48 left-1/4 w-[700px] h-[600px] rounded-full bg-[radial-gradient(ellipse,rgba(37,99,235,0.07)_0%,transparent_65%)] blur-[120px] pointer-events-none" />

        {/* Bottom-Right Soft Aqua Ambient Anchor */}
        <div className="absolute -bottom-36 -right-20 w-[600px] h-[600px] rounded-full bg-[radial-gradient(circle,rgba(6,182,212,0.08)_0%,transparent_70%)] blur-[100px] pointer-events-none" />
      </div>

      {/* 3. Soft architectural campus/environmental micro-vector silhouettes */}
      <svg
        className="absolute inset-0 w-full h-full opacity-[0.06] pointer-events-none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="campusTechGrid" width="64" height="64" patternUnits="userSpaceOnUse">
            <path
              d="M 64 0 L 0 0 0 64"
              fill="none"
              stroke="#0891B2"
              strokeWidth="0.8"
              strokeDasharray="2 6"
            />
            {/* Minimal coordinate node */}
            <circle cx="64" cy="0" r="1.2" fill="#0D9488" opacity="0.6" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#campusTechGrid)" />
      </svg>

      {/* 4. Delicate telemetry scan-lines with very low opacity */}
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_96%,rgba(13,148,136,0.08)_100%)] bg-[length:100%_4px] pointer-events-none opacity-30" />

      {/* 5. Minimal, quiet floating micro-particles in cyan/teal */}
      <div className="hidden sm:block motion-reduce:hidden absolute inset-0 opacity-60">
        <div
          className="absolute top-[18%] left-[22%] w-[2.5px] h-[2.5px] rounded-full bg-[#0D9488] shadow-[0_0_6px_#0D9488] animate-pulse"
          style={{ animationDuration: '6s' }}
        />
        <div
          className="absolute top-[28%] left-[76%] w-[3px] h-[3px] rounded-full bg-[#0891B2] shadow-[0_0_7px_#0891B2] animate-pulse"
          style={{ animationDuration: '8s' }}
        />
        <div
          className="absolute top-[52%] left-[14%] w-[2px] h-[2px] rounded-full bg-[#14B8A6] shadow-[0_0_5px_#14B8A6] animate-pulse"
          style={{ animationDuration: '7s' }}
        />
        <div
          className="absolute top-[68%] left-[84%] w-[2.5px] h-[2.5px] rounded-full bg-[#10B981] shadow-[0_0_6px_#10B981] animate-pulse"
          style={{ animationDuration: '9s' }}
        />
        <div
          className="absolute top-[82%] left-[42%] w-[2.5px] h-[2.5px] rounded-full bg-[#06B6D4] shadow-[0_0_6px_#06B6D4] animate-pulse"
          style={{ animationDuration: '7.5s' }}
        />
      </div>
    </div>
  );
};
