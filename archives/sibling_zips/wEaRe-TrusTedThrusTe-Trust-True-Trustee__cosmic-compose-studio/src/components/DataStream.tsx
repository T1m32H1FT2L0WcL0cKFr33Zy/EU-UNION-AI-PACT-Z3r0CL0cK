import { useMemo, useState, useEffect } from "react";

function seeded(seed: number) {
  return () => {
    seed = (seed * 16807 + 0) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

export function DataStream() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const columns = useMemo(() => {
    const chars = "01アイウエオカキクケコ█▓▒░★◆◇●";
    const rng = seeded(777);
    return Array.from({ length: 20 }, (_, i) => ({
      id: i,
      left: (i / 20) * 100 + rng() * 3,
      delay: rng() * 10,
      duration: 4 + rng() * 6,
      text: Array.from({ length: 12 }, () => chars[Math.floor(rng() * chars.length)]).join("\n"),
    }));
  }, []);

  if (!mounted) return <div className="pointer-events-none fixed inset-0 z-[1] overflow-hidden opacity-20" />;

  return (
    <div className="pointer-events-none fixed inset-0 z-[1] overflow-hidden opacity-20">
      {columns.map((c) => (
        <pre
          key={c.id}
          className="absolute text-[8px] leading-[10px] font-mono text-gold"
          style={{
            left: `${c.left}%`,
            top: 0,
            animation: `datastream ${c.duration}s ${c.delay}s linear infinite`,
            textShadow: "0 0 6px var(--gold)",
          }}
        >
          {c.text}
        </pre>
      ))}
    </div>
  );
}