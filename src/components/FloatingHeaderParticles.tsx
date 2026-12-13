import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  baseOpacity: number;
  opacity: number;
  pulseSpeed: number;
  pulseAngle: number;
  color: string;
  glowColor: string;
  shape: 'circle' | 'sparkle';
}

const PARTICLE_COLORS = [
  { color: '#F59E0B', glow: 'rgba(245, 158, 11, 0.55)' }, // Royal Amber Gold
  { color: '#FBBF24', glow: 'rgba(251, 191, 36, 0.5)' },  // Warm Gold
  { color: '#FDE047', glow: 'rgba(253, 224, 71, 0.45)' }, // Radiant Yellow Gold
  { color: '#D4AF37', glow: 'rgba(212, 175, 55, 0.5)' },  // Classic Metallic Gold
  { color: '#EAB308', glow: 'rgba(234, 179, 8, 0.45)' },  // Deep Imperial Gold
];

export const FloatingHeaderParticles: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let animationFrameId: number;
    let particles: Particle[] = [];
    let width = 0;
    let height = 0;

    // Check prefers-reduced-motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const initParticles = (count: number) => {
      particles = [];
      for (let i = 0; i < count; i++) {
        const palette = PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)];
        const isSparkle = Math.random() < 0.2;
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          size: isSparkle ? Math.random() * 2.8 + 1.8 : Math.random() * 2.2 + 1.2,
          speedY: -(Math.random() * 0.35 + 0.15), // Upward float
          speedX: (Math.random() - 0.5) * 0.25,  // Gentle lateral drift
          baseOpacity: Math.random() * 0.45 + 0.35,
          opacity: Math.random() * 0.5 + 0.3,
          pulseSpeed: Math.random() * 0.04 + 0.015,
          pulseAngle: Math.random() * Math.PI * 2,
          color: palette.color,
          glowColor: palette.glow,
          shape: isSparkle ? 'sparkle' : 'circle',
        });
      }
    };

    const handleResize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.scale(dpr, dpr);

      // Particle density adapted to top bar width
      const particleCount = Math.max(22, Math.min(50, Math.floor(width / 32)));
      initParticles(particleCount);
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Animate floating position
        p.y += p.speedY;
        p.x += p.speedX + Math.sin(p.pulseAngle * 0.5) * 0.15;
        p.pulseAngle += p.pulseSpeed;
        p.opacity = p.baseOpacity + Math.sin(p.pulseAngle) * 0.25;

        // Wrap around top or edges
        if (p.y < -10) {
          p.y = height + 8;
          p.x = Math.random() * width;
        }
        if (p.x < -10) p.x = width + 5;
        if (p.x > width + 10) p.x = -5;

        const currentOpacity = Math.max(0.1, Math.min(1, p.opacity));

        ctx.save();
        ctx.shadowBlur = 8;
        ctx.shadowColor = p.glowColor;
        ctx.globalAlpha = currentOpacity;
        ctx.fillStyle = p.color;

        if (p.shape === 'sparkle') {
          // 4-point diamond sparkle
          const r = p.size * 1.3;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y - r);
          ctx.lineTo(p.x + r * 0.35, p.y);
          ctx.lineTo(p.x + r, p.y);
          ctx.lineTo(p.x + r * 0.35, p.y + r * 0.35);
          ctx.lineTo(p.x, p.y + r);
          ctx.lineTo(p.x - r * 0.35, p.y + r * 0.35);
          ctx.lineTo(p.x - r, p.y);
          ctx.lineTo(p.x - r * 0.35, p.y);
          ctx.closePath();
          ctx.fill();
        } else {
          // Glowing round particle
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 overflow-hidden pointer-events-none z-10 select-none rounded-b-[24px] sm:rounded-b-[32px]"
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full block opacity-90"
        style={{ pointerEvents: 'none' }}
      />
    </div>
  );
};
