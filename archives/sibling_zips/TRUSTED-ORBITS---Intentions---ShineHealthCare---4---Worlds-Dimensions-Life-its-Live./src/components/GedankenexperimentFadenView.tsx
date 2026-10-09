import React, { useState, useMemo, useEffect } from 'react';
import {
  GOLD_PLATIN_DIAMANTFADEN_15_SECTIONS,
  VIER_THEMENFELDER_KREISLAUF_SECTIONS,
  ACHT_KOMPAKTE_KAPITEL_SECTIONS,
  KERNPROZESS_ROTER_FADEN_SECTIONS,
  ARCHITEKTUR_14_GLIEDERUNG_SECTIONS,
  DANKESCHOEN_UND_SCHLUSS_SECTIONS,
} from '../data/gedankenexperimentFadenData';
import { DocumentSection } from '../data/cooperationPaper53Data';
import { OFFICIAL_AUTHOR, OFFICIAL_LICENSE } from '../data/paperContent';
import { PeaceHarmonicSoundPlayer } from './PeaceHarmonicSoundPlayer';
import { PersonalReflectionStudio } from './PersonalReflectionStudio';
import {
  Sparkles,
  Layers,
  Search,
  Bookmark,
  Copy,
  Check,
  ChevronRight,
  ChevronLeft,
  Heart,
  ShieldCheck,
  Activity,
  Compass,
  ArrowRight,
  RotateCw,
  Sliders,
  Feather,
  Volume2,
  VolumeX,
  Type,
  Clock,
  Headphones,
  BookOpen,
} from 'lucide-react';

type FadenViewMode = 'gold-platin-diamant' | 'vier-ebenen' | 'acht-kapitel' | 'roter-faden-7' | 'architektur-14' | 'dankeschoen';

interface GedankenexperimentFadenViewProps {
  initialSearch?: string;
  initialViewMode?: FadenViewMode;
}

