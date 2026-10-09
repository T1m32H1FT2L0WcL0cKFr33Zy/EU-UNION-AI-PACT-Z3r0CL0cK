import { useEffect, useRef, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

interface ShootingStar {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
  life: number;
  maxLife: number;
  sparkle: number;
  trail: { x: number; y: number }[];
}

interface WishPopupProps {
  x: number;
  y: number;
  onClose: () => void;
  onSubmit: (wish: string) => void;
}

const WishPopup = ({ x, y, onClose, onSubmit }: WishPopupProps) => {
  const [wish, setWish] = useState("");

  const handleSubmit = () => {
    if (wish.trim()) {
      onSubmit(wish.trim());
      setWish("");
      onClose();
    }
  };

  const popX = Math.min(x, window.innerWidth - 340);
  const popY = Math.min(y, window.innerHeight - 260);

  return (
    <div className="fixed inset-0 z-[10001]" onClick={onClose}>
      <div
        className="absolute glass-panel p-6 w-[320px] animate-float"
        style={{ left: popX, top: popY, animationDuration: "4s" }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="font-display text-gold text-sm tracking-[3px] uppercase mb-3">
          ✨ Wünsch dir etwas
        </h3>
        <textarea
          value={wish}
          onChange={(e) => setWish(e.target.value)}
          placeholder="Schreibe deinen Wunsch..."
          className="w-full bg-muted/30 border border-gold/20 rounded-lg p-3 text-foreground text-sm resize-none h-24 outline-none focus:border-gold/50 transition-colors font-body"
        />
        <div className="flex gap-2 mt-3">
          <button onClick={handleSubmit} className="btn-glow flex-1 !py-2 !text-xs">
            Abschicken ⭐
          </button>
          <button
            onClick={onClose}
            className="flex-1 py-2 text-xs border border-muted-foreground/30 rounded-lg text-muted-foreground hover:text-foreground transition-colors font-display tracking-wider"
          >
            Schließen
          </button>
        </div>
      </div>
    </div>
  );
};

interface ShootingStarsProps {
  onWish?: (wish: string) => void;
}

const ShootingStars = ({ onWish }: ShootingStarsProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const starsRef = useRef<ShootingStar[]>([]);
  const nextIdRef = useRef(0);
  const [popup, setPopup] = useState<{ x: number; y: number } | null>(null);

  const spawnStar = useCallback(() => {
    const direction = Math.floor(Math.random() * 4); // 0=right, 1=top, 2=left, 3=bottom
    let x: number, y: number, vx: number, vy: number;

    switch (direction) {
      case 0: // von rechts nach links
        x = window.innerWidth + 50;
        y = Math.random() * window.innerHeight * 0.8;
        vx = -(1 + Math.random() * 1.3);
        vy = 0.5 + Math.random() * 0.8;
        break;
      case 1: // von oben nach unten
        x = Math.random() * window.innerWidth;
        y = -50;
        vx = (Math.random() - 0.5) * 1.5;
        vy = 1 + Math.random() * 1.3;
        break;
      case 2: // von links nach rechts
        x = -50;
        y = Math.random() * window.innerHeight * 0.8;
        vx = 1 + Math.random() * 1.3;
        vy = 0.5 + Math.random() * 0.8;
        break;
      default: // von unten nach oben
        x = Math.random() * window.innerWidth;
        y = window.innerHeight + 50;
        vx = (Math.random() - 0.5) * 1.5;
        vy = -(1 + Math.random() * 1.3);
        break;
    }

    const star: ShootingStar = {
      id: nextIdRef.current++,
      x, y, vx, vy,
      size: 3 + Math.random() * 4,
      opacity: 1,
      life: 0,
      maxLife: 180 + Math.random() * 120,
      sparkle: 0,
      trail: [],
    };
    starsRef.current.push(star);
  }, []);

  const handleCanvasClick = useCallback((e: React.MouseEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    for (const star of starsRef.current) {
      const dist = Math.sqrt((star.x - mx) ** 2 + (star.y - my) ** 2);
      if (dist < 30) {
        setPopup({ x: e.clientX, y: e.clientY });
        return;
      }
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w: number, h: number;
    const resize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    resize();

    const spawnInterval = setInterval(() => {
      if (starsRef.current.length < 8) spawnStar();
    }, 800);

    let animId: number;
    const draw = () => {
      ctx.clearRect(0, 0, w, h);

      const activeStars = starsRef.current;

      // Draw connection lines between nearby stars
      for (let i = 0; i < activeStars.length; i++) {
        for (let j = i + 1; j < activeStars.length; j++) {
          const a = activeStars[i];
          const b = activeStars[j];
          const dist = Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
          if (dist < 300) {
            const alpha = (1 - dist / 300) * Math.min(a.opacity, b.opacity) * 0.4;
            ctx.beginPath();
            ctx.strokeStyle = `hsla(51, 100%, 50%, ${alpha})`;
            ctx.lineWidth = 0.5;
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      starsRef.current = starsRef.current.filter((s) => {
        s.life++;
        s.x += s.vx;
        s.y += s.vy;
        s.sparkle += 0.15;
        s.trail.push({ x: s.x, y: s.y });
        if (s.trail.length > 20) s.trail.shift();

        const fadeIn = Math.min(s.life / 10, 1);
        const fadeOut = s.life > s.maxLife - 30 ? (s.maxLife - s.life) / 30 : 1;
        s.opacity = fadeIn * fadeOut;

        if (s.life > s.maxLife || s.x < -100 || s.y > h + 100) return false;

        // Trail
        for (let i = 0; i < s.trail.length; i++) {
          const t = s.trail[i];
          const tAlpha = (i / s.trail.length) * s.opacity * 0.5;
          ctx.beginPath();
          ctx.fillStyle = `hsla(51, 100%, 50%, ${tAlpha})`;
          ctx.arc(t.x, t.y, s.size * 0.3 * (i / s.trail.length), 0, Math.PI * 2);
          ctx.fill();
        }

        // Star glow
        const glowSize = s.size * (1 + Math.sin(s.sparkle) * 0.3);
        const gradient = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, glowSize * 3);
        gradient.addColorStop(0, `hsla(51, 100%, 80%, ${s.opacity})`);
        gradient.addColorStop(0.3, `hsla(51, 100%, 50%, ${s.opacity * 0.6})`);
        gradient.addColorStop(1, `hsla(51, 100%, 50%, 0)`);
        ctx.beginPath();
        ctx.fillStyle = gradient;
        ctx.arc(s.x, s.y, glowSize * 3, 0, Math.PI * 2);
        ctx.fill();

        // Core
        ctx.beginPath();
        ctx.fillStyle = `hsla(51, 100%, 90%, ${s.opacity})`;
        ctx.arc(s.x, s.y, glowSize * 0.5, 0, Math.PI * 2);
        ctx.fill();

        // Sparkles
        if (Math.random() > 0.7) {
          const sx = s.x + (Math.random() - 0.5) * 20;
          const sy = s.y + (Math.random() - 0.5) * 20;
          ctx.beginPath();
          ctx.fillStyle = `hsla(51, 100%, 80%, ${s.opacity * 0.5})`;
          ctx.arc(sx, sy, 1, 0, Math.PI * 2);
          ctx.fill();
        }

        return true;
      });

      animId = requestAnimationFrame(draw);
    };

    draw();
    window.addEventListener("resize", resize);
    return () => {
      clearInterval(spawnInterval);
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, [spawnStar]);

  const handleWishSubmit = async (wish: string) => {
    await supabase.from("wishes").insert({ wish });
    onWish?.(wish);
  };

  return (
    <>
      <canvas
        ref={canvasRef}
        className="fixed inset-0 z-[10000] cursor-pointer"
        onClick={handleCanvasClick}
      />
      {popup && (
        <WishPopup
          x={popup.x}
          y={popup.y}
          onClose={() => setPopup(null)}
          onSubmit={handleWishSubmit}
        />
      )}
    </>
  );
};

export default ShootingStars;
