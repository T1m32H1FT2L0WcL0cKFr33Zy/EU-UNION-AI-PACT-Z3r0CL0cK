type Props = { size?: number; withLightning?: boolean };

function Bell({ side }: { side: "left" | "right" }) {
  return (
    <svg
      viewBox="0 0 200 260"
      className={side === "left" ? "bell-left" : "bell-right"}
      style={{ width: "100%", height: "auto" }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`bell-grad-${side}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="oklch(0.95 0.08 85)" />
          <stop offset="50%" stopColor="oklch(0.82 0.13 85)" />
          <stop offset="100%" stopColor="oklch(0.55 0.10 80)" />
        </linearGradient>
        <radialGradient id={`bell-aura-${side}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="oklch(0.95 0.08 85 / 0.6)" />
          <stop offset="100%" stopColor="oklch(0.95 0.08 85 / 0)" />
        </radialGradient>
      </defs>

      {/* Aura */}
      <circle cx="100" cy="130" r="110" fill={`url(#bell-aura-${side})`} className="aura-pulse" />

      {/* Suspension cord */}
      <line x1="100" y1="0" x2="100" y2="20" stroke="oklch(0.82 0.13 85 / 0.7)" strokeWidth="1.5" />
      {/* Crown ring */}
      <circle cx="100" cy="22" r="8" fill="none" stroke={`url(#bell-grad-${side})`} strokeWidth="3" />

      {/* Bell body */}
      <path
        d="M 100 30 C 60 30 40 90 35 175 L 165 175 C 160 90 140 30 100 30 Z"
        fill={`url(#bell-grad-${side})`}
        stroke="oklch(0.55 0.10 80)"
        strokeWidth="1.5"
      />
      {/* Lip */}
      <ellipse cx="100" cy="178" rx="68" ry="10" fill="oklch(0.55 0.10 80)" />
      <ellipse cx="100" cy="176" rx="68" ry="6" fill={`url(#bell-grad-${side})`} />

      {/* Ornament rings */}
      <path d="M 50 110 Q 100 118 150 110" stroke="oklch(0.55 0.10 80 / 0.6)" strokeWidth="0.8" fill="none" />
      <path d="M 45 140 Q 100 148 155 140" stroke="oklch(0.55 0.10 80 / 0.6)" strokeWidth="0.8" fill="none" />

      {/* Engraved cross/star */}
      <g opacity="0.55" stroke="oklch(0.40 0.08 80)" strokeWidth="1.2" fill="none">
        <line x1="100" y1="80" x2="100" y2="130" />
        <line x1="80" y1="105" x2="120" y2="105" />
        <circle cx="100" cy="105" r="10" />
      </g>

      {/* Clapper */}
      <line x1="100" y1="140" x2="100" y2="195" stroke="oklch(0.40 0.08 80)" strokeWidth="2" />
      <circle cx="100" cy="200" r="8" fill={`url(#bell-grad-${side})`} stroke="oklch(0.40 0.08 80)" strokeWidth="1" />

      {/* Inner shadow for dimension */}
      <path
        d="M 100 30 C 80 30 65 85 60 170 L 75 170 C 78 90 90 32 100 32 Z"
        fill="oklch(1 0 0 / 0.15)"
      />
    </svg>
  );
}

function LightningBolt({ delay = 0 }: { delay?: number }) {
  return (
    <svg
      viewBox="0 0 80 200"
      className="lightning"
      style={{
        position: "absolute",
        top: "-20%",
        left: "50%",
        transform: "translateX(-50%)",
        width: 80,
        height: 200,
        animationDelay: `${delay}s`,
      }}
      aria-hidden="true"
    >
      <path
        d="M 45 0 L 25 90 L 50 90 L 20 200 L 50 100 L 28 100 L 55 0 Z"
        fill="oklch(0.95 0.08 85)"
        stroke="oklch(0.82 0.13 85)"
        strokeWidth="1"
      />
    </svg>
  );
}

export function TwinBells({ size = 280, withLightning = true }: Props) {
  return (
    <div
      className="relative mx-auto flex items-start justify-center gap-8 md:gap-16"
      style={{ maxWidth: size * 2.5 }}
    >
      {withLightning && (
        <>
          <LightningBolt delay={0} />
          <div style={{ position: "absolute", top: "-15%", left: "30%" }}>
            <LightningBolt delay={4} />
          </div>
          <div style={{ position: "absolute", top: "-15%", left: "70%" }}>
            <LightningBolt delay={7} />
          </div>
        </>
      )}
      <div style={{ width: size }}>
        <Bell side="left" />
      </div>
      <div style={{ width: size }}>
        <Bell side="right" />
      </div>
    </div>
  );
}
