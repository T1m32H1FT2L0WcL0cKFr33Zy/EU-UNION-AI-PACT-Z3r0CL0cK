# RK-026 — 07-lightning-power-button.md

**Typ:** .md · **Umfang:** 2,806 Wörter (~8.0 Seiten) · **Quelle:** EU-UNION-AI-PACT-Z3r0CL0cK-main(4)

---

# ⚡ Lightning Power-Button (Interaktive Komponente)

> Interaktive React/Tailwind-Komponente mit Cyberpunk-Ästhetik, SVG-Electric-Arcs, Partikeln und Web-Audio-Feedback.
> Teil der [GitHub-Dokumentation](README.md) · EU-UNION-AI-PACT

---

## 1. Als visuelles Icon / Emoji im Code & Markdown

Wenn du Blitz-Symbole in Readmes, Pull Requests, UI-Buttons oder Commit-Messages verwenden möchtest:

* **Standard Blitz-Emoji:** `⚡` (`:zap:` in GitHub Markdown)
* **High Voltage Symbol:** `⚠️` oder `⚡`
* **Unicode Flash:** `⚡` (`U+26A1`)

### Beispiel in Markdown / Readme:

```markdown
# ⚡ Fast Engine Module

> PROPRIETARY & PATENTED TECHNOLOGY ⚡

- ⚡ High performance execution
- ⚡ Sub-millisecond response time

```

---

## 2. Visuelle Animation / Effekte (Web UI / Tailwind / CSS)

Wenn dein Repository eine Web-Anwendung oder ein Frontend enthält und du einen echten **visuellen Blitz-Effekt / Flash** (z. B. beim Klick auf einen Button oder beim Laden) einbauen möchtest:

### CSS Lightning Flash Animation (Beispiel):

```css
/* Definiert einen kurzen Aufblitz-Effekt */
@keyframes lightning-flash {
  0% { opacity: 0; background-color: transparent; }
  10% { opacity: 1; background-color: rgba(255, 255, 255, 0.9); }
  20% { opacity: 0.2; background-color: rgba(0, 225, 255, 0.5); }
  30% { opacity: 0.9; background-color: rgba(255, 255, 255, 0.8); }
  100% { opacity: 0; background-color: transparent; }
}

.flash-trigger {
  animation: lightning-flash 0.4s ease-out;
}

```

---

## 3. In GitHub Actions (CI/CD Pipelines)

Wenn du mit "Flash" schnelle Builds oder **Instant-Feedback / Fast-Fail Pipelines** meinst:

```yaml
name: ⚡ Lightning Fast Checks

on: [push, pull_request]

jobs:
  fast-check:
    name: "⚡ Instant Validation"
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: "⚡ Run Flash Linter"
        run: echo "⚡ Fast check executed!"

```

---import React, { useState, useEffect, useRef } from 'react';
import { 
  Zap, 
  Sparkles, 
  Sliders, 
  Volume2, 
  VolumeX, 
  Play, 
  RefreshCw, 
  Check, 
  ShieldCheck, 
  Activity, 
  Cpu, 
  Radio, 
  Flame,
  Info,
  Copy
} from 'lucide-react';

/**
 * Web Audio API synthesizer for procedural electric sound effects
 * No external audio files required!
 */
const playElectricSound = (type = 'zap', volumeMute = false) => {
  if (volumeMute) return;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();

    if (type === 'zap') {
      // Zap / Spark sound
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.15);
      
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } else if (type === 'charge') {
      // Charge up sound
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(150, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.3);
      
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.25, ctx.currentTime + 0.25);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } else if (type === 'overcharge') {
      // Thunderous burst sound
      const bufferSize = ctx.sampleRate * 0.3;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1000, ctx.currentTime);
      filter.Q.setValueAtTime(3, ctx.currentTime);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.4, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);

      whiteNoise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      whiteNoise.start();
      whiteNoise.stop(ctx.currentTime + 0.3);
    }
  } catch (e) {
    // Audio Context not allowed without gesture or unsupported
  }
};

