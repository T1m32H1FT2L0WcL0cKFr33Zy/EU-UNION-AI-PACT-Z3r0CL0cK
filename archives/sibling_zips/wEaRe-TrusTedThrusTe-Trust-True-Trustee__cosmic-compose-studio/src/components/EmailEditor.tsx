import { useState } from "react";

export function EmailEditor() {
  const [text, setText] = useState("");

  return (
    <div className="relative w-full max-w-[600px] mx-auto mb-6">
      {/* Rainbow glow border SVG */}
      <svg
        className="absolute -inset-1 z-0 pointer-events-none"
        viewBox="0 0 602 302"
        fill="none"
        preserveAspectRatio="none"
        style={{ width: "calc(100% + 8px)", height: "calc(100% + 8px)", left: -4, top: -4 }}
      >
        <defs>
          <linearGradient id="rainbow-border" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ff0000">
              <animate attributeName="stop-color" values="#ff0000;#ffbb00;#00ff00;#00ffff;#0055ff;#aa00ff;#ff0000" dur="5s" repeatCount="indefinite" />
            </stop>
            <stop offset="33%" stopColor="#00ff00">
              <animate attributeName="stop-color" values="#00ff00;#00ffff;#0055ff;#aa00ff;#ff0000;#ffbb00;#00ff00" dur="5s" repeatCount="indefinite" />
            </stop>
            <stop offset="66%" stopColor="#0055ff">
              <animate attributeName="stop-color" values="#0055ff;#aa00ff;#ff0000;#ffbb00;#00ff00;#00ffff;#0055ff" dur="5s" repeatCount="indefinite" />
            </stop>
            <stop offset="100%" stopColor="#aa00ff">
              <animate attributeName="stop-color" values="#aa00ff;#ff0000;#ffbb00;#00ff00;#00ffff;#0055ff;#aa00ff" dur="5s" repeatCount="indefinite" />
            </stop>
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <rect x="2" y="2" width="598" height="298" rx="12" ry="12" stroke="url(#rainbow-border)" strokeWidth="2" fill="none" filter="url(#glow)" />
      </svg>

      {/* Corner stars */}
      {[
        { top: -8, left: -8 },
        { top: -8, right: -8 },
        { bottom: -8, left: -8 },
        { bottom: -8, right: -8 },
      ].map((pos, i) => (
        <span
          key={i}
          className="absolute z-10 text-gold text-sm"
          style={{
            ...pos,
            filter: "drop-shadow(0 0 6px var(--gold))",
            animation: `star-twinkle ${2 + i * 0.5}s ${i * 0.3}s ease-in-out infinite`,
          }}
        >
          ★
        </span>
      ))}

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Schreibe deinen E-Mail Text hier..."
        className="relative z-[1] w-full min-h-[200px] p-5 rounded-xl bg-editor-bg text-foreground border border-editor-border font-mono text-sm leading-relaxed placeholder:text-muted-foreground resize-y focus:outline-none focus:ring-2 focus:ring-gold/40 backdrop-blur-sm"
        style={{
          textShadow: "0 0 1px rgba(255,255,255,0.1)",
        }}
      />

      {/* Datastring decorations along sides */}
      <div className="absolute -left-6 top-0 bottom-0 w-4 overflow-hidden pointer-events-none opacity-30 z-0">
        {Array.from({ length: 8 }, (_, i) => (
          <span
            key={i}
            className="block text-[6px] font-mono text-gold"
            style={{
              animation: `star-twinkle ${2 + i * 0.4}s ${i * 0.5}s ease-in-out infinite`,
            }}
          >
            {["01", "██", "▓▒", "★◆", "10", "░█", "◇●", "11"][i]}
          </span>
        ))}
      </div>
      <div className="absolute -right-6 top-0 bottom-0 w-4 overflow-hidden pointer-events-none opacity-30 z-0">
        {Array.from({ length: 8 }, (_, i) => (
          <span
            key={i}
            className="block text-[6px] font-mono text-gold text-right"
            style={{
              animation: `star-twinkle ${2.5 + i * 0.3}s ${i * 0.7}s ease-in-out infinite`,
            }}
          >
            {["▒░", "◆◇", "██", "01", "●★", "11", "▓█", "00"][i]}
          </span>
        ))}
      </div>
    </div>
  );
}