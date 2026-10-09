import { useRef, useState } from "react";

interface BellProps {
  onRing: () => void;
  rung: boolean;
}

export function Bell({ onRing, rung }: BellProps) {
  const [swinging, setSwinging] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const playDing = () => {
    try {
      if (typeof window === "undefined") return;
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtxRef.current) audioCtxRef.current = new Ctx();
      const ctx = audioCtxRef.current;
      const notes = [880, 1175, 880, 660, 660];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.18);
        gain.gain.exponentialRampToValueAtTime(0.28, ctx.currentTime + i * 0.18 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.18 + 0.35);
        osc.connect(gain).connect(ctx.destination);
        osc.start(ctx.currentTime + i * 0.18);
        osc.stop(ctx.currentTime + i * 0.18 + 0.4);
      });
    } catch {
      // sound optional
    }
  };

  const handleClick = () => {
    setSwinging(true);
    playDing();
    onRing();
    window.setTimeout(() => setSwinging(false), 1200);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <button
        type="button"
        onClick={handleClick}
        aria-label="Klingel betätigen"
        className="group relative rounded-full p-6 transition hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <svg
          viewBox="0 0 120 140"
          className={`h-40 w-40 drop-shadow-[0_10px_30px_rgba(234,179,8,0.35)] transition-transform ${
            swinging ? "animate-[bell-swing_0.6s_ease-in-out_infinite]" : ""
          }`}
        >
          <defs>
            <linearGradient id="bellGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fde68a" />
              <stop offset="50%" stopColor="#eab308" />
              <stop offset="100%" stopColor="#92400e" />
            </linearGradient>
          </defs>
          <path d="M60 12 v10" stroke="#a3a3a3" strokeWidth="3" strokeLinecap="round" />
          <circle cx="60" cy="10" r="4" fill="#a3a3a3" />
          <path
            d="M30 100 C 30 55, 90 55, 90 100 Z"
            fill="url(#bellGrad)"
            stroke="#78350f"
            strokeWidth="2"
          />
          <rect x="26" y="98" width="68" height="8" rx="3" fill="#78350f" />
          <circle
            cx="60"
            cy="115"
            r="7"
            fill="#facc15"
            stroke="#78350f"
            strokeWidth="2"
            className={swinging ? "animate-[clapper-swing_0.6s_ease-in-out_infinite]" : ""}
          />
        </svg>
        {rung && (
          <span className="absolute -top-1 -right-1 rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground">
            gong ✓
          </span>
        )}
      </button>
      <style>{`
        @keyframes bell-swing {
          0%, 100% { transform: rotate(-8deg); }
          50% { transform: rotate(8deg); }
        }
        @keyframes clapper-swing {
          0%, 100% { transform: translateX(-4px); }
          50% { transform: translateX(4px); }
        }
      `}</style>
    </div>
  );
}
