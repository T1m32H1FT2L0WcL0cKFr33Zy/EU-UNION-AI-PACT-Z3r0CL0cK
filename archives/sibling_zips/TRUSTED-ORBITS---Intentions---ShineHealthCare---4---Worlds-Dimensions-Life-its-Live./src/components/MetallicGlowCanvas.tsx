import React, { useEffect, useRef } from 'react';
import { MetallicGlowTheme, CelestialMode } from '../types';

interface MetallicGlowCanvasProps {
  theme: MetallicGlowTheme;
  celestialMode: CelestialMode;
  waveSpeed?: number;
  glowIntensity?: number;
}

export const MetallicGlowCanvas: React.FC<MetallicGlowCanvasProps> = ({
  theme,
  celestialMode,
  waveSpeed = 1,
  glowIntensity = 1,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 450);

    const handleResize = () => {
      if (!canvas || !canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = canvas.parentElement.clientHeight;
    };

    const resizeObserver = new ResizeObserver(() => handleResize());
    if (canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }

    // Particle system
    interface Particle {
      x: number;
      y: number;
      radius: number;
      dx: number;
      dy: number;
      alpha: number;
      maxAlpha: number;
      speed: number;
    }

    const themeColors: Record<MetallicGlowTheme, { primary: string; secondary: string; rgb: string }> = {
      gold: { primary: '#D4AF37', secondary: '#F3E5AB', rgb: '212, 175, 55' },
      silver: { primary: '#C0C0C0', secondary: '#F5F5F5', rgb: '192, 192, 192' },
      platinum: { primary: '#E5E4E2', secondary: '#FFFFFF', rgb: '229, 228, 226' },
      bronze: { primary: '#CD7F32', secondary: '#E6C280', rgb: '205, 127, 50' },
      copper: { primary: '#B87333', secondary: '#F0C0A0', rgb: '184, 115, 51' },
      brass: { primary: '#E1C16E', secondary: '#FFF5D0', rgb: '225, 193, 110' },
    };

    const particles: Particle[] = [];
    const particleCount = celestialMode === 'stars' ? 90 : 45;

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 2.5 + 0.5,
        dx: (Math.random() - 0.5) * 0.4 * waveSpeed,
        dy: (Math.random() - 0.5) * 0.4 * waveSpeed,
        alpha: Math.random() * 0.7 + 0.2,
        maxAlpha: Math.random() * 0.8 + 0.2,
        speed: Math.random() * 0.02 + 0.005,
      });
    }

    let waveOffset = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      const colorData = themeColors[theme];

      // Celestial Background Glow
      if (celestialMode === 'sun') {
        const sunGlow = ctx.createRadialGradient(width * 0.8, height * 0.2, 10, width * 0.8, height * 0.2, 350);
        sunGlow.addColorStop(0, `rgba(${colorData.rgb}, ${0.35 * glowIntensity})`);
        sunGlow.addColorStop(0.5, `rgba(251, 191, 36, ${0.12 * glowIntensity})`);
        sunGlow.addColorStop(1, 'rgba(15, 23, 42, 0)');
        ctx.fillStyle = sunGlow;
        ctx.fillRect(0, 0, width, height);
      } else if (celestialMode === 'moon') {
        const moonGlow = ctx.createRadialGradient(width * 0.2, height * 0.2, 10, width * 0.2, height * 0.2, 300);
        moonGlow.addColorStop(0, `rgba(186, 230, 253, ${0.3 * glowIntensity})`);
        moonGlow.addColorStop(0.6, `rgba(14, 165, 233, ${0.08 * glowIntensity})`);
        moonGlow.addColorStop(1, 'rgba(15, 23, 42, 0)');
        ctx.fillStyle = moonGlow;
        ctx.fillRect(0, 0, width, height);
      } else {
        // Cosmic Starfield Deep Space
        const cosmicGlow = ctx.createRadialGradient(width * 0.5, height * 0.5, 20, width * 0.5, height * 0.5, 450);
        cosmicGlow.addColorStop(0, `rgba(168, 85, 247, ${0.15 * glowIntensity})`);
        cosmicGlow.addColorStop(0.5, `rgba(${colorData.rgb}, ${0.12 * glowIntensity})`);
        cosmicGlow.addColorStop(1, 'rgba(15, 23, 42, 0)');
        ctx.fillStyle = cosmicGlow;
        ctx.fillRect(0, 0, width, height);
      }

      // Free Freezy Wave Frequency Animation
      waveOffset += 0.015 * waveSpeed;
      ctx.lineWidth = 1.5;

      for (let waveIndex = 0; waveIndex < 3; waveIndex++) {
        ctx.beginPath();
        const amplitude = 18 + waveIndex * 12;
        const frequency = 0.008 + waveIndex * 0.003;
        const yBase = height * (0.55 + waveIndex * 0.12);

        for (let x = 0; x <= width; x += 6) {
          const y = yBase + Math.sin(x * frequency + waveOffset + waveIndex) * amplitude;
          if (x === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }

        const waveAlpha = (0.25 - waveIndex * 0.06) * glowIntensity;
        ctx.strokeStyle = `rgba(${colorData.rgb}, ${Math.max(0.05, waveAlpha)})`;
        ctx.shadowBlur = 12;
        ctx.shadowColor = `rgba(${colorData.rgb}, 0.8)`;
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      // Particles & Constellations
      particles.forEach((p, idx) => {
        p.x += p.dx;
        p.y += p.dy;

        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        p.alpha += p.speed;
        if (p.alpha > p.maxAlpha || p.alpha < 0.1) {
          p.speed = -p.speed;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${colorData.rgb}, ${p.alpha * glowIntensity})`;
        ctx.shadowBlur = 8;
        ctx.shadowColor = colorData.primary;
        ctx.fill();
        ctx.shadowBlur = 0;

        // Draw metallic constellation links
        for (let j = idx + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
          if (dist < 85) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(${colorData.rgb}, ${(1 - dist / 85) * 0.18 * glowIntensity})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
    };
  }, [theme, celestialMode, waveSpeed, glowIntensity]);

  return (
    <div className="relative w-full h-full min-h-[360px] overflow-hidden rounded-2xl border border-slate-800/80 glass-panel shadow-2xl">
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
};