/**
 * Reusable Core Lightning Button Component
 */
const LightningButton = ({
  children = "POWER ACTION",
  variant = "cyberpunk", // 'cyberpunk' | 'voltage' | 'turbo' | 'patent'
  size = "md", // 'sm' | 'md' | 'lg' | 'xl'
  isLoading = false,
  disabled = false,
  soundEnabled = true,
  onClick,
  subtext,
  icon: CustomIcon,
  className = "",
  badge
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [particles, setParticles] = useState([]);
  const [arcs, setArcs] = useState([]);
  const [shockwave, setShockwave] = useState(false);
  const buttonRef = useRef(null);

  // Variant themes config
  const themeConfig = {
    cyberpunk: {
      border: "border-cyan-500/50 hover:border-cyan-400",
      bg: "bg-slate-950/90",
      glowColor: "rgba(6, 182, 212, 0.6)",
      glowColorAlt: "rgba(236, 72, 153, 0.6)",
      text: "text-cyan-300 group-hover:text-cyan-100",
      accentBg: "bg-gradient-to-r from-cyan-500 via-fuchsia-500 to-cyan-500",
      particleColors: ['#06b6d4', '#ec4899', '#3b82f6', '#f43f5e'],
      lightningStroke: "#06b6d4",
      secondaryStroke: "#ec4899"
    },
    voltage: {
      border: "border-amber-500/50 hover:border-amber-400",
      bg: "bg-amber-950/40",
      glowColor: "rgba(245, 158, 11, 0.7)",
      glowColorAlt: "rgba(234, 179, 8, 0.5)",
      text: "text-amber-300 group-hover:text-amber-100",
      accentBg: "bg-gradient-to-r from-amber-500 via-yellow-400 to-orange-500",
      particleColors: ['#f59e0b', '#eab308', '#fb923c', '#ffffff'],
      lightningStroke: "#fbbf24",
      secondaryStroke: "#f97316"
    },
    turbo: {
      border: "border-emerald-500/50 hover:border-emerald-400",
      bg: "bg-emerald-950/40",
      glowColor: "rgba(16, 185, 129, 0.7)",
      glowColorAlt: "rgba(56, 189, 248, 0.6)",
      text: "text-emerald-300 group-hover:text-emerald-100",
      accentBg: "bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-500",
      particleColors: ['#10b981', '#14b8a6', '#38bdf8', '#a7f3d0'],
      lightningStroke: "#34d399",
      secondaryStroke: "#38bdf8"
    },
    patent: {
      border: "border-purple-500/50 hover:border-purple-400",
      bg: "bg-purple-950/40",
      glowColor: "rgba(168, 85, 247, 0.7)",
      glowColorAlt: "rgba(236, 72, 153, 0.6)",
      text: "text-purple-300 group-hover:text-purple-100",
      accentBg: "bg-gradient-to-r from-purple-600 via-indigo-500 to-pink-500",
      particleColors: ['#a855f7', '#c084fc', '#e879f9', '#6366f1'],
      lightningStroke: "#c084fc",
      secondaryStroke: "#e879f9"
    }
  };

  const theme = themeConfig[variant] || themeConfig.cyberpunk;

  // Sizes setup
  const sizeClasses = {
    sm: "px-4 py-2 text-xs rounded-lg gap-2",
    md: "px-6 py-3 text-sm rounded-xl gap-2.5",
    lg: "px-8 py-4 text-base rounded-2xl gap-3",
    xl: "px-10 py-5 text-lg rounded-2xl gap-3.5"
  }[size];

  const iconSizes = {
    sm: 16,
    md: 20,
    lg: 24,
    xl: 28
  }[size];

  // Spawn particle bursts on click
  const createParticles = (e) => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const clickX = e ? e.clientX - rect.left : rect.width / 2;
    const clickY = e ? e.clientY - rect.top : rect.height / 2;

    const newParticles = [];
    const count = 16;

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() * 0.5 - 0.25);
      const speed = 2 + Math.random() * 6;
      const size = 3 + Math.random() * 5;
      const color = theme.particleColors[Math.floor(Math.random() * theme.particleColors.length)];

      newParticles.push({
        id: Math.random(),
        x: clickX,
        y: clickY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size,
        color,
        opacity: 1
      });
    }

    setParticles(newParticles);

    // Trigger electric arcs
    generateElectricArcs();

    // Trigger shockwave ring
    setShockwave(true);
    setTimeout(() => setShockwave(false), 500);
  };

  // Generate randomized zigzag SVG paths for electric arcs
  const generateElectricArcs = () => {
    const newArcs = [];
    const arcCount = 3 + Math.floor(Math.random() * 2);

    for (let i = 0; i < arcCount; i++) {
      // Random starting and ending positions around perimeter
      const startSide = Math.floor(Math.random() * 4);
      let x1 = 0, y1 = 0, x2 = 100, y2 = 100;

      if (startSide === 0) { x1 = Math.random() * 100; y1 = 0; x2 = Math.random() * 100; y2 = 100; }
      else if (startSide === 1) { x1 = 100; y1 = Math.random() * 100; x2 = 0; y2 = Math.random() * 100; }
      else if (startSide === 2) { x1 = Math.random() * 100; y1 = 100; x2 = Math.random() * 100; y2 = 0; }
      else { x1 = 0; y1 = Math.random() * 100; x2 = 100; y2 = Math.random() * 100; }

      // Generate jagged midpoint
      const midX = (x1 + x2) / 2 + (Math.random() * 40 - 20);
      const midY = (y1 + y2) / 2 + (Math.random() * 40 - 20);
      const path = `M ${x1} ${y1} Q ${midX} ${midY} ${x2} ${y2}`;

      newArcs.push({
        id: Math.random(),
        path,
        color: i % 2 === 0 ? theme.lightningStroke : theme.secondaryStroke,
        width: 1.5 + Math.random() * 1.5
      });
    }

    setArcs(newArcs);
    setTimeout(() => setArcs([]), 250);
  };

  // Update particles position frame loop
  useEffect(() => {
    if (particles.length === 0) return;

    const interval = setInterval(() => {
      setParticles((prevParticles) =>
        prevParticles
          .map((p) => ({
            ...p,
            x: p.x + p.vx,
            y: p.y + p.vy,
            opacity: p.opacity - 0.05
          }))
          .filter((p) => p.opacity > 0)
      );
    }, 16);

    return () => clearInterval(interval);
  }, [particles]);

  const handleClick = (e) => {
    if (disabled || isLoading) return;
    setIsPressed(true);
    setTimeout(() => setIsPressed(false), 150);

    createParticles(e);
    playElectricSound('zap', !soundEnabled);

    if (onClick) onClick(e);
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
    playElectricSound('charge', !soundEnabled);
    generateElectricArcs();
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  return (
    <div className="relative inline-block group select-none">
      {/* Outer Pulse Ambient Glow */}
      <div 
        className={`absolute -inset-1.5 rounded-2xl opacity-60 blur-lg transition-all duration-300 pointer-events-none ${
          isHovered ? 'opacity-100 scale-105' : 'opacity-40'
        }`}
        style={{
          background: `radial-gradient(circle, ${theme.glowColor} 0%, ${theme.glowColorAlt} 100%)`
        }}
      />

      {/* Shockwave expanding ring on click */}
      {shockwave && (
        <span 
          className="absolute inset-0 rounded-xl border-2 pointer-events-none animate-ping opacity-75"
          style={{ borderColor: theme.lightningStroke }}
        />
      )}

      {/* Main Interactive Button Element */}
      <button
        ref={buttonRef}
        onClick={handleClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        disabled={disabled || isLoading}
        className={`relative flex items-center justify-center font-bold tracking-wider uppercase transition-all duration-150 transform overflow-hidden cursor-pointer shadow-2xl border backdrop-blur-xl ${sizeClasses} ${theme.border} ${theme.bg} ${theme.text} ${
          isPressed ? 'scale-95 brightness-125' : isHovered ? 'scale-[1.02] -translate-y-0.5' : ''
        } ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
        style={{
          boxShadow: isHovered 
            ? `0 0 25px ${theme.glowColor}, inset 0 0 15px ${theme.glowColorAlt}` 
            : `0 0 10px ${theme.glowColor}`
        }}
      >
        {/* Animated Light Sweep Effect */}
        <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out pointer-events-none" />

        {/* Dynamic Electric Arc Overlay (SVG) */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-10 overflow-visible">
          {arcs.map((arc) => (
            <path
              key={arc.id}
              d={arc.path}
              fill="none"
              stroke={arc.color}
              strokeWidth={arc.width}
              strokeLinecap="round"
              className="animate-pulse"
              style={{
                filter: `drop-shadow(0 0 6px ${arc.color})`
              }}
            />
          ))}
        </svg>

        {/* Burst Particles Container */}
        <div className="absolute inset-0 pointer-events-none z-20 overflow-visible">
          {particles.map((p) => (
            <span
              key={p.id}
              className="absolute rounded-full transform -translate-x-1/2 -translate-y-1/2"
              style={{
                left: `${p.x}px`,
                top: `${p.y}px`,
                width: `${p.size}px`,
                height: `${p.size}px`,
                backgroundColor: p.color,
                opacity: p.opacity,
                boxShadow: `0 0 8px ${p.color}`
              }}
            />
          ))}
        </div>

        {/* Button Content / Icon Slot */}
        <div className="relative z-30 flex items-center gap-2">
          {isLoading ? (
            <RefreshCw className="animate-spin text-cyan-400" size={iconSizes} />
          ) : CustomIcon ? (
            <CustomIcon size={iconSizes} className="transition-transform group-hover:scale-110 group-hover:rotate-6" />
          ) : (
            <Zap 
              size={iconSizes} 
              className={`transition-all duration-300 ${
                isHovered ? 'fill-current scale-125 drop-shadow-[0_0_10px_rgba(255,255,255,0.8)]' : 'fill-none'
              }`} 
            />
          )}

          <div className="flex flex-col text-left">
            <span className="leading-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
              {children}
            </span>
            {subtext && (
              <span className="text-[10px] normal-case tracking-normal opacity-70 font-normal mt-0.5">
                {subtext}
              </span>
            )}
          </div>

          {/* Badge indicator */}
          {badge && (
            <span className="ml-1 px-1.5 py-0.5 text-[9px] font-black rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 uppercase tracking-widest">
              {badge}
            </span>
          )}
        </div>

        {/* Top/Bottom Circuit Tech Edges */}
        <div className="absolute top-0 left-1/4 w-1/2 h-[1px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-50 group-hover:opacity-100 transition-opacity" />
        <div className="absolute bottom-0 right-1/4 w-1/2 h-[1px] bg-gradient-to-r from-transparent via-fuchsia-400 to-transparent opacity-50 group-hover:opacity-100 transition-opacity" />
      </button>
    </div>
  );
};

export default function App() {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [selectedVariant, setSelectedVariant] = useState('cyberpunk');
  const [selectedSize, setSelectedSize] = useState('lg');
  const [actionLog, setActionLog] = useState([
    { id: 1, text: "System initialized. Ready for discharge.", time: "12:00:00" }
  ]);
  const [copiedCode, setCopiedCode] = useState(false);
  const [autoPulse, setAutoPulse] = useState(false);

  // Auto trigger demonstration mode
  useEffect(() => {
    let interval;
    if (autoPulse) {
      interval = setInterval(() => {
        const triggers = ['cyberpunk', 'voltage', 'turbo', 'patent'];
        const randomVariant = triggers[Math.floor(Math.random() * triggers.length)];
        logAction(`Auto Voltage discharge test on [${randomVariant.toUpperCase()}] node.`);
        playElectricSound('zap', !soundEnabled);
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [autoPulse, soundEnabled]);

  const logAction = (msg) => {
    const time = new Date().toLocaleTimeString();
    setActionLog((prev) => [{ id: Date.now(), text: msg, time }, ...prev.slice(0, 7)]);
  };

  const copyComponentCode = () => {
    const codeSnippet = `<LightningButton\n  variant="${selectedVariant}"\n  size="${selectedSize}"\n  soundEnabled={${soundEnabled}}\n  onClick={() => console.log('Power Action!')}\n>\n  POWER ACTION\n</LightningButton>`;
    navigator.clipboard.writeText(codeSnippet);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-cyan-500 selection:text-slate-950 p-4 md:p-8">
      {/* Dynamic Cyber Grid Background */}
      <div 
        className="fixed inset-0 pointer-events-none opacity-20"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(6, 182, 212, 0.1) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(6, 182, 212, 0.1) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px'
        }}
      />

      <div className="max-w-6xl mx-auto space-y-10 relative z-10">
        {/* Header Section */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center justify-center p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                <Zap className="animate-pulse" size={24} />
              </span>
              <h1 className="text-3xl font-black tracking-wider bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-fuchsia-400 to-amber-400">
                POWER ACTION BUTTON
              </h1>
            </div>
            <p className="text-slate-400 text-sm mt-1">
              Production-ready React & Tailwind CSS Animated Lightning Button with Synth WebAudio & Particle FX
            </p>
          </div>

          {/* Master Sound & Settings Control */}
          <div className="flex items-center gap-3 bg-slate-900/80 backdrop-blur p-2 rounded-xl border border-slate-800">
            <button
              onClick={() => {
                setSoundEnabled(!soundEnabled);
                logAction(`Audio FX ${!soundEnabled ? 'Enabled' : 'Disabled'}`);
              }}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                soundEnabled 
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' 
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
              {soundEnabled ? 'Audio FX ON' : 'Audio FX MUTED'}
            </button>

            <button
              onClick={() => setAutoPulse(!autoPulse)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                autoPulse 
                  ? 'bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/40' 
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              <Activity size={16} className={autoPulse ? 'animate-bounce' : ''} />
              {autoPulse ? 'Demo Loop ACTIVE' : 'Auto Pulse'}
            </button>
          </div>
        </header>

        {/* Primary Interactive Playground */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Stage Display */}
          <div className="lg:col-span-2 bg-slate-900/50 rounded-2xl border border-slate-800/80 p-8 flex flex-col items-center justify-center min-h-[360px] relative overflow-hidden backdrop-blur-sm group">
            <div className="absolute top-4 left-4 flex items-center gap-2 text-xs font-mono text-slate-400">
              <Radio size={14} className="text-emerald-400 animate-pulse" />
              <span>LIVE PREVIEW STAGE</span>
            </div>

            {/* Stage Center Piece */}
            <div className="my-auto py-8">
              <LightningButton
                variant={selectedVariant}
                size={selectedSize}
                soundEnabled={soundEnabled}
                onClick={() => logAction(`Discharged ${selectedVariant.toUpperCase()} node [${selectedSize.toUpperCase()}]`)}
                subtext="Click to trigger high-voltage discharge"
                badge="v2.4"
              >
                POWER ACTION
              </LightningButton>
            </div>

            {/* Quick Action Code Exporter */}
            <div className="w-full flex justify-between items-center text-xs text-slate-500 pt-4 border-t border-slate-800/60">
              <span>Preset: <strong className="text-cyan-400">{selectedVariant}</strong></span>
              <button
                onClick={copyComponentCode}
                className="flex items-center gap-1.5 px-3 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              >
                {copiedCode ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                {copiedCode ? 'Copied JSX!' : 'Copy Code Snippet'}
              </button>
            </div>
          </div>

          {/* Configuration Panel */}
          <div className="bg-slate-900/50 rounded-2xl border border-slate-800/80 p-6 flex flex-col justify-between space-y-6">
            <div>
              <h3 className="text-sm font-bold tracking-wider text-slate-300 uppercase flex items-center gap-2 mb-4">
                <Sliders size={16} className="text-cyan-400" />
                Customization Controls
              </h3>

              {/* Variant Selector */}
              <div className="space-y-2 mb-6">
                <label className="text-xs text-slate-400 font-medium">Theme Style / Variant</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'cyberpunk', name: 'Cyber Neon', color: 'border-cyan-500' },
                    { id: 'voltage', name: 'Supercharge', color: 'border-amber-500' },
                    { id: 'turbo', name: 'Turbo Green', color: 'border-emerald-500' },
                    { id: 'patent', name: 'Patent Core', color: 'border-purple-500' }
                  ].map((v) => (
                    <button
                      key={v.id}
                      onClick={() => setSelectedVariant(v.id)}
                      className={`p-2.5 rounded-xl text-xs font-semibold border text-left transition-all ${
                        selectedVariant === v.id
                          ? `${v.color} bg-slate-800 text-white shadow-lg`
                          : 'border-slate-800 bg-slate-950/40 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      {v.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Size Selector */}
              <div className="space-y-2">
                <label className="text-xs text-slate-400 font-medium">Button Scale</label>
                <div className="grid grid-cols-4 gap-2">
                  {['sm', 'md', 'lg', 'xl'].map((sz) => (
                    <button
                      key={sz}
                      onClick={() => setSelectedSize(sz)}
                      className={`py-2 rounded-lg text-xs font-bold uppercase transition-all ${
                        selectedSize === sz
                          ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                          : 'bg-slate-800/60 text-slate-400 hover:bg-slate-800'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Live Terminal Activity Log */}
            <div className="bg-slate-950 rounded-xl p-3 border border-slate-800/80 font-mono text-[11px] space-y-1">
              <div className="text-slate-500 flex justify-between border-b border-slate-800/60 pb-1 mb-1">
                <span>SYSTEM DISCHARGE LOG</span>
                <span className="text-cyan-500">LIVE</span>
              </div>
              <div className="h-28 overflow-y-auto space-y-1 scrollbar-thin">
                {actionLog.map((log) => (
                  <div key={log.id} className="text-slate-400 flex gap-2">
                    <span className="text-slate-600">[{log.time}]</span>
                    <span className="text-cyan-300">{log.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {}
        {/* Showcase Gallery of Preset Variants */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="text-fuchsia-400" size={20} />
            <h2 className="text-xl font-bold tracking-wide">Variant Matrix Gallery</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Cyberpunk Neon Variant */}
            <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80 flex flex-col items-center justify-between gap-6 hover:border-cyan-500/30 transition-colors">
              <div className="text-center space-y-1">
                <h4 className="text-sm font-bold text-cyan-300">Cyberpunk Neon Pulse</h4>
                <p className="text-xs text-slate-400">Cyan & Magenta particle arcs</p>
              </div>

              <LightningButton
                variant="cyberpunk"
                size="md"
                soundEnabled={soundEnabled}
                onClick={() => logAction("Gallery: Cyberpunk Triggered")}
              >
                CYBER PULSE
              </LightningButton>

              <span className="text-[10px] font-mono text-slate-500 bg-slate-950 px-2 py-1 rounded">variant="cyberpunk"</span>
            </div>

            {/* Supercharged Voltage Variant */}
            <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80 flex flex-col items-center justify-between gap-6 hover:border-amber-500/30 transition-colors">
              <div className="text-center space-y-1">
                <h4 className="text-sm font-bold text-amber-300">Supercharged Voltage</h4>
                <p className="text-xs text-slate-400">High-voltage golden sparks</p>
              </div>

              <LightningButton
                variant="voltage"
                size="md"
                soundEnabled={soundEnabled}
                icon={Flame}
                onClick={() => logAction("Gallery: Voltage Triggered")}
              >
                OVERCHARGE
              </LightningButton>

              <span className="text-[10px] font-mono text-slate-500 bg-slate-950 px-2 py-1 rounded">variant="voltage"</span>
            </div>

            {/* Turbo Speed Variant */}
            <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80 flex flex-col items-center justify-between gap-6 hover:border-emerald-500/30 transition-colors">
              <div className="text-center space-y-1">
                <h4 className="text-sm font-bold text-emerald-300">High-Speed Turbo</h4>
                <p className="text-xs text-slate-400">Emerald energy release</p>
              </div>

              <LightningButton
                variant="turbo"
                size="md"
                soundEnabled={soundEnabled}
                icon={Activity}
                onClick={() => logAction("Gallery: Turbo Triggered")}
              >
                TURBO RELEASE
              </LightningButton>

              <span className="text-[10px] font-mono text-slate-500 bg-slate-950 px-2 py-1 rounded">variant="turbo"</span>
            </div>

            {/* Patent Core Variant */}
            <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80 flex flex-col items-center justify-between gap-6 hover:border-purple-500/30 transition-colors">
              <div className="text-center space-y-1">
                <h4 className="text-sm font-bold text-purple-300">Patent-Protected Core</h4>
                <p className="text-xs text-slate-400">Deep purple plasma discharge</p>
              </div>

              <LightningButton
                variant="patent"
                size="md"
                soundEnabled={soundEnabled}
                icon={ShieldCheck}
                onClick={() => logAction("Gallery: Patent Core Triggered")}
              >
                CORE SHIELD
              </LightningButton>

              <span className="text-[10px] font-mono text-slate-500 bg-slate-950 px-2 py-1 rounded">variant="patent"</span>
            </div>
          </div>
        </section>

        {/* Feature Documentation Grid */}
        <footer className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-6 border-t border-slate-800/80 text-xs text-slate-400">
          <div className="flex gap-3 items-start bg-slate-900/30 p-4 rounded-xl">
            <Cpu className="text-cyan-400 shrink-0 mt-0.5" size={18} />
            <div>
              <strong className="text-slate-200 block mb-0.5">Zero External Assets</strong>
              Procedural Web Audio API sound generator and inline vector graphics for instant zero-latency loading.
            </div>
          </div>

          <div className="flex gap-3 items-start bg-slate-900/30 p-4 rounded-xl">
            <Zap className="text-amber-400 shrink-0 mt-0.5" size={18} />
            <div>
              <strong className="text-slate-200 block mb-0.5">Realtime Particles & Arcs</strong>
              Dynamic physics-driven burst particles and randomized SVG arc generation on hover/click.
            </div>
          </div>

          <div className="flex gap-3 items-start bg-slate-900/30 p-4 rounded-xl">
            <Info className="text-purple-400 shrink-0 mt-0.5" size={18} />
            <div>
              <strong className="text-slate-200 block mb-0.5">Fully Customizable Props</strong>
              Support for custom sizing, variants, custom icons, subtext, badges, and click handlers.
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}I will now generate a complete, interactive React component for an animated Lightning ("⚡ Power Action") Button featuring cyberpunk aesthetic, SVG electric arcs, customizable particle effects, audio synthesizer feedback, and a gallery of distinct button variants.

Ich habe dir eine voll funktionsfähige, interaktive React- und Tailwind CSS-Komponente für den **"⚡ Power Action" Blitz-Button** zusammengestellt.


---
*RK-026 · Teil V · Beginn S. 1164*
