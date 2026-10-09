/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  Shield,
  Cpu,
  Target,
  Layers,
  DollarSign,
  Terminal,
  Globe,
  User,
  Check,
  Flame,
  Clipboard,
  ExternalLink,
  RefreshCw,
  Star,
  ArrowRight,
  X,
  Heart,
  ChevronRight,
  Info,
  Calendar,
  Lock,
  Compass,
  FileText
} from 'lucide-react';

import {
  LEGAL_CREDENTIALS,
  STRATEGIC_PARTNERS,
  COUNTRIES,
  CONTRACT_LAYERS,
  DEPLOYMENT_BUDGET,
  INTEGRATION_TARGETS,
  MARKET_SEGMENTS,
  SPONSOR_TIERS,
  SponsorTier,
  LayerSpec
} from './types';

export default function App() {
  // System interactive states
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedLayer, setSelectedLayer] = useState<LayerSpec | null>(null);
  const [selectedTier, setSelectedTier] = useState<SponsorTier | null>(null);
  
  // Zeption Capacity Simulator States
  const [baseAssetFloor, setBaseAssetFloor] = useState<number>(6900);
  const [structureComplexity, setStructureComplexity] = useState<number>(777);
  const [onboardingScale, setOnboardingScale] = useState<number>(10); // in Millions
  
  // Sincere sponsor confirmation flow state
  const [showSponsorModal, setShowSponsorModal] = useState<boolean>(false);
  const [sponsorName, setSponsorName] = useState<string>('');
  const [sponsorEmail, setSponsorEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);

  // Time metrics states
  const [deTime, setDeTime] = useState<string>('');
  const [estTime, setEstTime] = useState<string>('');

  useEffect(() => {
    const updateClocks = () => {
      const now = new Date();
      // Berlin/Frankfurt Time
      setDeTime(now.toLocaleTimeString('de-DE', { timeZone: 'Europe/Berlin', hour12: false }));
      // New York Time
      setEstTime(now.toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour12: false }));
    };
    updateClocks();
    const interval = setInterval(updateClocks, 1000);
    return () => clearInterval(interval);
  }, []);

  // Copy to clipboard handler
  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => {
      setCopiedId(null);
    }, 2000);
  };

  // Safe helper calculation for simulator
  const calculatedTotalDerivativesMap = (baseAssetFloor * structureComplexity * onboardingScale * 777000).toLocaleString();

  // Custom visual badge selector
  const getAccentClass = (accent: string) => {
    switch (accent) {
      case 'gold': return {
        text: 'text-amber-400',
        bg: 'bg-amber-500/10',
        border: 'border-amber-400/30',
        glass: 'glass-panel-gold',
        glow: 'shadow-[0_0_15px_rgba(245,158,11,0.2)]',
        btn: 'bg-amber-500 hover:bg-amber-600'
      };
      case 'blue': return {
        text: 'text-blue-400',
        bg: 'bg-blue-500/10',
        border: 'border-blue-400/30',
        glass: 'glass-panel-blue',
        glow: 'shadow-[0_0_15px_rgba(59,130,246,0.2)]',
        btn: 'bg-blue-600 hover:bg-blue-700'
      };
      case 'pink': return {
        text: 'text-pink-400',
        bg: 'bg-pink-500/10',
        border: 'border-pink-400/30',
        glass: 'glass-panel-pink',
        glow: 'shadow-[0_0_15px_rgba(236,72,153,0.2)]',
        btn: 'bg-pink-600 hover:bg-pink-700'
      };
      case 'silver': return {
        text: 'text-slate-300',
        bg: 'bg-slate-500/10',
        border: 'border-slate-300/30',
        glass: 'glass-panel-silver',
        glow: 'shadow-[0_0_15px_rgba(203,213,225,0.2)]',
        btn: 'bg-slate-300 text-slate-900 hover:bg-slate-400'
      };
      case 'bronze': return {
        text: 'text-amber-700',
        bg: 'bg-amber-900/20',
        border: 'border-amber-700/30',
        glass: 'glass-panel-bronze',
        glow: 'shadow-[0_0_15px_rgba(217,119,6,0.15)]',
        btn: 'bg-amber-700 hover:bg-amber-800'
      };
      default: return {
        text: 'text-white',
        bg: 'bg-white/10',
        border: 'border-white/20',
        glass: 'glass-panel-base',
        glow: 'shadow-lg',
        btn: 'bg-white text-black hover:bg-white/90'
      };
    }
  };

  return (
    <div id="hnoss-portal-root" className="min-h-screen bg-bg-deep text-slate-200 font-sans selection:bg-amber-500/30 selection:text-white overflow-x-hidden relative grid-lens">
      
      {/* Immersive Atmospheric Glowing Halos */}
      <div className="absolute top-0 left-0 w-full h-[120vh] overflow-hidden pointer-events-none z-0">
        {/* Gold & Blue Northern Lights */}
        <div className="absolute w-[500px] h-[500px] rounded-full bg-amber-500/10 blur-[130px] -top-96 -left-48 animate-aurora" />
        <div className="absolute w-[600px] h-[600px] rounded-full bg-blue-600/10 blur-[140px] top-40 -right-96 animate-aurora" style={{ animationDelay: '-5s' }} />
        {/* Center Sparkle Prism Halo */}
        <div className="absolute w-[800px] h-[800px] rounded-full bg-gradient-to-tr from-pink-500/5 via-amber-500/5 to-blue-500/5 blur-[160px] top-[30vh] left-[20%] animate-aurora" style={{ animationDelay: '-12s' }} />
      </div>

      {/* Floating Network Clocks Header */}
      <header id="hnoss-global-ticker" className="w-full h-12 bg-slate-950/80 backdrop-blur-md border-b border-white/5 relative z-50 flex items-center justify-between px-6 text-xs font-mono tracking-wider">
        <div className="flex items-center gap-3">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="text-slate-400">HNOSS-NET STATE:</span>
          <span className="text-emerald-400 font-medium">BASE-SEPOLIA COMPLIANT SECURE</span>
        </div>
        
        {/* Core Global Clocks representing German high precision engineering and US capital scaling */}
        <div className="hidden md:flex items-center gap-6 text-slate-400">
          <div className="flex items-center gap-2">
            <span className="text-slate-500">GERMAN SECURE CORE (CET):</span>
            <span className="text-amber-400 font-bold tracking-normal">{deTime || '11:53:35'}</span>
          </div>
          <span className="text-slate-700">|</span>
          <div className="flex items-center gap-2">
            <span className="text-slate-500">US PARTNER NODE (EST):</span>
            <span className="text-blue-400 font-bold tracking-normal">{estTime || '05:53:35'}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 font-display uppercase tracking-widest text-[10px] text-amber-500">
          <Shield className="h-3 w-3" />
          <span>Institutional Trust Shield</span>
        </div>
      </header>

      {/* Core Page Layout Wrapper */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative z-10">

        {/* SECTION 1: HERO CONTAINER WITH REFLECTION & DANIEL'S 15 ALIGNMENT STARS */}
        <section id="hero-sec" className="text-center pt-8 pb-16 relative">
          
          {/* Institutional Confidential Chip */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-amber-600/30 text-[10px] font-mono tracking-widest text-amber-400 uppercase mb-8 shadow-inner">
            <Lock className="h-3 w-3" />
            <span>Classified: Institutional Grant Committee Review</span>
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400"></span>
            <span>Version: v1.0 2026</span>
          </div>

          {/* Majestic Arcs of 15 Gold Alignment Stars from HolyThreeKings */}
          <div className="flex justify-center gap-1.5 mb-6 text-amber-400/80">
            {Array.from({ length: 15 }).map((_, index) => (
              <Star key={index} className={`h-3 w-3 fill-amber-400/30 ${index === 7 ? 'scale-150 text-amber-400 fill-amber-400' : ''}`} />
            ))}
          </div>

          {/* Main Title Core with Shimmer Prism Gradient */}
          <h1 className="text-4xl sm:text-6xl md:text-7xl font-bold font-display uppercase leading-tight tracking-tight mb-4">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-pink-400 to-blue-500 tracking-wide">
              HNOSS CORP.
            </span>
            <br />
            <span className="text-white drop-shadow-[0_0_30px_rgba(255,255,255,0.1)]">
              ZEPTION OMNI-MATRIX 777
            </span>
          </h1>

          {/* Subtitle description */}
          <p className="max-w-3xl mx-auto text-base sm:text-xl text-slate-300 font-sans font-light leading-relaxed mb-10 px-4">
            Enterprise-Grade Digital Asset Infrastructure with modular multi-derivatives scaling matrices. Powered by a patented Cross-Multiplication Computational framework, offering strategic foundations sovereign capital integration.
          </p>

          {/* Majestic Call to Actions with Glass crystal Trigger Hover Overlay */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto px-4">
            <a
              href="#sponsorship-sec"
              className="w-full sm:w-auto px-8 py-4 rounded-xl text-sm font-semibold tracking-wider font-display uppercase bg-gradient-to-r from-amber-500 via-pink-500 to-blue-600 hover:from-amber-600 hover:to-blue-700 text-white shadow-xl shadow-amber-500/10 transform transition duration-300 hover:scale-105 active:scale-95 flex items-center justify-center gap-2 crystal-trigger cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              <span>Sponsor the Enterprise Matrix</span>
            </a>
            
            <a
              href="#whitepaper-sec"
              className="w-full sm:w-auto px-8 py-4 rounded-xl text-sm font-semibold tracking-wider font-display uppercase glass-panel-base border border-white/10 hover:border-white/20 text-slate-300 hover:text-white transform transition duration-300 hover:bg-white/5 active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
            >
              <FileText className="h-4 w-4" />
              <span>Explore White Paper</span>
            </a>
          </div>

          {/* Authentic Spiegelung Layout (Reflections Layer) directly beneath critical action panel */}
          <div className="hidden md:block select-none relative h-20 overflow-hidden w-full max-w-2xl mx-auto mt-6 opacity-30 reflect-glow pointer-events-none">
            <div className="scale-y-[-0.6] origin-top translate-y-4 filter blur-[2px] pointer-events-none">
              <div className="flex justify-center gap-1.5 mb-2 text-amber-500/40">
                {Array.from({ length: 15 }).map((_, i) => (
                  <Star key={i} className="h-2 w-2" />
                ))}
              </div>
              <h2 className="text-xl font-bold font-display uppercase text-slate-600">HNOSS CORP.</h2>
            </div>
          </div>
        </section>

        {/* SECTION 2: GLOBAL STRATEGIC TRUST BAR WITH FLAG CARDS */}
        <section id="trust-bar" className="mb-20">
          <div className="glass-panel-base rounded-2xl p-6 border border-white/5 relative overflow-hidden crystal-trigger">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-500 via-white/50 to-blue-500 pointer-events-none" />
            
            {/* Header Authority Row */}
            <h3 className="text-center text-[10px] uppercase tracking-widest font-mono text-amber-400 mb-6 flex items-center justify-center gap-2">
              <Globe className="h-3 w-3 animate-pulse" />
              <span>Sovereign Security Framework Consensus & Corporate Alignment Networks</span>
            </h3>

            {/* Organizations chips */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {STRATEGIC_PARTNERS.map((partner, idx) => (
                <div key={idx} className="flex flex-col p-3 rounded-lg bg-slate-950/50 border border-white/5 text-center transition hover:border-white/15">
                  <span className="text-xs text-slate-400 font-mono text-[10px] uppercase text-white/40 mb-1">{partner.badge}</span>
                  <span className="text-xs sm:text-xs font-semibold text-slate-200">{partner.name}</span>
                </div>
              ))}
            </div>

            {/* National Cooperation Flags row */}
            <div className="border-t border-white/5 pt-6 text-center">
              <span className="text-[9px] uppercase tracking-wider font-mono text-slate-500 block mb-4">
                Regulated Security Standards Compliance Jurisdiction Alliances:
              </span>
              <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
                {COUNTRIES.map((cty, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-md bg-slate-900 border border-white/5 text-[10px] font-mono font-medium text-slate-400 flex items-center gap-1.5 hover:text-white hover:border-white/15 duration-200"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500/80"></span>
                    <span>{cty.code}</span>
                    <span className="text-slate-600 text-[8px]">({cty.name.substring(0, 3)})</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: KEY TECHNICAL STATS (TRIADY MATRIX SUMMARY) */}
        <section id="whitepaper-sec" className="mb-20 scroll-mt-20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Capacity Stat */}
            <div className="glass-panel-base glass-panel-blue rounded-3xl p-8 relative overflow-hidden group hover:scale-[1.02]">
              <div className="absolute top-4 right-4 text-blue-400/40 opacity-70 group-hover:scale-110 duration-300">
                <Cpu className="h-10 w-10 stroke-[1.5]" />
              </div>
              <span className="font-mono text-xs uppercase tracking-widest text-blue-400 block mb-2 font-semibold">Total Addressable Capacity</span>
              <div className="text-3xl sm:text-4xl font-bold font-display uppercase text-white tracking-tight mb-2">
                603 × 10¹⁵ <span className="text-xs text-blue-400 font-mono">UNITS</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-light">
                Our proprietary cross-multiplication mathematical modeling maps complex derivative fields without gas constraints.
              </p>
            </div>

            {/* Budget Stat */}
            <div className="glass-panel-base glass-panel-gold rounded-3xl p-8 relative overflow-hidden group hover:scale-[1.02]">
              <div className="absolute top-4 right-4 text-amber-400/40 opacity-70 group-hover:scale-110 duration-300">
                <DollarSign className="h-10 w-10 stroke-[1.5]" />
              </div>
              <span className="font-mono text-xs uppercase tracking-widest text-amber-400 block mb-2 font-semibold">Deployment Budget</span>
              <div className="text-3xl sm:text-4xl font-bold font-display uppercase text-white tracking-tight mb-2">
                €10,000,000 <span className="text-xs text-amber-400 font-mono">EUR</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-light">
                Strategically structured to fund software core architectures, audits, and sovereign regulatory compliance mapping.
              </p>
            </div>

            {/* Smart Contract Layers Stat */}
            <div className="glass-panel-base glass-panel-pink rounded-3xl p-8 relative overflow-hidden group hover:scale-[1.02]">
              <div className="absolute top-4 right-4 text-pink-400/40 opacity-70 group-hover:scale-110 duration-300">
                <Layers className="h-10 w-10 stroke-[1.5]" />
              </div>
              <span className="font-mono text-xs uppercase tracking-widest text-pink-400 block mb-2 font-semibold">Decentralized Engine</span>
              <div className="text-3xl sm:text-4xl font-bold font-display uppercase text-white tracking-tight mb-2">
                5-Layer Stack
              </div>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-light">
                Comprehensively structured smart systems scaling from ERC-20 anchors to advanced FIX enterprise connectors.
              </p>
            </div>

          </div>
        </section>

        {/* SECTION 4: CORPORATE IDENTITY, CODES & VERIFIABLE REGISTRIES */}
        <section id="regulatory-identifiers" className="mb-20">
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-display uppercase">
              Corporate Registry & Verifiable Systems
            </h2>
            <p className="text-slate-400 text-xs sm:text-sm max-w-2xl mx-auto mt-2 font-light">
              Tap any institutional record card to instantly copy verified registry data directly to your workstation clipboard.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {LEGAL_CREDENTIALS.map((cred) => {
              const matchesCopied = copiedId === cred.id;
              return (
                <div
                  key={cred.id}
                  onClick={() => handleCopy(cred.id, cred.value)}
                  className="glass-panel-base rounded-2xl p-5 border border-white/5 cursor-pointer hover:border-amber-500/20 hover:bg-slate-900/50 group duration-300 flex flex-col justify-between relative overflow-hidden crystal-trigger"
                >
                  <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/2 rounded-full blur-2xl group-hover:bg-amber-500/5 transition duration-300" />
                  
                  <div>
                    <div className="flex justify-between items-start mb-3">
                      <span className="text-[10px] font-mono uppercase bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded font-bold">
                        {cred.authority}
                      </span>
                      <div className="text-slate-500 group-hover:text-slate-300 transition duration-200">
                        {matchesCopied ? (
                          <span className="text-[10px] text-emerald-400 font-mono">COPIED</span>
                        ) : (
                          <Clipboard className="h-4 w-4" />
                        )}
                      </div>
                    </div>
                    <h3 className="text-sm font-medium text-slate-200 group-hover:text-amber-300 duration-200 mt-2 font-display uppercase">
                      {cred.name}
                    </h3>
                  </div>

                  <div className="mt-4 pt-3 border-t border-white/5">
                    <span className="text-[11px] font-mono text-slate-400 break-all select-all block bg-slate-950 px-2.5 py-1.5 rounded text-amber-200 relative">
                      {cred.value}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Regulatory Compliance State Table Summary Case */}
          <div className="mt-8 glass-panel-base rounded-2xl overflow-hidden border border-white/5">
            <div className="py-4 px-6 bg-slate-950/50 border-b border-white/5 flex items-center gap-2">
              <Shield className="h-4 w-4 text-emerald-400" />
              <span className="text-[10px] font-mono tracking-widest uppercase font-bold text-slate-400">
                Institutional Regulatory Compliance Log 2026
              </span>
            </div>
            
            <div className="overflow-x-auto no-scrollbar">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-white/5 text-slate-400 font-mono bg-slate-950/20">
                    <th className="py-3 px-6 uppercase font-semibold">Jurisdiction / Space</th>
                    <th className="py-3 px-6 uppercase font-semibold">Structure Framework Compliance</th>
                    <th className="py-3 px-6 uppercase font-semibold text-center">Status Flag</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  <tr className="hover:bg-slate-900/20 transition duration-150">
                    <td className="py-3.5 px-6 font-semibold text-slate-300">European Union Governance Zone</td>
                    <td className="py-3.5 px-6 text-slate-400 font-mono">MiCA Compliant Asset Mapping Core (DE Register Block)</td>
                    <td className="py-3.5 px-6 text-center">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] uppercase font-mono font-bold">
                        ★ Verified Active
                      </span>
                    </td>
                  </tr>
                  <tr className="hover:bg-slate-900/20 transition duration-150">
                    <td className="py-3.5 px-6 font-semibold text-slate-300">United States Financial Space</td>
                    <td className="py-3.5 px-6 text-slate-400 font-mono">Securities and Exchanges Commission SEC/CFTC Active Alignment</td>
                    <td className="py-3.5 px-6 text-center">
                      <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20 text-[10px] uppercase font-mono font-bold">
                        Under Executive Review
                      </span>
                    </td>
                  </tr>
                  <tr className="hover:bg-slate-900/20 transition duration-150">
                    <td className="py-3.5 px-6 font-semibold text-slate-300">Global International Level</td>
                    <td className="py-3.5 px-6 text-slate-400 font-mono">Verified Legal Entity Global LEI System Integration (GLEIF)</td>
                    <td className="py-3.5 px-6 text-center">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] uppercase font-mono font-bold">
                        ★ Verified Active
                      </span>
                    </td>
                  </tr>
                  <tr className="hover:bg-slate-900/20 transition duration-150">
                    <td className="py-3.5 px-6 font-semibold text-slate-300">Sovereign Intellectual Property</td>
                    <td className="py-3.5 px-6 text-slate-400 font-mono">EUIPO Register Submissions and Patents Safeguard Base</td>
                    <td className="py-3.5 px-6 text-center">
                      <span className="px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 text-[10px] uppercase font-mono font-bold">
                        Secured Submission
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* SECTION 5: INTERACTIVE CAPACITY MULTIPLIER SIMULATOR (MATHEMATICAL MODELING CASE) */}
        <section id="capacity-simulator" className="mb-20">
          <div className="glass-panel-base rounded-3xl p-6 sm:p-10 border border-white/5 relative overflow-hidden crystal-trigger">
            <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-blue-500/5 via-pink-500/3 to-transparent rounded-full blur-3xl pointer-events-none" />
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              
              {/* Simulator Explanation block */}
              <div className="lg:col-span-5">
                <span className="px-3 py-1.5 rounded bg-blue-500/10 text-blue-400 text-[10px] tracking-widest font-mono font-bold uppercase mb-4 inline-block">
                  Computational Modeling
                </span>
                <h2 className="text-3xl font-bold text-white font-display uppercase tracking-tight">
                  Multivector Capacity Matrix
                </h2>
                <p className="text-slate-400 text-xs sm:text-sm mt-4 leading-relaxed font-light">
                  How does Hnoss Corp achieve its technical target index load capacity of <span className="text-blue-400 font-semibold">603 × 10¹⁵ total units</span>? Adjust the sovereign floor variables and execution vectors below to dynamically model multi-derivatives scaling metrics in real-time.
                </p>

                <div className="mt-6 space-y-4 font-mono text-[11px] text-slate-400 bg-slate-950/70 p-4 rounded-xl border border-white/5">
                  <div className="flex justify-between">
                    <span>LAYER-1 FLOOR ANCHOR:</span>
                    <span className="text-amber-400 font-bold">${baseAssetFloor.toLocaleString()} USD</span>
                  </div>
                  <div className="flex justify-between">
                    <span>LAYER-2 STRUCTURES:</span>
                    <span className="text-blue-400 font-bold">{structureComplexity} MILLION UNITS</span>
                  </div>
                  <div className="flex justify-between">
                    <span>ONBOARD ADVANCED USERS:</span>
                    <span className="text-pink-400 font-bold">{onboardingScale} MILLION NODES</span>
                  </div>
                </div>
              </div>

              {/* Dynamic Interactive Sliders Column */}
              <div className="lg:col-span-7 bg-slate-950/40 p-6 rounded-2xl border border-white/5">
                <h3 className="text-xs uppercase tracking-wider font-mono text-slate-300 font-bold mb-6 flex items-center justify-between">
                  <span>Parameter Controls Console</span>
                  <button 
                    onClick={() => { setBaseAssetFloor(6900); setStructureComplexity(777); setOnboardingScale(10); }}
                    className="text-[10px] text-slate-500 hover:text-amber-400 font-mono font-light flex items-center gap-1 uppercase transition duration-150 cursor-pointer"
                  >
                    <RefreshCw className="h-3 w-3" /> Reset Defaults
                  </button>
                </h3>

                <div className="space-y-6">
                  {/* Slider 1: Layer-1 Floor Anchor */}
                  <div>
                    <div className="flex justify-between text-xs font-mono mb-2">
                      <span className="text-slate-400">L1 Base Asset Sovereign Floor Price</span>
                      <span className="text-amber-400 font-bold">${baseAssetFloor} USD</span>
                    </div>
                    <input
                      type="range"
                      min="1000"
                      max="15000"
                      step="100"
                      value={baseAssetFloor}
                      onChange={(e) => setBaseAssetFloor(Number(e.target.value))}
                      className="w-full h-1.5 rounded-lg bg-slate-900 border border-white/5 appearance-none cursor-pointer accent-amber-500"
                    />
                    <div className="flex justify-between text-[9px] text-slate-500 font-mono mt-1">
                      <span>$1,000</span>
                      <span>Target Initial Model: $6,900 Floor</span>
                      <span>$15,000</span>
                    </div>
                  </div>

                  {/* Slider 2: Layer-2 Structure matrix dimensions */}
                  <div>
                    <div className="flex justify-between text-xs font-mono mb-2">
                      <span className="text-slate-400">L2 Structured Matrix Nodes</span>
                      <span className="text-blue-400 font-bold">{structureComplexity}M Structures</span>
                    </div>
                    <input
                      type="range"
                      min="100"
                      max="1500"
                      step="1"
                      value={structureComplexity}
                      onChange={(e) => setStructureComplexity(Number(e.target.value))}
                      className="w-full h-1.5 rounded-lg bg-slate-900 border border-white/5 appearance-none cursor-pointer accent-blue-500"
                    />
                    <div className="flex justify-between text-[9px] text-slate-500 font-mono mt-1">
                      <span>100 Million</span>
                      <span>Patented Matrix Core: 777 Million Units</span>
                      <span>1.5 Billion</span>
                    </div>
                  </div>

                  {/* Slider 3: Onboarding Scale */}
                  <div>
                    <div className="flex justify-between text-xs font-mono mb-2">
                      <span className="text-slate-400">Sovereign Onboarding Flow</span>
                      <span className="text-pink-400 font-bold">{onboardingScale}M Sovereign Accounts</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="50"
                      step="1"
                      value={onboardingScale}
                      onChange={(e) => setOnboardingScale(Number(e.target.value))}
                      className="w-full h-1.5 rounded-lg bg-slate-900 border border-white/5 appearance-none cursor-pointer accent-pink-500"
                    />
                    <div className="flex justify-between text-[9px] text-slate-500 font-mono mt-1">
                      <span>1M Onboarded</span>
                      <span>Ecosystem Cap Space Goal</span>
                      <span>50M Onboarded</span>
                    </div>
                  </div>
                </div>

                {/* Final Calculation Result Display with Shimmer Metallic Effect */}
                <div className="mt-8 pt-6 border-t border-white/5 text-center">
                  <span className="text-[10px] tracking-widest font-mono text-slate-500 block mb-1">
                    ESTIMATED GLOBAL CAPACITY THROUGHPUT (COMPUTATIONAL ADDRESS BOUND LIMIT)
                  </span>
                  
                  <div className="text-2xl sm:text-3xl font-bold font-display uppercase tracking-tight text-white mt-2">
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-pink-400 to-blue-400 drop-shadow-[0_0_15px_rgba(255,153,0,0.15)]">
                      {calculatedTotalDerivativesMap} <span className="font-mono text-xs text-white/50">Units Map</span>
                    </span>
                  </div>
                  
                  <p className="text-[10px] text-slate-400 italic font-mono mt-3">
                    Calculated via: L1 Sovereign Floor Anchor (${baseAssetFloor}) × L2 Matrix complexity dimension ({structureComplexity}M) × Vector expansion constant.
                  </p>
                </div>

              </div>

            </div>
          </div>
        </section>

        {/* SECTION 6: 5-LAYER STACK SPECIFICATIONS DETAILED MATRIX */}
        <section id="architecture-sec" className="mb-20">
          <div className="text-center mb-10">
            <span className="px-3 py-1.5 rounded bg-amber-500/10 text-amber-500 text-[10px] tracking-widest font-mono font-bold uppercase mb-3 inline-block">
              Core Network Logic
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white font-display uppercase">
              The 5-Layer Infrastructure Stack
            </h2>
            <p className="text-slate-400 text-xs sm:text-sm max-w-2xl mx-auto mt-2 font-light">
              Built as a comprehensive decentralized stack to accommodate zero-slippage financial routing. Click on any layer matrix below to see execution targets and tech parameters.
            </p>
          </div>

          <div className="space-y-4">
            {CONTRACT_LAYERS.map((layer) => {
              const theme = getAccentClass(layer.accent);
              const isSelected = selectedLayer?.layer === layer.layer;

              return (
                <div
                  key={layer.layer}
                  onClick={() => setSelectedLayer(isSelected ? null : layer)}
                  className={`glass-panel-base ${theme.glass} rounded-2xl cursor-pointer p-6 transition-all duration-300 relative overflow-hidden ${
                    isSelected ? 'ring-2 ring-white/10 scale-[1.01]' : 'hover:scale-[1.005]'
                  }`}
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/2 rounded-full blur-2xl pointer-events-none" />
                  
                  {/* Master row layout */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      {/* Layer Badge ID */}
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold font-display text-lg tracking-wider border pointer-events-none ${theme.bg} ${theme.text} ${theme.border} shrink-0`}>
                        L{layer.layer}
                      </div>
                      
                      <div>
                        {/* Title and Badge */}
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <h3 className="text-base sm:text-lg font-bold text-white font-display uppercase">
                            {layer.name}
                          </h3>
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold font-mono tracking-wider ${theme.bg} ${theme.text} uppercase border ${theme.border}`}>
                            {layer.status}
                          </span>
                        </div>
                        {/* Summary description */}
                        <p className="text-xs sm:text-sm text-slate-400 font-light truncate max-w-xl">
                          {layer.function}
                        </p>
                      </div>
                    </div>

                    {/* Right side info specs */}
                    <div className="text-left md:text-right shrink-0 mt-2 md:mt-0">
                      <span className="text-[10px] uppercase font-mono tracking-widest text-slate-500 block mb-0.5">
                        Technical Matrix Key Spec
                      </span>
                      <span className="text-xs font-mono font-bold text-slate-300 break-all bg-slate-950/80 px-2.5 py-1 rounded">
                        {layer.techHighlight}
                      </span>
                    </div>
                  </div>

                  {/* Interactive Expandable Segment Area */}
                  <AnimatePresence>
                    {isSelected && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        theme-delay="200"
                        className="overflow-hidden"
                      >
                        <div className="pt-6 mt-6 border-t border-white/5 grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <span className="text-[10px] uppercase tracking-widest font-mono text-amber-400 font-bold block mb-3">
                              Operation Functions
                            </span>
                            <ul className="space-y-2 text-xs sm:text-sm text-slate-300 font-light leading-relaxed">
                              {layer.bullets.map((bullet, idx) => (
                                <li key={idx} className="flex items-start gap-2.5">
                                  <Check className={`h-4.5 w-4.5 ${theme.text} shrink-0 mt-0.5`} />
                                  <span>{bullet}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="bg-slate-950/65 p-4 rounded-xl border border-white/5 flex flex-col justify-between">
                            <div>
                              <span className="text-[10px] uppercase tracking-widest font-mono text-slate-500 block mb-1">
                                Secure Cryptographic Verification System
                              </span>
                              <p className="text-xs text-slate-400 font-light leading-relaxed">
                                Under civil law compliance structures, this smart module guarantees automated processing sequences with native LEI signatures integrated in transaction headers.
                              </p>
                            </div>
                            
                            <div className="mt-4 flex gap-3 text-xs font-mono">
                              <span className="text-slate-500">Framework:</span>
                              <span className="text-slate-300">Base Virtual Machine L2 Standard</span>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Bottom indicator action */}
                  <div className="text-center text-[10px] font-mono text-slate-600 mt-3 pt-1 relative flex items-center justify-center gap-1">
                    <span>{isSelected ? 'Click to collapse layer credentials matrix' : 'Click layer card to expand parameters and integration specifications'}</span>
                    <ChevronRight className={`h-3 w-3 transform transition duration-250 ${isSelected ? 'rotate-90' : ''}`} />
                  </div>

                </div>
              );
            })}
          </div>
        </section>

        {/* SECTION 7: DEPLOYMENT BUDGET €10M BLOCK AND TABLE */}
        <section id="budget-segment" className="mb-20">
          <div className="glass-panel-base rounded-3xl p-6 sm:p-10 border border-white/5 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-[#cd7f32] via-[#cbd5e1] to-[#e2b755]" />
            
            <div className="text-center mb-8">
              <span className="px-3 py-1.5 rounded bg-amber-500/10 text-amber-400 text-[10px] tracking-widest font-mono font-bold uppercase mb-3 inline-block">
                Capital Architecture Allocation
              </span>
              <h2 className="text-3xl font-display uppercase tracking-tight text-white mb-2">
                Deploy Factor Budget Structure
              </h2>
              <p className="text-slate-400 text-xs sm:text-sm max-w-2xl mx-auto font-light">
                Secure integration of €10,000,000 resources directly optimized for maximum addressable derivatives scaling capacity.
              </p>
            </div>

            {/* Total Budget Chart Visual CSS representation */}
            <div className="p-4 bg-slate-950/60 rounded-2xl mb-8 border border-white/5">
              <span className="text-[10px] font-mono uppercase tracking-widest text-slate-500 block mb-3 text-center">
                Visual Segment Allocation Metric Log
              </span>
              {/* Segmented Progress Band Bar */}
              <div className="h-6 w-full rounded-lg bg-slate-900 border border-white/10 overflow-hidden flex">
                <div className="h-full bg-gradient-to-r from-amber-600 to-amber-400 text-[9px] text-slate-950 flex items-center justify-center font-bold tracking-tight" style={{ width: '30%' }} title="Core Engineering: 30%">
                  30% ENG
                </div>
                <div className="h-full bg-gradient-to-r from-blue-600 to-blue-400 text-[9px] text-slate-950 flex items-center justify-center font-bold tracking-tight" style={{ width: '25%' }} title="Liquidity: 25%">
                  25% LIQ
                </div>
                <div className="h-full bg-gradient-to-r from-slate-400 to-white text-[9px] text-slate-950 flex items-center justify-center font-bold tracking-tight" style={{ width: '20%' }} title="Security Audits: 20%">
                  20% SEC
                </div>
                <div className="h-full bg-gradient-to-r from-pink-600 to-pink-400 text-[9px] text-slate-950 flex items-center justify-center font-bold tracking-tight" style={{ width: '15%' }} title="Regulatory Licensing: 15%">
                  15% REG
                </div>
                <div className="h-full bg-gradient-to-r from-amber-800 to-amber-700 text-[9px] text-slate-200 flex items-center justify-center font-bold tracking-tight" style={{ width: '10%' }} title="HPC Nodes: 10%">
                  10% NOD
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-6 mt-4 text-[10px] font-mono text-slate-400">
                <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-amber-400 rounded"></span><span>Engineering: €3.0M (30%)</span></div>
                <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-blue-400 rounded"></span><span>Liquidity: €2.5M (25%)</span></div>
                <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-slate-200 rounded"></span><span>Security & Audits: €2.0M (20%)</span></div>
                <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-pink-400 rounded"></span><span>Regulatory: €1.5M (15%)</span></div>
                <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-amber-800 rounded"></span><span>Infrastructure Nodes: €1.0M (10%)</span></div>
              </div>
            </div>

            {/* Budget Grid Tables */}
            <div className="overflow-x-auto no-scrollbar rounded-xl border border-white/5 bg-slate-950/20">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-white/5 text-slate-400 bg-slate-950/50 font-mono">
                    <th className="py-3 px-6 uppercase font-semibold">Deployment Factor Domain</th>
                    <th className="py-3 px-6 uppercase font-semibold">Budget (EUR)</th>
                    <th className="py-3 px-6 uppercase font-semibold">Strategic Core Objective</th>
                    <th className="py-3 px-6 uppercase font-semibold">Key Output Deliverable</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {DEPLOYMENT_BUDGET.map((factor) => {
                    return (
                      <tr key={factor.id} className="hover:bg-slate-900/10 transition duration-150">
                        <td className="py-3.5 px-6 font-semibold text-slate-200">{factor.name}</td>
                        <td className="py-3.5 px-6 font-mono text-amber-400 font-bold">€{factor.budgetEUR.toLocaleString('de-DE')}</td>
                        <td className="py-3.5 px-6 text-slate-400 font-light">{factor.objective}</td>
                        <td className="py-3.5 px-6 text-slate-300 font-mono text-[11px]">{factor.deliverable}</td>
                      </tr>
                    );
                  })}
                  <tr className="bg-slate-950/40 font-bold border-t border-white/10 text-slate-100 text-sm">
                    <td className="py-4 px-6 uppercase tracking-wider font-display">TOTAL ALLOCATION CORE</td>
                    <td className="py-4 px-6 font-mono text-amber-400">€10,000,000 EUR</td>
                    <td className="py-4 px-6 text-slate-400 text-xs font-light font-sans">Complete Business-Critical Entry Model</td>
                    <td className="py-4 px-6 text-emerald-400 font-display text-xs tracking-wider">Sovereign Capital Integration Engine Active</td>
                  </tr>
                </tbody>
              </table>
            </div>

          </div>
        </section>

        {/* SECTION 8: DEVELOPER TOOLING BENTO GRID */}
        <section id="developer-infrastructure" className="mb-20">
          <div className="text-center mb-10">
            <span className="px-3 py-1.5 rounded bg-blue-500/10 text-blue-400 text-[10px] tracking-widest font-mono font-bold uppercase mb-3 inline-block">
              Open Development Ecosystems
            </span>
            <h2 className="text-3xl font-bold tracking-tight text-white font-display uppercase">
              SDK & Integration Infrastructure
            </h2>
            <p className="text-slate-400 text-xs sm:text-sm max-w-2xl mx-auto mt-2 font-light">
              We provide decentralized engineering structures to allow institutional integration blocks with our smart contract registries.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 leading-relaxed">
            
            {/* Bento Card 1: SDK Language bindings */}
            <div className="glass-panel-base rounded-2xl p-6 border border-white/5 md:col-span-8 flex flex-col justify-between group cursor-default">
              <div>
                <span className="text-[10px] font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded font-bold uppercase mb-3 inline-block">
                  MULTILANGUAGE SDK INTERFACE
                </span>
                <h3 className="text-xl font-bold font-display uppercase text-white mb-2">
                  Institutional Client Software Bundles
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 font-light">
                  Direct bindings compiled natively in high-performance configurations to process matrices operations securely. Built-in zero lag caching arrays allow frictionless client integration.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-4 border-t border-white/5">
                <div className="p-3 rounded bg-slate-950/70 border border-white/5 font-mono text-center">
                  <span className="text-[10px] text-slate-500 block mb-1">RUST CARGO</span>
                  <span className="text-xs font-bold text-amber-400">v1.4.0 Engine</span>
                </div>
                <div className="p-3 rounded bg-slate-950/70 border border-white/5 font-mono text-center">
                  <span className="text-[10px] text-slate-500 block mb-1">NPM BINDINGS</span>
                  <span className="text-xs font-bold text-blue-400">v3.2.1 ESM</span>
                </div>
                <div className="p-3 rounded bg-slate-950/70 border border-white/5 font-mono text-center">
                  <span className="text-[10px] text-slate-500 block mb-1">PYTHON MODULE</span>
                  <span className="text-xs font-bold text-pink-400">v1.1.8 Data Sci</span>
                </div>
                <div className="p-3 rounded bg-slate-950/70 border border-white/5 font-mono text-center">
                  <span className="text-[10px] text-slate-500 block mb-1">REST API CORE</span>
                  <span className="text-xs font-bold text-slate-300">HTTPS / CJS</span>
                </div>
              </div>
            </div>

            {/* Bento Card 2: Account Abstraction ERC-4337 */}
            <div className="glass-panel-base rounded-2xl p-6 border border-white/5 md:col-span-4 flex flex-col justify-between relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-pink-500/3 rounded-full blur-2xl pointer-events-none" />
              
              <div>
                <span className="text-[10px] font-mono text-pink-400 bg-pink-500/10 px-2 py-0.5 rounded font-bold uppercase mb-3 inline-block">
                  ERC-4337 COMPLIANT
                </span>
                <h3 className="text-lg font-bold font-display uppercase text-white mb-2">
                  Account Abstraction
                </h3>
                <p className="text-xs text-slate-400 font-light leading-relaxed">
                  Institutional accounts execute massive matrix trades with no risk of direct cold wallet private key leakages, using smart multisig authority frameworks.
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-white/5 space-y-1 text-[11px] font-mono text-slate-400">
                <div className="flex gap-2"><span className="text-pink-400 font-bold">•</span> Gasless Sponsor Accounts</div>
                <div className="flex gap-2"><span className="text-pink-400 font-bold">•</span> Multi-Jurisdiction Recovery</div>
                <div className="flex gap-2"><span className="text-pink-400 font-bold">•</span> Safe Automated Batched Orders</div>
              </div>
            </div>

          </div>
        </section>

        {/* SECTION 9: TARGET PARTNERSHIP ECOSYSTEMS & FIX INTEGRATION */}
        <section id="integration-targets-sec" className="mb-20">
          <div className="glass-panel-base rounded-3xl p-6 sm:p-10 border border-white/5 relative overflow-hidden">
            <h3 className="text-2xl font-bold tracking-tight text-white font-display uppercase tracking-tight mb-4 text-center">
              Target Ecosystem Sovereign Integrations
            </h3>
            <p className="text-slate-400 text-xs sm:text-sm max-w-2xl mx-auto text-center mb-8 font-light">
              We align with registered custodians, traditional finance routing channels, and decentralized layer-2 ecosystem funds.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {INTEGRATION_TARGETS.map((partner) => {
                return (
                  <div key={partner.id} className="p-5 rounded-2xl bg-slate-950/60 border border-white/5 flex flex-col justify-between hover:border-white/10 transition group duration-200">
                    <div>
                      <div className="flex justify-between items-center mb-3">
                        <span className="text-[9px] font-mono text-slate-400 tracking-wider">LEI ID LINK</span>
                        <span className={`px-2 py-0.5 rounded text-[8px] font-bold font-mono uppercase ${
                          partner.status === 'Active' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                          partner.status === 'Ready' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' :
                          'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                        }`}>
                          {partner.status}
                        </span>
                      </div>
                      
                      <h4 className="text-sm font-semibold text-white font-display uppercase tracking-wider mb-2">
                        {partner.name}
                      </h4>
                      <p className="text-xs text-slate-400 font-light mb-3">
                        {partner.type}
                      </p>
                    </div>

                    <div className="border-t border-white/5 pt-3 mt-3">
                      <span className="text-[10px] font-mono text-amber-300 tracking-tight break-all font-semibold">
                        {partner.lei}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 10: TRIPLE-AUDIT SECURITY pillars FOR SECURE INTEGRATION */}
        <section id="security-pillars-sec" className="mb-20">
          <div className="text-center mb-8">
            <span className="px-3 py-1.5 rounded bg-emerald-500/10 text-emerald-400 text-[10px] tracking-widest font-mono font-bold uppercase mb-3 inline-block">
              Zero Vulnerabilities
            </span>
            <h2 className="text-3xl font-bold tracking-tight text-white font-display uppercase">
              Triple-Audit Security Strategy
            </h2>
            <p className="text-slate-400 text-xs sm:text-sm max-w-2xl mx-auto mt-2 font-light">
              Our 5-layer ledger specifications are backed by robust compliance validation processes, protecting institutional capital channels fully.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Audit Segment 1 */}
            <div className="glass-panel-base rounded-2xl p-6 border border-white/5 text-center transition hover:border-emerald-500/20">
              <div className="bg-emerald-500/10 text-emerald-400 p-3 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4">
                <Shield className="h-6 w-6 stroke-[1.5]" />
              </div>
              <h3 className="text-base font-bold font-display uppercase text-white mb-2">
                OpenZeppelin Patterns
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-light">
                Utilizes proven and industry-standard security structures, reducing potential smart contract exploit vectors to absolute zero limits.
              </p>
            </div>

            {/* Audit Segment 2 */}
            <div className="glass-panel-base rounded-2xl p-6 border border-white/5 text-center transition hover:border-emerald-500/20">
              <div className="bg-emerald-500/10 text-emerald-400 p-3 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4">
                <Terminal className="h-6 w-6 stroke-[1.5]" />
              </div>
              <h3 className="text-base font-bold font-display uppercase text-white mb-2">
                Formal Verification proofs
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-light">
                Mathematical modeling verifies state space properties, ensuring computational capacity balances perfectly under stress test parameters.
              </p>
            </div>

            {/* Audit Segment 3 */}
            <div className="glass-panel-base rounded-2xl p-6 border border-white/5 text-center transition hover:border-emerald-500/20">
              <div className="bg-emerald-500/10 text-emerald-400 p-3 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4">
                <Sparkles className="h-6 w-6 stroke-[1.5]" />
              </div>
              <h3 className="text-base font-bold font-display uppercase text-white mb-2">
                €500,000 Bug Bounty
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-light">
                Comprehensively backed by high-scale permanent bug bounties deployed via ImmuneFi and verified auditing groups.
              </p>
            </div>

          </div>
        </section>

        {/* SECTION 11: MARKET POTENTIALS (TAM MATRIX) */}
        <section id="tam-sec" className="mb-20">
          <div className="glass-panel-base rounded-3xl p-6 sm:p-10 border border-white/5 relative overflow-hidden">
            <h3 className="text-2xl font-bold tracking-tight text-white font-display uppercase text-center mb-2">
              Derivative Addressable Market (TAM)
            </h3>
            <p className="text-slate-400 text-xs sm:text-sm max-w-2xl mx-auto text-center mb-8 font-light">
              Integration target blocks mapping trillion-dollar institutional segments direct on the Base Virtual Machine networks.
            </p>

            <div className="overflow-x-auto no-scrollbar rounded-xl border border-white/5 bg-slate-950/25">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-white/5 text-slate-400 bg-slate-950/40 font-mono">
                    <th className="py-3 px-6 uppercase font-semibold">Institutional Segment</th>
                    <th className="py-3 px-6 uppercase font-semibold">Addressable Global AUM (2024 Base)</th>
                    <th className="py-3 px-6 uppercase font-semibold">Hnoss Multi-Matrix Action Matrix</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {MARKET_SEGMENTS.map((segment, idx) => (
                    <tr key={idx} className="hover:bg-slate-900/10 duration-150">
                      <td className="py-3.5 px-6 font-semibold text-slate-300 font-display uppercase text-xs">{segment.segment}</td>
                      <td className="py-3.5 px-6 font-mono text-amber-400 font-bold">{segment.aum}</td>
                      <td className="py-3.5 px-6 text-slate-400 text-xs font-light">{segment.application}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Performance indicators list */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-8 pt-6 border-t border-white/5 font-mono text-center text-xs">
              <div>
                <span className="text-slate-500 block uppercase mb-1">TX THROUGHPUT CAP</span>
                <span className="text-white font-bold block text-sm">100,000+ TPS</span>
              </div>
              <div>
                <span className="text-slate-500 block uppercase mb-1">SETTLEMENT TIME</span>
                <span className="text-white font-bold block text-sm">&lt; 3.0 Seconds</span>
              </div>
              <div>
                <span className="text-slate-500 block uppercase mb-1">CROSS-CHAIN ROUTING</span>
                <span className="text-white font-bold block text-sm">&lt; 1.0 Sec Latency</span>
              </div>
              <div>
                <span className="text-slate-500 block uppercase mb-1">LEDGER STORAGE FEE</span>
                <span className="text-white font-bold block text-sm">90% Cost Reduction</span>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 12: DEPLOYMENT ROADMAP LINE */}
        <section id="roadmap-sec" className="mb-20">
          <div className="text-center mb-10">
            <span className="px-3 py-1.5 rounded bg-amber-500/10 text-amber-500 text-[10px] tracking-widest font-mono font-bold uppercase mb-3 inline-block">
              Project Lifecycle
            </span>
            <h2 className="text-3xl font-bold text-white font-display uppercase tracking-tight">
              Deployment Roadmap 2026
            </h2>
            <p className="text-slate-400 text-xs sm:text-sm mt-3 font-light max-w-xl mx-auto">
              Our step-by-step master plan for full Layer activation and institutional partner integrations.
            </p>
          </div>

          <div className="relative border-l border-white/10 pl-6 space-y-10 max-w-3xl mx-auto text-left">
            
            {/* Phase 1 */}
            <div className="relative">
              <span className="absolute -left-[31px] top-1.5 bg-amber-500 text-slate-950 font-bold font-mono text-[10px] w-4 h-4 rounded-full flex items-center justify-center border-4 border-bg-deep ring-2 ring-amber-500/20" />
              <div className="glass-panel-base p-6 rounded-2xl border border-white/5">
                <span className="text-[10px] font-mono text-amber-400 block mb-1">PHASE 1 · MONTHS 1-6</span>
                <h4 className="text-base font-bold font-display uppercase text-white mb-2">Core Ledger Protocol Launch</h4>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-light">
                  Successfully deploy the 5-Layer stack smart contract logic directly on Base Sepolia. Complete rigorous Tier-1 cryptographic security audits mapping parameters cleanly.
                </p>
              </div>
            </div>

            {/* Phase 2 */}
            <div className="relative">
              <span className="absolute -left-[31px] top-1.5 bg-blue-500 text-slate-950 font-bold font-mono text-[10px] w-4 h-4 rounded-full flex items-center justify-center border-4 border-bg-deep ring-2 ring-blue-500/20" />
              <div className="glass-panel-base p-6 rounded-2xl border border-white/5">
                <span className="text-[10px] font-mono text-blue-400 block mb-1">PHASE 2 · MONTHS 7-12</span>
                <h4 className="text-base font-bold font-display uppercase text-white mb-2">Institutional Onboarding</h4>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-light">
                  Onboard registered custodian accounts systems and complete MiCA regulatory passporting block. Implement SDK packages custom to Deutsche Börse FIX format parameters.
                </p>
              </div>
            </div>

            {/* Phase 3 */}
            <div className="relative">
              <span className="absolute -left-[31px] top-1.5 bg-pink-500 text-slate-950 font-bold font-mono text-[10px] w-4 h-4 rounded-full flex items-center justify-center border-4 border-bg-deep ring-2 ring-pink-500/20" />
              <div className="glass-panel-base p-6 rounded-2xl border border-white/5">
                <span className="text-[10px] font-mono text-pink-400 block mb-1">PHASE 3 · YEAR 2 EXPANSION</span>
                <h4 className="text-base font-bold font-display uppercase text-white mb-2">Global Scale-Up Acceleration</h4>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-light">
                  Complete total addressable matrix deployment. Enable sovereign wealth fund direct trading operations utilizing high speed VPN routing node networks.
                </p>
              </div>
            </div>

          </div>
        </section>

        {/* SECTION 13: CORE SPONSORSHIP TIERS MATRIX WITH INDEPENDENT GLOW SHADERS */}
        <section id="sponsorship-sec" className="mb-20 scroll-mt-20">
          <div className="text-center mb-10">
            <span className="px-3 py-1.5 rounded bg-gradient-to-r from-amber-500 via-pink-500 to-blue-500 text-white text-[10px] tracking-widest font-mono font-bold uppercase mb-3 inline-block">
              Sponsor Alliance Core
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white font-display uppercase">
              Select Your Strategic Sponsorship Tier
            </h2>
            <p className="text-slate-400 text-xs sm:text-sm max-w-2xl mx-auto mt-2 font-light">
              Participate directly in shaping enterprise digital infrastructures. Explore tiers tailored to your organization bounds and capital requirements.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {SPONSOR_TIERS.map((tier) => {
              const theme = getAccentClass(tier.accent);

              return (
                <div
                  key={tier.id}
                  className={`glass-panel-base ${theme.glass} rounded-3xl p-6 relative flex flex-col justify-between group overflow-hidden transition-all duration-300 relative ${
                    tier.highlight ? 'ring-2 ring-amber-400/40 lg:scale-[1.03] scale-[1]' : 'hover:scale-[1.01]'
                  }`}
                >
                  {/* Decorative Glowing Layer Background effect */}
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/2 rounded-full blur-2xl group-hover:bg-white/5 transition duration-300 pointer-events-none" />
                  
                  {tier.highlight && (
                    <div className="absolute top-4 right-4 text-[9px] font-mono font-bold uppercase tracking-widest px-2.5 py-1 rounded bg-amber-500 text-slate-950 flex items-center gap-1">
                      <Star className="h-3 w-3 fill-slate-950" /> Most Selected Tier
                    </div>
                  )}

                  <div>
                    {/* Header name */}
                    <span className={`text-[10px] font-mono tracking-widest uppercase font-bold px-2.5 py-1 rounded ${theme.bg} ${theme.text} border ${theme.border} inline-block mb-4`}>
                      {tier.name}
                    </span>

                    {/* Price Tag */}
                    <div className="text-3xl sm:text-4xl font-bold font-display uppercase text-white tracking-tight mb-2">
                      {tier.price} <span className="text-xs uppercase text-slate-500 font-mono tracking-normal">ALLIANCE</span>
                    </div>

                    {/* Capacity Unit Share allocation index */}
                    <div className="text-xs font-mono font-bold text-amber-300/90 mb-4 bg-slate-950 p-2 rounded border border-white/5 flex justify-between items-center">
                      <span>CAPACITY ALLOCATION SHARE:</span>
                      <span className="font-bold underline">{tier.capacityUnitShare}</span>
                    </div>

                    {/* Explanation Description */}
                    <p className="text-xs text-slate-400 font-light mb-6 leading-relaxed">
                      {tier.description}
                    </p>

                    {/* Check checklist of strategic perks */}
                    <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block mb-3 font-semibold pb-1.5 border-b border-white/5">
                      Sovereign Alliance Benefits Bundle:
                    </span>
                    <ul className="space-y-3 mb-8">
                      {tier.perks.map((perk, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs text-slate-300 font-light leading-relaxed">
                          <Check className={`h-4 w-4 ${theme.text} shrink-0 mt-0.5`} />
                          <span>{perk}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Touch/Trigger Sponsor Action button with Crystal effects */}
                  <div className="pt-2 border-t border-white/5 mt-auto">
                    <button
                      onClick={() => {
                        setSelectedTier(tier);
                        setShowSponsorModal(true);
                      }}
                      className={`w-full py-3.5 rounded-xl text-xs font-semibold tracking-wider font-display uppercase text-white flex items-center justify-center gap-2 duration-200 cursor-pointer crystal-trigger ${theme.btn}`}
                    >
                      <span>Sponsor {tier.name} Tier</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    
                    <span className="text-[9px] font-mono text-center block text-slate-600 mt-2">
                      Secured under legal EU-MICA asset compliance structures
                    </span>
                  </div>

                </div>
              );
            })}
          </div>
        </section>

        {/* SECTION 14: LEADERSHIP BIOGRAPHY / SECURE CONTACT & SINCERE THANK YOU FROM DANIEL */}
        <section id="leadership-contact" className="mb-20">
          <div className="glass-panel-base rounded-3xl p-6 sm:p-10 border border-white/10 relative overflow-hidden crystal-trigger">
            <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-l from-amber-500/5 via-blue-500/3 to-transparent rounded-full blur-3xl pointer-events-none" />
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              
              {/* Founder bio profile Segment */}
              <div className="lg:col-span-4 text-center lg:text-left bg-slate-950/50 p-6 rounded-2xl border border-white/5">
                <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-amber-500 via-pink-500 to-blue-500 p-[1.5px] mx-auto lg:mx-0 mb-4 shadow-lg shadow-amber-500/10">
                  <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center">
                    <User className="h-10 w-10 text-amber-400 stroke-[1.2]" />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 mb-1">
                  <h4 className="text-lg font-bold font-display uppercase text-white tracking-wide">
                    Daniel Pohl
                  </h4>
                  <span className="text-[9px] font-mono uppercase bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded font-bold">
                    CEO / Chief Architect
                  </span>
                </div>
                
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block mb-4">
                  Signature: HolyThreeKings
                </span>

                <div className="space-y-2 text-[10.5px] font-mono text-slate-400 text-left pt-3 border-t border-white/5">
                  <div className="flex justify-between"><span>SWEDISH NATIONALE ID:</span> <span className="text-slate-300 font-bold">Verified Card Log</span></div>
                  <div className="flex justify-between"><span>EUIPO AGENT NO:</span> <span className="text-slate-300 font-bold">EX2025D1218310</span></div>
                  <div className="flex justify-between"><span>SECURE VPN NODE:</span> <span className="text-amber-400 font-bold">ag-thrust.cloud</span></div>
                </div>
              </div>

              {/* Sincere message from Daniel translated & aligned with user requirements */}
              <div className="lg:col-span-8 space-y-6">
                <span className="text-amber-400 font-bold tracking-widest font-mono text-[10px] uppercase block">
                  ★ PARTNER DIRECTIVE FROM GERMANY SECURE TECH HUB
                </span>
                
                <h3 className="text-2xl sm:text-3xl font-bold font-display uppercase text-white tracking-tight">
                  TIEFES VERTRAUEN UND NÄCHSTENLIEBE FÜR DAS GEMEINSAME.
                </h3>
                
                <div className="text-xs sm:text-sm text-slate-300 leading-relaxed font-light space-y-4">
                  <p>
                    {`"Ich bin froh, euch an meiner Seite zu haben. Danke für euer unermüdliches Vertrauen, euren entspannten Sinn und eure Nächstenliebe für das gemeinsame Erschaffen einer besseren Blockchain-Infrastruktur für die ganze Welt. Von Deutschland aus reichen wir unsere innovativsten Handlungsrahmen zu jedem Ort, an dem Technologie und Gemeinschaft verschmelzen."`}
                  </p>
                  <p>
                    {`Sovereign financial routing requires more than pure computational power; it relies on legal commitment and human trust. All matrices specifications and smart architecture files have been submitted cleanly to international patent registries and compliance networks (Interpol, Europol, WIPO, EPA, EUIPO).`}
                  </p>
                </div>

                {/* Secure Contact action triggers */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6 pt-4 border-t border-white/5 font-mono text-xs text-slate-300">
                  <div className="flex flex-col gap-1 p-3 rounded bg-slate-950/40 border border-white/5">
                    <span className="text-slate-500 uppercase text-[9px]">SECURE TERMINAL ACCESS MAIL:</span>
                    <a href="mailto:government-enterprise@ag-thrust.cloud" className="text-amber-400 font-bold hover:underline break-all">
                      government-enterprise@ag-thrust.cloud
                    </a>
                  </div>
                  <div className="flex flex-col gap-1 p-3 rounded bg-slate-950/40 border border-white/5">
                    <span className="text-slate-500 uppercase text-[9px]">INTERNATIONAL DIRECT SYSTEM PHONELINE:</span>
                    <a href="tel:+4915562233724" className="text-blue-400 font-bold hover:underline">
                      +49 (0) 1556 2233724
                    </a>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </section>

      </main>

      {/* FOOTER BLOCK SPECIFICATIONS */}
      <footer id="hnoss-portal-footer" className="bg-slate-950/90 border-t border-white/10 py-12 relative z-10 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8 pb-8 border-b border-white/5">
            
            <div className="space-y-3">
              <span className="text-white font-bold font-display uppercase tracking-widest text-sm">
                HNOSS CORP ®
              </span>
              <p className="text-[11px] text-slate-400 font-sans font-light">
                Secure enterprise-grade digital asset infrastructure and multi-vector derivatives computation.
              </p>
            </div>

            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-slate-300 block mb-3 font-semibold">
                Civil Space Registries
              </span>
              <ul className="space-y-1.5 font-mono text-[10.5px]">
                <li>D-U-N-S: <span className="text-slate-400">315676980 | 317066336</span></li>
                <li>VAT ID: <span className="text-slate-400">DE441892129</span></li>
                <li>Global LEI: <span className="text-slate-400">894500GBJSIW8L6ET310</span></li>
              </ul>
            </div>

            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-slate-300 block mb-3 font-semibold">
                Intellectual Property
              </span>
              <ul className="space-y-1.5 font-mono text-[10.5px]">
                <li>EUIPO EX Register: <span className="text-slate-400">EX2025D1218310</span></li>
                <li>UNGM Partners ID: <span className="text-slate-400">1172700 | 873042778</span></li>
                <li>Security Protocols: <span className="text-slate-400">WIPO, EPA Approved</span></li>
              </ul>
            </div>

            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-slate-300 block mb-3 font-semibold">
                Sovereign Frameworks
              </span>
              <p className="text-[11px] text-slate-400 font-mono">
                Operating Comprehensive National Power (CNP) Orbits Codex and Spectrum Golden Awareness Governance.
              </p>
            </div>

          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] font-mono text-center">
            <div>
              &copy; 2026 <span className="text-slate-300">HNOSS CORP ®</span>. All Sovereign Rights Reserved. No Claims or Rights Waived over Prismantharion Space.
            </div>
            
            <div className="flex items-center gap-1 text-slate-500">
              <span>ABGESICHERT DURCH INTERPOL, EUROPOL, EPA UND DEUTSCHE PATENT- & MARKENÄMTER</span>
            </div>
          </div>
        </div>
      </footer>

      {/* DYNAMIC SPONSORSHIP INTEREST MODAL CONTAINER FOR THE SYSTEM */}
      <AnimatePresence>
        {showSponsorModal && selectedTier && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            
            {/* Modal Glass backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => { setShowSponsorModal(false); setIsSubmitted(false); }}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
            />

            {/* Modal Card Frame with corresponding Tier theme properties */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className={`w-full max-w-lg glass-panel-base rounded-2xl relative overflow-hidden z-10 p-6 sm:p-8 border ${
                getAccentClass(selectedTier.accent).border
              }`}
            >
              {/* Colored Line highlight matching tier */}
              <div className={`absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r ${
                selectedTier.accent === 'gold' ? 'from-amber-600 to-amber-300' :
                selectedTier.accent === 'blue' ? 'from-blue-600 to-blue-300' :
                selectedTier.accent === 'pink' ? 'from-pink-600 to-pink-300' :
                selectedTier.accent === 'silver' ? 'from-slate-400 to-white' :
                'from-amber-800 to-amber-600'
              }`} />

              {/* Close Button trigger */}
              <button
                onClick={() => { setShowSponsorModal(false); setIsSubmitted(false); }}
                className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/5 transition cursor-pointer"
              >
                <X className="h-4.5 w-4.5" />
              </button>

              {!isSubmitted ? (
                <div>
                  <span className="text-[9px] font-mono tracking-widest text-[#cbd5e1] uppercase">
                    Partner Alliance Portal
                  </span>
                  
                  <h3 className="text-xl sm:text-2xl font-bold font-display uppercase text-white mt-1">
                    Select Tier: <span className={getAccentClass(selectedTier.accent).text}>{selectedTier.name}</span>
                  </h3>
                  
                  <div className="text-xs font-mono font-bold text-amber-300 mt-2 bg-slate-950 p-2 rounded border border-white/5 inline-block">
                    ALLIANCE VALUE INDEX: {selectedTier.price}
                  </div>

                  <p className="text-slate-400 text-xs sm:text-sm font-light mt-4 leading-relaxed">
                    Ready to initiate the sovereign partnership onboarding sequence? Send an automated cryptographic request directly to Hnoss Corp Security & Onboarding Division core networks.
                  </p>

                  {/* Onboarding Input Forms */}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setIsSubmitted(true);
                    }}
                    className="space-y-4 mt-6 text-xs sm:text-sm text-left"
                  >
                    <div>
                      <label className="text-[10px] uppercase font-mono tracking-wider text-slate-400 block mb-1">
                        Contact Person or Organization Name
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Sovereign Wealth Fund / Institutional Lead"
                        value={sponsorName}
                        onChange={(e) => setSponsorName(e.target.value)}
                        className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-slate-200 placeholder-slate-600 focus:outline-none focus:border-amber-400"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] uppercase font-mono tracking-wider text-slate-400 block mb-1">
                        Secure Contact Email Identifier
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="e.g. partner-node@organization.com"
                        value={sponsorEmail}
                        onChange={(e) => setSponsorEmail(e.target.value)}
                        className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-slate-200 placeholder-slate-600 focus:outline-none focus:border-amber-400"
                      />
                    </div>

                    <div className="pt-3">
                      <button
                        type="submit"
                        className="w-full py-4 rounded-xl text-xs font-semibold tracking-wider font-display uppercase text-white bg-gradient-to-r from-amber-500 to-blue-600 hover:from-amber-600 hover:to-blue-700 cursor-pointer flex items-center justify-center gap-2 shadow-lg"
                      >
                        <Lock className="h-4 w-4" />
                        <span>Send Onboarding Request</span>
                      </button>
                    </div>
                  </form>
                </div>
              ) : (
                <div className="text-center py-6">
                  {/* Successful onboarding acknowledgement representation state */}
                  <div className="h-12 w-12 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center mx-auto mb-4">
                    <Check className="h-6 w-6 stroke-[1.5]" />
                  </div>
                  
                  <span className="text-[10px] font-mono tracking-widest text-emerald-400 uppercase font-bold">
                    ★ METRIC TRANSFER REQUEST INITIATED SUCCESS
                  </span>
                  
                  <h3 className="text-xl font-bold font-display uppercase text-white mt-2">
                    Onboarding Sequence Safe
                  </h3>
                  
                  <div className="bg-slate-950 p-4 rounded-xl border border-white/5 my-4 text-left font-mono text-[10.5px] text-slate-400 space-y-1.5">
                    <div><span className="text-slate-500">PARTNER ID:</span> <span className="text-slate-200">{sponsorName}</span></div>
                    <div><span className="text-slate-500">EMAIL LINK:</span> <span className="text-slate-200">{sponsorEmail}</span></div>
                    <div><span className="text-slate-500">TIER MATRIX:</span> <span className="text-amber-400">{selectedTier.name}</span></div>
                    <div><span className="text-slate-500">ROUTE CHANNEL:</span> <span className="text-slate-200">ag-thrust.cloud secure portal</span></div>
                  </div>

                  <p className="text-xs text-slate-400 font-light leading-relaxed">
                    Your interest is sent safely. Hnoss Corp Security division will verify details and reach out using secure parameters shortly. Thank you very much for your deep trust.
                  </p>

                  <div className="mt-8 pt-4 border-t border-white/5">
                    <button
                      onClick={() => { setShowSponsorModal(false); setIsSubmitted(false); }}
                      className="px-6 py-2.5 rounded-lg bg-white/5 border border-white/10 text-slate-300 hover:text-white hover:bg-white/10 text-xs font-mono font-bold uppercase transition duration-150 cursor-pointer"
                    >
                      Close Portal
                    </button>
                  </div>
                </div>
              )}

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
