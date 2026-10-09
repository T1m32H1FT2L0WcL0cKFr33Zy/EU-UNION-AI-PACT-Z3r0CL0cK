import { useMemo, useState, useEffect } from "react";

function seeded(seed: number) {
  return () => {
    seed = (seed * 16807 + 0) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

export function RainPearls() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const drops = useMemo(() => {
    const rng = seeded(123);
    return Array.from({ length: 30 }, (_, i) => ({
      id: i,
      left: rng() * 100,
      delay: rng() * 8,
      duration: 3 + rng() * 4,
      size: 2 + rng() * 4,
      opacity: 0.2 + rng() * 0.5,
    }));
  }, []);

  if (!mounted) return <div className="pointer-events-none fixed inset-0 z-[1] overflow-hidden" />;

  return (
    <div className="pointer-events-none fixed inset-0 z-[1] overflow-hidden">
      {drops.map((d) => (
        <div
          key={d.id}
          className="absolute rounded-full"
          style={{
            left: `${d.left}%`,
            top: "-10px",
            width: d.size,
            height: d.size * 3,
            background: `linear-gradient(180deg, transparent, rgba(100,200,255,${d.opacity}), transparent)`,
            animation: `rain-fall ${d.duration}s ${d.delay}s linear infinite`,
          }}
        />
      ))}
    </div>
  );
}