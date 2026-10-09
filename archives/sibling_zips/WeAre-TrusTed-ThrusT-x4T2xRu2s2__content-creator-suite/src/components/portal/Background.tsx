import React, { useMemo } from "react";

const Background: React.FC = () => {
  const stars = useMemo(
    () =>
      Array.from({ length: 100 }).map(() => ({
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
        size: `${Math.random() * 2 + 1}px`,
        duration: `${Math.random() * 3 + 2}s`,
        delay: `${Math.random() * 5}s`,
      })),
    []
  );

  const raindrops = useMemo(
    () =>
      Array.from({ length: 30 }).map(() => ({
        left: `${Math.random() * 100}%`,
        width: `${Math.random() * 4 + 2}px`,
        height: `${Math.random() * 10 + 5}px`,
        duration: `${Math.random() * 4 + 3}s`,
        delay: `${Math.random() * 8}s`,
        opacity: Math.random() * 0.5 + 0.2,
      })),
    []
  );

  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-background">
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at center, #004080 0%, #002a4d 100%)",
        }}
      />
      <div className="absolute inset-0 pointer-events-none">
        {stars.map((s, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-gold"
            style={{
              left: s.left,
              top: s.top,
              width: s.size,
              height: s.size,
              boxShadow: `0 0 ${parseFloat(s.size) * 2}px var(--color-gold)`,
              animation: `star-twinkle ${s.duration} ease-in-out ${s.delay} infinite`,
            }}
          />
        ))}
      </div>
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {raindrops.map((d, i) => (
          <div
            key={i}
            className="absolute rounded-full"
            style={{
              left: d.left,
              top: "-20px",
              width: d.width,
              height: d.height,
              background: `linear-gradient(transparent, rgba(100,200,255,${d.opacity}), transparent)`,
              animation: `rain-fall ${d.duration} linear ${d.delay} infinite`,
            }}
          />
        ))}
      </div>
      <div className="absolute inset-0 pointer-events-none">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="absolute rounded-full"
            style={{
              left: `${Math.random() * 80 + 10}%`,
              top: `${Math.random() * 80 + 10}%`,
              width: `${Math.random() * 200 + 100}px`,
              height: `${Math.random() * 200 + 100}px`,
              background:
                "radial-gradient(circle, rgba(255,255,255,0.4) 0%, transparent 70%)",
              animation: `flash-pulse ${Math.random() * 4 + 4}s ease-in-out ${Math.random() * 10}s infinite`,
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default Background;
