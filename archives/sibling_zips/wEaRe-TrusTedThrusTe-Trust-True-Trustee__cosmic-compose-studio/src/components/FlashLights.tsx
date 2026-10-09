import { useMemo, useState, useEffect } from "react";

function seeded(seed: number) {
  return () => {
    seed = (seed * 16807 + 0) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

export function FlashLights() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const flashes = useMemo(() => {
    const rng = seeded(999);
    return Array.from({ length: 5 }, (_, i) => ({
      id: i,
      left: 10 + rng() * 80,
      top: 10 + rng() * 80,
      delay: rng() * 12,
      duration: 4 + rng() * 4,
      size: 100 + rng() * 200,
    }));
  }, []);

  if (!mounted) return <div className="pointer-events-none fixed inset-0 z-[2] overflow-hidden" />;

  return (
    <div className="pointer-events-none fixed inset-0 z-[2] overflow-hidden">
      {flashes.map((f) => (
        <div
          key={f.id}
          className="absolute rounded-full"
          style={{
            left: `${f.left}%`,
            top: `${f.top}%`,
            width: f.size,
            height: f.size,
            background: "radial-gradient(circle, rgba(255,255,255,0.6) 0%, transparent 70%)",
            animation: `flash-pulse ${f.duration}s ${f.delay}s ease-in-out infinite`,
          }}
        />
      ))}
    </div>
  );
}