export const GedankenexperimentFadenView: React.FC<GedankenexperimentFadenViewProps> = ({
  initialSearch = '',
  initialViewMode,
}) => {
  const [viewMode, setViewMode] = useState<FadenViewMode>(initialViewMode || 'gold-platin-diamant');
  const [internalSearch, setInternalSearch] = useState<string>(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [bookmarkedIds, setBookmarkedIds] = useState<number[]>([]);
  const [copied, setCopied] = useState<boolean>(false);
  const [oscillationSpeed, setOscillationSpeed] = useState<number>(1);
  const [activeFadenHighlight, setActiveFadenHighlight] = useState<'all' | 'gold' | 'platin' | 'diamant'>('all');

  // Reader UX upgrades: Font size & Speech
  const [fontSizeMode, setFontSizeMode] = useState<'normal' | 'large' | 'huge'>('normal');
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);

  // Active section for each mode
  const [activeSectionFaden, setActiveSectionFaden] = useState<DocumentSection>(GOLD_PLATIN_DIAMANTFADEN_15_SECTIONS[0]);
  const [activeSectionVier, setActiveSectionVier] = useState<DocumentSection>(VIER_THEMENFELDER_KREISLAUF_SECTIONS[0]);
  const [activeSectionAcht, setActiveSectionAcht] = useState<DocumentSection>(ACHT_KOMPAKTE_KAPITEL_SECTIONS[0]);
  const [activeSectionKern, setActiveSectionKern] = useState<DocumentSection>(KERNPROZESS_ROTER_FADEN_SECTIONS[0]);
  const [activeSectionArch, setActiveSectionArch] = useState<DocumentSection>(ARCHITEKTUR_14_GLIEDERUNG_SECTIONS[0]);
  const [activeSectionDank, setActiveSectionDank] = useState<DocumentSection>(DANKESCHOEN_UND_SCHLUSS_SECTIONS[0]);

  // Handle external search query & initial view mode update
  useEffect(() => {
    if (initialSearch) {
      setInternalSearch(initialSearch);
    }
  }, [initialSearch]);

  useEffect(() => {
    if (initialViewMode) {
      setViewMode(initialViewMode);
    }
  }, [initialViewMode]);

  const currentDataset = useMemo(() => {
    switch (viewMode) {
      case 'gold-platin-diamant':
        return GOLD_PLATIN_DIAMANTFADEN_15_SECTIONS;
      case 'vier-ebenen':
        return VIER_THEMENFELDER_KREISLAUF_SECTIONS;
      case 'acht-kapitel':
        return ACHT_KOMPAKTE_KAPITEL_SECTIONS;
      case 'roter-faden-7':
        return KERNPROZESS_ROTER_FADEN_SECTIONS;
      case 'architektur-14':
        return ARCHITEKTUR_14_GLIEDERUNG_SECTIONS;
      case 'dankeschoen':
        return DANKESCHOEN_UND_SCHLUSS_SECTIONS;
      default:
        return GOLD_PLATIN_DIAMANTFADEN_15_SECTIONS;
    }
  }, [viewMode]);

  const activeSection = useMemo(() => {
    switch (viewMode) {
      case 'gold-platin-diamant':
        return activeSectionFaden;
      case 'vier-ebenen':
        return activeSectionVier;
      case 'acht-kapitel':
        return activeSectionAcht;
      case 'roter-faden-7':
        return activeSectionKern;
      case 'architektur-14':
        return activeSectionArch;
      case 'dankeschoen':
        return activeSectionDank;
      default:
        return GOLD_PLATIN_DIAMANTFADEN_15_SECTIONS[0];
    }
  }, [viewMode, activeSectionFaden, activeSectionVier, activeSectionAcht, activeSectionKern, activeSectionArch, activeSectionDank]);

  const setActiveSection = (sec: DocumentSection) => {
    switch (viewMode) {
      case 'gold-platin-diamant':
        setActiveSectionFaden(sec);
        break;
      case 'vier-ebenen':
        setActiveSectionVier(sec);
        break;
      case 'acht-kapitel':
        setActiveSectionAcht(sec);
        break;
      case 'roter-faden-7':
        setActiveSectionKern(sec);
        break;
      case 'architektur-14':
        setActiveSectionArch(sec);
        break;
      case 'dankeschoen':
        setActiveSectionDank(sec);
        break;
    }
  };

  // Filtered sections based on search and category
  const filteredSections = useMemo(() => {
    return currentDataset.filter((sec) => {
      const matchCat = selectedCategory === 'ALL' || sec.category === selectedCategory;
      const q = internalSearch.toLowerCase().trim();
      if (!q) return matchCat;

      const matchSearch =
        sec.title.toLowerCase().includes(q) ||
        sec.sectionNumber.toLowerCase().includes(q) ||
        sec.summary.toLowerCase().includes(q) ||
        sec.content.toLowerCase().includes(q) ||
        (sec.highlights && sec.highlights.some((h) => h.toLowerCase().includes(q)));

      return matchCat && matchSearch;
    });
  }, [currentDataset, selectedCategory, internalSearch]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    currentDataset.forEach((s) => set.add(s.category));
    return ['ALL', ...Array.from(set)];
  }, [currentDataset]);

  const readingTimeMin = useMemo(() => {
    const words = (activeSection.content || '').split(/\s+/).length;
    return Math.max(1, Math.ceil(words / 190));
  }, [activeSection]);

  const handleToggleSpeech = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    } else {
      window.speechSynthesis.cancel();
      const cleanText = text
        .replace(/[#*`_>]/g, ' ')
        .replace(/https?:\/\/\S+/g, '')
        .replace(/\s+/g, ' ');
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = 'de-DE';
      utterance.rate = 0.95;
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
      setIsSpeaking(true);
    }
  };

  // Cancel speech on unmount or section change
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [activeSection.id, viewMode]);

  const toggleBookmark = (id: number) => {
    setBookmarkedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const copyContent = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* 1. Interactive Thread Header & Strand Selector */}
      <div className="w-full glass-panel rounded-3xl p-6 sm:p-8 border border-amber-500/40 shadow-2xl relative overflow-hidden">
        {/* Ambient luminous glow background */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-amber-500/20 via-sky-500/15 to-purple-500/20 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r from-amber-500/20 via-sky-400/15 to-purple-500/20 border border-amber-500/40 text-amber-200 text-xs font-mono-tech tracking-wide">
              <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
              <span>DANIEL POHL • KANONISCHES GEDANKENGUT & SYSTEM-ARCHITEKTUR</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold font-heading text-white tracking-tight">
              Der Gold-, Platin- und Diamantfaden
            </h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
              Keine starre Schnur, sondern ein elastischer, atmender Faden: <strong className="text-amber-300">Gold für die Verbindung</strong> (Leben & Kreislauf), <strong className="text-sky-300">Platin für Klarheit & Stabilität</strong> (wissenschaftliche Trennung & Schutzraum) und <strong className="text-purple-300">Diamant für das Geprüfte</strong> (Erkenntnis & belastbare Skalierung).
            </p>
          </div>

          {/* Quick Quote Pill */}
          <div className="bg-slate-900/90 border border-amber-500/40 rounded-2xl p-4 max-w-sm shrink-0 shadow-lg">
            <div className="flex items-center gap-2 text-xs font-mono-tech text-amber-400 font-bold mb-1">
              <Feather className="w-3.5 h-3.5" />
              <span>HUMORVOLLER LEITSATZ</span>
            </div>
            <p className="text-xs text-slate-200 italic leading-relaxed">
              „Du Vollidiot – was hast du da gerade wieder gedacht?“ → Dann kommt das kleine: „Warte mal …“ – genau dort beginnt das Gedankenexperiment.
            </p>
          </div>
        </div>

        {/* 2. Interactive Oscillating Harmonic Thread Diagram (SVG Canvas) */}
        <div className="mt-8 pt-6 border-t border-slate-800/80">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-2 text-xs font-mono-tech text-slate-300">
              <Activity className="w-4 h-4 text-amber-400" />
              <span className="font-bold">Der Faden schwingt und hat Luft zum Atmen:</span>
            </div>

            {/* Filter buttons for the 3 strands */}
            <div className="flex flex-wrap items-center gap-1.5 font-mono-tech text-xs">
              <button
                onClick={() => setActiveFadenHighlight('all')}
                className={`px-3 py-1.5 rounded-xl border transition-all ${
                  activeFadenHighlight === 'all'
                    ? 'bg-amber-500/30 text-amber-100 border-amber-400 font-bold shadow-sm'
                    : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:text-slate-200 hover:bg-slate-850'
                }`}
              >
                Alle 3 Fäden
              </button>
              <button
                onClick={() => setActiveFadenHighlight('gold')}
                className={`px-3 py-1.5 rounded-xl border transition-all ${
                  activeFadenHighlight === 'gold'
                    ? 'bg-amber-500/35 text-amber-200 border-amber-400 font-bold shadow-sm'
                    : 'bg-slate-900/80 text-amber-300/80 border-slate-800 hover:text-amber-200 hover:bg-slate-850'
                }`}
              >
                Gold (Verbindung)
              </button>
              <button
                onClick={() => setActiveFadenHighlight('platin')}
                className={`px-3 py-1.5 rounded-xl border transition-all ${
                  activeFadenHighlight === 'platin'
                    ? 'bg-sky-500/35 text-sky-200 border-sky-400 font-bold shadow-sm'
                    : 'bg-slate-900/80 text-sky-300/80 border-slate-800 hover:text-sky-200 hover:bg-slate-850'
                }`}
              >
                Platin (Klarheit)
              </button>
              <button
                onClick={() => setActiveFadenHighlight('diamant')}
                className={`px-3 py-1.5 rounded-xl border transition-all ${
                  activeFadenHighlight === 'diamant'
                    ? 'bg-purple-500/35 text-purple-200 border-purple-400 font-bold shadow-sm'
                    : 'bg-slate-900/80 text-purple-300/80 border-slate-800 hover:text-purple-200 hover:bg-slate-850'
                }`}
              >
                Diamant (Erkenntnis)
              </button>
              <button
                onClick={() => setOscillationSpeed((prev) => (prev === 1 ? 2 : prev === 2 ? 0.5 : 1))}
                className="p-2 rounded-xl bg-slate-900/90 border border-slate-800 text-slate-300 hover:text-amber-300 hover:border-amber-500/40 transition-all"
                title="Schwingungstempo anpassen"
              >
                <RotateCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* SVG Thread Visualization */}
          <div className="w-full bg-slate-950/80 rounded-2xl p-4 border border-slate-800 relative overflow-hidden">
            <svg
              className="w-full h-24 sm:h-28"
              viewBox="0 0 900 100"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#D97706" />
                  <stop offset="50%" stopColor="#FBBF24" />
                  <stop offset="100%" stopColor="#F59E0B" />
                </linearGradient>
                <linearGradient id="platinGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#64748B" />
                  <stop offset="50%" stopColor="#38BDF8" />
                  <stop offset="100%" stopColor="#E2E8F0" />
                </linearGradient>
                <linearGradient id="diamantGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#818CF8" />
                  <stop offset="50%" stopColor="#C084FC" />
                  <stop offset="100%" stopColor="#FFFFFF" />
                </linearGradient>
              </defs>

              {/* Ambient Grid lines */}
              <line x1="0" y1="50" x2="900" y2="50" stroke="#1E293B" strokeDasharray="4 4" />
              <line x1="150" y1="10" x2="150" y2="90" stroke="#1E293B" strokeDasharray="2 2" />
              <line x1="300" y1="10" x2="300" y2="90" stroke="#1E293B" strokeDasharray="2 2" />
              <line x1="450" y1="10" x2="450" y2="90" stroke="#1E293B" strokeDasharray="2 2" />
              <line x1="600" y1="10" x2="600" y2="90" stroke="#1E293B" strokeDasharray="2 2" />
              <line x1="750" y1="10" x2="750" y2="90" stroke="#1E293B" strokeDasharray="2 2" />

              {/* Gold Thread Wave */}
              {(activeFadenHighlight === 'all' || activeFadenHighlight === 'gold') && (
                <path
                  d="M 20,50 Q 120,20 220,55 T 420,45 T 620,60 T 820,50 L 880,50"
                  stroke="url(#goldGradient)"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  className="transition-all duration-700"
                />
              )}

              {/* Platin Thread Wave (Stabilität & Schutzraum) */}
              {(activeFadenHighlight === 'all' || activeFadenHighlight === 'platin') && (
                <path
                  d="M 20,50 Q 150,75 270,50 T 480,52 T 690,40 T 880,50"
                  stroke="url(#platinGradient)"
                  strokeWidth="2.5"
                  strokeDasharray="6 3"
                  strokeLinecap="round"
                  className="transition-all duration-700"
                />
              )}

              {/* Diamant Thread Wave (Harte Prüfung & Erkenntnis) */}
              {(activeFadenHighlight === 'all' || activeFadenHighlight === 'diamant') && (
                <path
                  d="M 20,50 Q 180,30 330,52 T 580,48 T 880,50"
                  stroke="url(#diamantGradient)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  className="transition-all duration-700"
                />
              )}

              {/* Strategic Nodes along the thread */}
              <g className="cursor-pointer">
                {/* Node 1: Leben */}
                <circle cx="80" cy="40" r="6" fill="#F59E0B" className="hover:scale-125 transition-transform" />
                <text x="80" y="24" fill="#FBBF24" fontSize="11" textAnchor="middle" fontFamily="monospace" fontWeight="bold">
                  Leben & Natur
                </text>

                {/* Node 2: Wahrnehmung & Gedanke */}
                <circle cx="230" cy="55" r="6" fill="#FBBF24" className="hover:scale-125 transition-transform" />
                <text x="230" y="80" fill="#FDE68A" fontSize="11" textAnchor="middle" fontFamily="monospace">
                  Mensch & Gedanke
                </text>

                {/* Node 3: Platin Schutzraum */}
                <circle cx="430" cy="46" r="7" fill="#38BDF8" className="hover:scale-125 transition-transform" />
                <text x="430" y="28" fill="#7DD3FC" fontSize="11" textAnchor="middle" fontFamily="monospace" fontWeight="bold">
                  Platin-Schutzraum
                </text>

                {/* Node 4: KI / Technologie */}
                <circle cx="630" cy="58" r="6" fill="#C084FC" className="hover:scale-125 transition-transform" />
                <text x="630" y="82" fill="#E9D5FF" fontSize="11" textAnchor="middle" fontFamily="monospace">
                  Technologie & KI
                </text>

                {/* Node 5: Diamant Erkenntnis */}
                <polygon points="800,42 807,50 800,58 793,50" fill="#FFFFFF" stroke="#C084FC" strokeWidth="1.5" />
                <text x="800" y="28" fill="#FFFFFF" fontSize="11" textAnchor="middle" fontFamily="monospace" fontWeight="bold">
                  Diamant-Erkenntnis
                </text>
              </g>
            </svg>

            {/* Thread Legend Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 mt-3 pt-3 border-t border-slate-900 text-xs font-mono-tech text-slate-400">
              <div className="flex items-center gap-6">
                <span className="flex items-center gap-1.5 text-amber-300">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
                  <strong>Gold:</strong> Verbindung (Natur, Kreislauf, Beziehung)
                </span>
                <span className="flex items-center gap-1.5 text-sky-300">
                  <span className="w-2.5 h-2.5 rounded-full bg-sky-400 inline-block" />
                  <strong>Platin:</strong> Klarheit & Stabilität (Wissenschaft, Schutz)
                </span>
                <span className="flex items-center gap-1.5 text-purple-300">
                  <span className="w-2.5 h-2.5 rounded-full bg-purple-300 inline-block" />
                  <strong>Diamant:</strong> Erkenntnis (geprüft, standhaft, skaliert)
                </span>
              </div>
              <span className="text-slate-400 italic">
                „Dazwischen bleibt Luft für neue Gedanken.“
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Five Perspectives Switcher Tabs - Flex Wrap for 100% Visibility */}
      <div className="flex flex-wrap items-center gap-2.5 font-mono-tech text-xs">
        <button
          onClick={() => {
            setViewMode('gold-platin-diamant');
            setSelectedCategory('ALL');
          }}
          className={`px-4 py-3 rounded-2xl border flex items-center gap-2.5 transition-all ${
            viewMode === 'gold-platin-diamant'
              ? 'bg-gradient-to-r from-amber-500/35 via-sky-500/20 to-purple-500/30 text-amber-100 border-amber-400 shadow-lg shadow-amber-500/10 font-bold'
              : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:text-white hover:bg-slate-800/80 hover:border-slate-700'
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>1. Gold-, Platin- & Diamantfaden</span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-950 text-amber-300 font-bold border border-amber-500/40">
            15 Kapitel
          </span>
        </button>

        <button
          onClick={() => {
            setViewMode('vier-ebenen');
            setSelectedCategory('ALL');
          }}
          className={`px-4 py-3 rounded-2xl border flex items-center gap-2.5 transition-all ${
            viewMode === 'vier-ebenen'
              ? 'bg-gradient-to-r from-amber-500/35 via-sky-500/20 to-amber-500/30 text-amber-100 border-sky-400 shadow-lg shadow-sky-500/10 font-bold'
              : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:text-white hover:bg-slate-800/80 hover:border-slate-700'
          }`}
        >
          <Layers className="w-4 h-4 text-sky-400" />
          <span>2. Die 4 Themenfelder & Kreislauf</span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-950 text-sky-300 font-bold border border-sky-500/40">
            Systemmodell
          </span>
        </button>

        <button
          onClick={() => {
            setViewMode('acht-kapitel');
            setSelectedCategory('ALL');
          }}
          className={`px-4 py-3 rounded-2xl border flex items-center gap-2.5 transition-all ${
            viewMode === 'acht-kapitel'
              ? 'bg-gradient-to-r from-amber-500/35 via-rose-500/20 to-amber-500/30 text-amber-100 border-rose-400 shadow-lg shadow-rose-500/10 font-bold'
              : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:text-white hover:bg-slate-800/80 hover:border-slate-700'
          }`}
        >
          <Compass className="w-4 h-4 text-rose-400" />
          <span>3. Die 8 kompakten Kapitel</span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-950 text-rose-300 font-bold border border-rose-500/40">
            8 Kapitel
          </span>
        </button>

        <button
          onClick={() => {
            setViewMode('roter-faden-7');
            setSelectedCategory('ALL');
          }}
          className={`px-4 py-3 rounded-2xl border flex items-center gap-2.5 transition-all ${
            viewMode === 'roter-faden-7'
              ? 'bg-gradient-to-r from-emerald-500/35 via-amber-500/20 to-emerald-500/30 text-emerald-100 border-emerald-400 shadow-lg shadow-emerald-500/10 font-bold'
              : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:text-white hover:bg-slate-800/80 hover:border-slate-700'
          }`}
        >
          <Activity className="w-4 h-4 text-emerald-400" />
          <span>4. Kernprozess (7 Phasen)</span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-950 text-emerald-300 font-bold border border-emerald-500/40">
            Roter Faden
          </span>
        </button>

        <button
          onClick={() => {
            setViewMode('architektur-14');
            setSelectedCategory('ALL');
          }}
          className={`px-4 py-3 rounded-2xl border flex items-center gap-2.5 transition-all ${
            viewMode === 'architektur-14'
              ? 'bg-gradient-to-r from-purple-500/35 via-sky-500/20 to-purple-500/30 text-purple-100 border-purple-400 shadow-lg shadow-purple-500/10 font-bold'
              : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:text-white hover:bg-slate-800/80 hover:border-slate-700'
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-purple-400" />
          <span>5. 14-teilige klare Architektur</span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-950 text-purple-300 font-bold border border-purple-500/40">
            Systemlogik
          </span>
        </button>

        <button
          onClick={() => {
            setViewMode('dankeschoen');
            setSelectedCategory('ALL');
          }}
          className={`px-4 py-3 rounded-2xl border flex items-center gap-2.5 transition-all ${
            viewMode === 'dankeschoen'
              ? 'bg-gradient-to-r from-rose-500/35 via-amber-500/25 to-purple-500/30 text-rose-100 border-rose-400 shadow-lg shadow-rose-500/10 font-bold'
              : 'bg-slate-900/80 text-rose-300 border-slate-800 hover:text-white hover:bg-slate-800/80 hover:border-rose-500/40'
          }`}
        >
          <Heart className="w-4 h-4 text-rose-400" />
          <span>6. Gigantisches Dankeschön & Frieden</span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-950 text-rose-300 font-bold border border-rose-500/40">
            Schluss & Dank
          </span>
        </button>
      </div>

      {/* 4. Search & Category Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 glass-panel p-4 rounded-2xl border border-slate-800 shadow-md">
        <div className="relative w-full sm:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Im Fadenwerk suchen (z. B. Gold, Pumpernickel, Schutzraum, KI)..."
            value={internalSearch}
            onChange={(e) => setInternalSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-xs bg-slate-900/90 border border-slate-700/80 rounded-xl text-slate-200 font-mono-tech focus:outline-none focus:border-amber-400 placeholder:text-slate-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 font-mono-tech text-xs">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl border transition-all ${
                selectedCategory === cat
                  ? 'bg-amber-500/25 text-amber-200 border-amber-400/80 font-bold shadow-sm'
                  : 'bg-slate-900/70 text-slate-400 border-slate-800 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* 5. Main Reader & Navigation Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Chapters Navigation List */}
        <div className="lg:col-span-4 space-y-3 max-h-[850px] overflow-y-auto pr-2 scrollbar-thin">
          <div className="flex items-center justify-between px-2 pb-1 text-xs font-mono-tech text-slate-400">
            <span>ABSCHNITTE ({filteredSections.length})</span>
            <span>{OFFICIAL_AUTHOR}</span>
          </div>

          {filteredSections.map((sec) => {
            const isSelected = activeSection.id === sec.id;
            const isBookmarked = bookmarkedIds.includes(sec.id);

            return (
              <div
                key={sec.id}
                onClick={() => setActiveSection(sec)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer relative overflow-hidden group ${
                  isSelected
                    ? 'bg-gradient-to-r from-amber-500/20 via-slate-900 to-amber-600/10 border-amber-400/80 shadow-lg shadow-amber-500/10'
                    : 'bg-slate-900/60 border-slate-800/80 hover:border-slate-700 hover:bg-slate-900'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[10px] font-mono-tech px-2 py-0.5 rounded border ${
                        isSelected
                          ? 'bg-amber-500/30 text-amber-200 border-amber-400/50 font-bold'
                          : 'bg-slate-950 text-slate-400 border-slate-800'
                      }`}
                    >
                      {sec.sectionNumber}
                    </span>
                    <span className="text-[10px] font-mono-tech text-slate-400 uppercase tracking-wider">
                      {sec.category}
                    </span>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleBookmark(sec.id);
                    }}
                    className={`p-1 rounded-md transition-colors ${
                      isBookmarked
                        ? 'text-amber-400 hover:text-amber-300'
                        : 'text-slate-600 hover:text-slate-400'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" fill={isBookmarked ? 'currentColor' : 'none'} />
                  </button>
                </div>

                <h3
                  className={`text-sm font-bold font-heading mt-2 transition-colors ${
                    isSelected ? 'text-amber-100' : 'text-slate-200 group-hover:text-amber-200'
                  }`}
                >
                  {sec.title}
                </h3>

                <p className="text-xs text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                  {sec.summary}
                </p>

                {isSelected && (
                  <div className="absolute right-2 bottom-2 text-amber-400">
                    <ChevronRight className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Right Column: Detailed Reader View */}
        <div className="lg:col-span-8 glass-panel rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-2xl relative space-y-6">
          {/* Section Header Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-mono-tech px-2.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold">
                  {activeSection.sectionNumber}
                </span>
                <span className="text-xs font-mono-tech text-slate-400 uppercase tracking-wider">
                  {activeSection.category}
                </span>
                <span className="text-xs font-mono-tech text-slate-400 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  ~{readingTimeMin} Min. Lesezeit
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold font-heading text-white">
                {activeSection.title}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {/* Font Size Selector */}
              <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-xl p-1 text-xs font-mono-tech">
                <Type className="w-3.5 h-3.5 text-slate-400 ml-1" />
                <button
                  onClick={() => setFontSizeMode('normal')}
                  className={`px-2 py-0.5 rounded transition-all ${
                    fontSizeMode === 'normal'
                      ? 'bg-amber-500/25 text-amber-200 font-bold border border-amber-500/40'
                      : 'text-slate-400 hover:text-white'
                  }`}
                  title="Standard Schriftgröße"
                >
                  A
                </button>
                <button
                  onClick={() => setFontSizeMode('large')}
                  className={`px-2 py-0.5 rounded text-sm transition-all ${
                    fontSizeMode === 'large'
                      ? 'bg-amber-500/25 text-amber-200 font-bold border border-amber-500/40'
                      : 'text-slate-400 hover:text-white'
                  }`}
                  title="Große Schriftgröße"
                >
                  A+
                </button>
                <button
                  onClick={() => setFontSizeMode('huge')}
                  className={`px-2 py-0.5 rounded text-base transition-all ${
                    fontSizeMode === 'huge'
                      ? 'bg-amber-500/25 text-amber-200 font-bold border border-amber-500/40'
                      : 'text-slate-400 hover:text-white'
                  }`}
                  title="Sehr große Schriftgröße"
                >
                  A++
                </button>
              </div>

              {/* Speech Synthesis Vorlesen */}
              <button
                onClick={() => handleToggleSpeech(`${activeSection.title}. ${activeSection.content}`)}
                className={`p-2.5 rounded-xl border transition-all flex items-center gap-1.5 text-xs font-mono-tech ${
                  isSpeaking
                    ? 'bg-rose-500/25 text-rose-200 border-rose-400 shadow-md animate-pulse'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                }`}
                title={isSpeaking ? 'Vorlesen stoppen' : 'Text auf Deutsch vorlesen lassen'}
              >
                <Headphones className="w-4 h-4 text-amber-400" />
                <span>{isSpeaking ? 'Stopp' : 'Vorlesen'}</span>
              </button>

              <button
                onClick={() => toggleBookmark(activeSection.id)}
                className={`p-2.5 rounded-xl border transition-all flex items-center gap-2 text-xs font-mono-tech ${
                  bookmarkedIds.includes(activeSection.id)
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                }`}
              >
                <Bookmark className="w-4 h-4" fill={bookmarkedIds.includes(activeSection.id) ? 'currentColor' : 'none'} />
                <span>Merken</span>
              </button>

              <button
                onClick={() => copyContent(`${activeSection.title}\n\n${activeSection.content}`)}
                className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-amber-400/50 text-slate-300 hover:text-amber-200 transition-all flex items-center gap-2 text-xs font-mono-tech"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Kopiert' : 'Zitieren'}</span>
              </button>
            </div>
          </div>

          {/* Web Audio Harmonic Peace Player (featured in Dankeschön Mode) */}
          {viewMode === 'dankeschoen' && (
            <PeaceHarmonicSoundPlayer />
          )}

          {/* Core Highlights Pill Bar */}
          {activeSection.highlights && activeSection.highlights.length > 0 && (
            <div className="p-4 rounded-2xl bg-slate-900/90 border border-amber-500/30 space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono-tech text-amber-300 font-bold">
                <Sparkles className="w-4 h-4" />
                <span>KERNPUNKTE & STRATEGISCHE ANKERPUNKTE:</span>
              </div>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-300">
                {activeSection.highlights.map((h, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-amber-400 font-bold shrink-0 mt-0.5">•</span>
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Section Content with Markdown-styled Rendering & Adaptive Font Size */}
          <div
            className={`prose prose-invert max-w-none text-slate-200 space-y-4 ${
              fontSizeMode === 'normal'
                ? 'text-sm sm:text-base leading-relaxed'
                : fontSizeMode === 'large'
                ? 'text-base sm:text-lg leading-loose'
                : 'text-lg sm:text-xl leading-loose'
            }`}
          >
            {activeSection.content.split('\n\n').map((paragraph, idx) => {
              // Header h3
              if (paragraph.startsWith('### ')) {
                return (
                  <h3 key={idx} className="text-lg font-bold font-heading text-amber-200 pt-3 border-t border-slate-800/80">
                    {paragraph.replace('### ', '')}
                  </h3>
                );
              }

              // Header h4
              if (paragraph.startsWith('#### ')) {
                return (
                  <h4 key={idx} className="text-base font-semibold font-heading text-sky-200 pt-2">
                    {paragraph.replace('#### ', '')}
                  </h4>
                );
              }

              // Code block
              if (paragraph.startsWith('```')) {
                const cleanCode = paragraph.replace(/```(text)?/g, '').trim();
                return (
                  <pre
                    key={idx}
                    className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-xs font-mono-tech text-amber-300/90 overflow-x-auto my-3 leading-snug shadow-inner"
                  >
                    <code>{cleanCode}</code>
                  </pre>
                );
              }

              // Blockquote
              if (paragraph.startsWith('> ')) {
                return (
                  <blockquote
                    key={idx}
                    className="p-4 rounded-2xl bg-amber-500/10 border-l-4 border-amber-400 text-amber-100 font-medium italic my-3"
                  >
                    {paragraph.replace(/> /g, '')}
                  </blockquote>
                );
              }

              // Bullet list
              if (paragraph.startsWith('* ') || paragraph.startsWith('- ')) {
                const items = paragraph.split('\n').map((item) => item.replace(/^[\*\-]\s+/, ''));
                return (
                  <ul key={idx} className="space-y-1.5 pl-4 list-disc text-slate-300">
                    {items.map((item, itemIdx) => (
                      <li key={itemIdx}>{item}</li>
                    ))}
                  </ul>
                );
              }

              // Standard paragraph
              return (
                <p key={idx} className="text-slate-300 leading-relaxed">
                  {paragraph}
                </p>
              );
            })}
          </div>

          {/* Section Navigation Footer (Previous / Next) */}
          <div className="pt-6 border-t border-slate-800 flex items-center justify-between gap-4">
            {(() => {
              const currentIndex = filteredSections.findIndex((s) => s.id === activeSection.id);
              const prevSection = currentIndex > 0 ? filteredSections[currentIndex - 1] : null;
              const nextSection = currentIndex < filteredSections.length - 1 ? filteredSections[currentIndex + 1] : null;

              return (
                <>
                  <button
                    disabled={!prevSection}
                    onClick={() => prevSection && setActiveSection(prevSection)}
                    className={`px-4 py-2 rounded-xl border flex items-center gap-2 text-xs font-mono-tech transition-all ${
                      prevSection
                        ? 'bg-slate-900 border-slate-700 text-slate-300 hover:text-white hover:border-amber-400'
                        : 'opacity-40 cursor-not-allowed bg-slate-950 border-slate-850 text-slate-600'
                    }`}
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span className="hidden sm:inline">Vorheriger Abschnitt</span>
                  </button>

                  <div className="text-xs font-mono-tech text-slate-400">
                    {currentIndex + 1} von {filteredSections.length}
                  </div>

                  <button
                    disabled={!nextSection}
                    onClick={() => nextSection && setActiveSection(nextSection)}
                    className={`px-4 py-2 rounded-xl border flex items-center gap-2 text-xs font-mono-tech transition-all ${
                      nextSection
                        ? 'bg-amber-500/20 border-amber-500/40 text-amber-200 hover:bg-amber-500/30'
                        : 'opacity-40 cursor-not-allowed bg-slate-950 border-slate-850 text-slate-600'
                    }`}
                  >
                    <span className="hidden sm:inline">Nächster Abschnitt</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              );
            })()}
          </div>
        </div>
      </div>

      {/* 6. Personal Reflection Studio & 10 Dimensions of Respect (featured in Dankeschön Mode) */}
      {viewMode === 'dankeschoen' && (
        <PersonalReflectionStudio />
      )}
    </div>
  );
};
