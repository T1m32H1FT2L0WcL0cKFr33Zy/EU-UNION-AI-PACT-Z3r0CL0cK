import { useEffect, useRef } from "react";
import type { AppRole } from "@/lib/onboarding";

type Props = {
  role: AppRole | null;
};

/**
 * Globaler kosmischer Hintergrund:
 *   - CSS-Aura-Layer (atmende Prismen, Matrix, Pearl-Rain)
 *   - 2D-Canvas mit Sternen, atmender Vergabelung & Maus-Reaktion
 *
 * Farben werden aus CSS-Variablen --aura-hue-a / --aura-hue-b / --aura-intensity
 * gelesen und somit über data-aura am <html>-Element rollenbasiert gesteuert.
 *
 * Event-Passivität (kritisch — darf NIE Klicks/Scroll/Fokus stören):
 *   - pointer-events: none auf Container UND Canvas
 *   - tabindex={-1}, aria-hidden, inert (zusätzlich)
 *   - touch-action: none
 *   - keine Listener auf dem Element selbst; Maus wird per window-Listener gelesen
 */
export function CosmicStarMap({ role }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0, y: 0, active: false });

  // Aura-Tönung am <html> setzen, damit alle CSS-Layer + Canvas reagieren
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.aura = role ?? "default";
    return () => {
      root.dataset.aura = "default";
    };
  }, [role]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    type Star = {
      x: number;
      y: number;
      r: number;
      base: number;
      phase: number;
      speed: number;
      hub: boolean;
    };
    let stars: Star[] = [];
    let w = 0;
    let h = 0;

    const seed = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const area = w * h;
      const density = Math.min(160, Math.max(60, Math.floor(area / 14000)));
      stars = [];

      const cx = w / 2;
      const cy = h / 2;
      const hubRadius = Math.min(w, h) * 0.28;
      const hubCount = 5;
      for (let i = 0; i < hubCount; i++) {
        const angle = (i / hubCount) * Math.PI * 2 - Math.PI / 2;
        stars.push({
          x: cx + Math.cos(angle) * hubRadius,
          y: cy + Math.sin(angle) * hubRadius,
          r: 2.4,
          base: 2.4,
          phase: Math.random() * Math.PI * 2,
          speed: 0.6 + Math.random() * 0.4,
          hub: true,
        });
      }
      for (let i = 0; i < density; i++) {
        const r = 0.5 + Math.random() * 1.6;
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r,
          base: r,
          phase: Math.random() * Math.PI * 2,
          speed: 0.3 + Math.random() * 0.9,
          hub: false,
        });
      }
    };

    seed();
    const onResize = () => seed();
    window.addEventListener("resize", onResize);

    const onMove = (e: MouseEvent) => {
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = e.clientY;
      mouseRef.current.active = true;
    };
    const onLeave = () => {
      mouseRef.current.active = false;
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseleave", onLeave, { passive: true });

    let raf = 0;
    let running = true;
    const onVis = () => {
      running = !document.hidden;
      if (running) raf = requestAnimationFrame(loop);
    };
    document.addEventListener("visibilitychange", onVis);

    const start = performance.now();

    // Aktuelle Aura-Variablen einmal pro Frame lesen
    const readAura = () => {
      const cs = getComputedStyle(document.documentElement);
      const hueA = parseFloat(cs.getPropertyValue("--aura-hue-a")) || 86;
      const hueB = parseFloat(cs.getPropertyValue("--aura-hue-b")) || 258;
      const intensity =
        parseFloat(cs.getPropertyValue("--aura-intensity")) || 1;
      const focus = document.body.dataset.routeMode === "focus";
      return { hueA, hueB, intensity, focus };
    };

    const loop = (now: number) => {
      if (!running) return;
      const t = (now - start) / 1000;
      ctx.clearRect(0, 0, w, h);

      const { hueA, hueB, intensity, focus } = readAura();
      const intensityMul = focus ? 0.45 : 1;
      const k = intensity * intensityMul;

      const breathe = 0.5 + 0.5 * Math.sin(t * 0.6);

      const hubs = stars.filter((s) => s.hub);
      ctx.lineWidth = 1;
      for (const hub of hubs) {
        for (const s of stars) {
          if (s === hub) continue;
          const dx = s.x - hub.x;
          const dy = s.y - hub.y;
          const dist = Math.hypot(dx, dy);
          const maxDist = 180;
          if (dist < maxDist) {
            const alpha =
              (1 - dist / maxDist) * 0.18 * (0.6 + breathe * 0.4) * k;
            ctx.strokeStyle = `oklch(0.85 0.12 ${hueA} / ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(hub.x, hub.y);
            ctx.lineTo(s.x, s.y);
            ctx.stroke();
          }
        }
      }

      // Stern↔Stern Konstellations-Linien (formend, symbolisch).
      // Nur kleine Sterne miteinander verbinden, kurze Distanzen, sehr fein.
      const small = stars.filter((s) => !s.hub);
      const constMax = 96;
      ctx.lineWidth = 0.6;
      for (let i = 0; i < small.length; i++) {
        const a = small[i];
        // kleines Sliding-Fenster, damit O(n²) nicht ausartet
        for (let j = i + 1; j < Math.min(small.length, i + 14); j++) {
          const b = small[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d = Math.hypot(dx, dy);
          if (d < constMax) {
            const alpha =
              (1 - d / constMax) * 0.22 * (0.5 + breathe * 0.5) * k;
            // wechselnde Farbe Gold/Silber für formende Symbolik
            const goldish = (i + j) % 2 === 0;
            ctx.strokeStyle = goldish
              ? `oklch(0.86 0.14 ${hueA} / ${alpha.toFixed(3)})`
              : `oklch(0.88 0.025 245 / ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      for (let i = 0; i < hubs.length; i++) {
        for (let j = i + 1; j < hubs.length; j++) {
          const a = hubs[i];
          const b = hubs[j];
          const alpha = (0.12 + breathe * 0.18) * k;
          ctx.strokeStyle = `oklch(0.78 0.16 ${hueB} / ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }


      if (mouseRef.current.active && !focus) {
        const grad = ctx.createRadialGradient(
          mouseRef.current.x,
          mouseRef.current.y,
          0,
          mouseRef.current.x,
          mouseRef.current.y,
          220,
        );
        grad.addColorStop(0, `oklch(0.92 0.16 ${hueA} / ${(0.18 * k).toFixed(3)})`);
        grad.addColorStop(1, `oklch(0.92 0.16 ${hueA} / 0)`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }

      for (const s of stars) {
        const pulse = Math.sin(t * s.speed + s.phase) * 0.5 + 0.5;
        const r = s.base * (0.7 + pulse * 0.6);
        const alpha = (s.hub ? 0.95 : 0.55 + pulse * 0.45) * (focus ? 0.55 : 1);
        if (s.hub) {
          const halo = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, 22);
          halo.addColorStop(0, `oklch(0.95 0.16 ${hueA} / ${(0.55 * k).toFixed(3)})`);
          halo.addColorStop(1, `oklch(0.95 0.16 ${hueA} / 0)`);
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(s.x, s.y, 22, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = s.hub
          ? `oklch(0.97 0.14 ${hueA} / ${alpha.toFixed(3)})`
          : `oklch(0.92 0.04 245 / ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      raf = requestAnimationFrame(loop);
    };

    if (!reduced) {
      raf = requestAnimationFrame(loop);
    } else {
      loop(performance.now());
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  // `inert` als zusätzliche Versicherung gegen Fokusfänger
  // Cast nötig, weil React-Types `inert` noch nicht überall kennen.
  const inertProps = { inert: "" } as unknown as Record<string, string>;

  return (
    <div
      aria-hidden="true"
      tabIndex={-1}
      {...inertProps}
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      style={{ touchAction: "none" }}
    >
      <div className="aura-shell absolute inset-0" />
      <div className="matrix-rain absolute inset-0" />
      <div className="star-stream absolute inset-0 opacity-40" />
      <div className="pearl-rain absolute inset-0 opacity-50" />
      <canvas
        ref={canvasRef}
        tabIndex={-1}
        className="cosmic-canvas pointer-events-none absolute inset-0 h-full w-full select-none"
        style={{ touchAction: "none" }}
      />
      {/* Lesbarkeits-Veil — wird via body[data-route-mode="focus"] eingeblendet */}
      <div className="cosmic-veil" />
    </div>
  );
}
