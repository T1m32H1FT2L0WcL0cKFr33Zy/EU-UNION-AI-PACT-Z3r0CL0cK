import React, { useState, useMemo, useEffect } from 'react';
import {
  STRATEGISCHER_RAHMEN_SECTIONS,
  ZIELSETZUNG_VERWENDUNGSZWECK_SECTIONS,
  GEDANKENEXPERIMENT_ZITAT_SECTIONS,
  ALL_STRATEGIC_FRAMEWORK_SECTIONS,
} from '../data/strategicFrameworkPersonalData';
import { GEDANKENEXPERIMENT_55_SECTIONS } from '../data/gedankenexperiment55Data';
import {
  GEDANKENEXPERIMENT_MEISTERFASSUNG_17,
  GEDANKENEXPERIMENT_VERTIEFUNG_EBENEN,
  GEDANKENEXPERIMENT_KERNYTHESEN_SECTIONS,
} from '../data/gedankenexperimentErweiterungData';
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
  ShieldCheck,
  Sparkles,
  BookOpen,
  Copy,
  Check,
  Search,
  Filter,
  ChevronRight,
  ChevronLeft,
  Bookmark,
  ExternalLink,
  Lock,
  Heart,
  FileText,
  Compass,
  Layers,
  ScrollText,
  Smile,
  Activity,
  Atom,
  Lightbulb,
  Clock,
  Headphones,
  Type,
} from 'lucide-react';

type SubDocumentGroup = 
  | 'DANKESCHOEN'
  | 'GOLD_PLATIN_DIAMANT_15'
  | 'VIER_EBENEN_KREISLAUF'
  | 'ACHT_KAPITEL'
  | 'KERNPROZESS_7'
  | 'ARCHITEKTUR_14'
  | 'MEISTERFASSUNG_17'
  | 'VERTIEFUNG_7'
  | 'KERNYTHESEN_14'
  | 'GEDANKENEXPERIMENT_55'
  | 'ALL'
  | 'RAHMEN'
  | 'ZIELSETZUNG'
  | 'GEDANKENEXPERIMENT';
type ViewDisplayMode = 'interactive' | 'continuous';

interface StrategicFrameworkIchViewProps {
  initialSearch?: string;
}

export const StrategicFrameworkIchView: React.FC<StrategicFrameworkIchViewProps> = ({ initialSearch = '' }) => {
  const [activeGroup, setActiveGroup] = useState<SubDocumentGroup>('MEISTERFASSUNG_17');
  const [viewMode, setViewMode] = useState<ViewDisplayMode>('interactive');
  const [internalSearch, setInternalSearch] = useState<string>(initialSearch);
  const [selectedSection, setSelectedSection] = useState<DocumentSection>(GEDANKENEXPERIMENT_MEISTERFASSUNG_17[0]);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [bookmarkedIds, setBookmarkedIds] = useState<number[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [fontSizeMode, setFontSizeMode] = useState<'normal' | 'large' | 'huge'>('normal');
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);

  const combinedSearch = internalSearch.toLowerCase().trim();

  // Active pool of sections based on activeGroup
  const baseSections = useMemo(() => {
    switch (activeGroup) {
      case 'DANKESCHOEN':
        return DANKESCHOEN_UND_SCHLUSS_SECTIONS;
      case 'GOLD_PLATIN_DIAMANT_15':
        return GOLD_PLATIN_DIAMANTFADEN_15_SECTIONS;
      case 'VIER_EBENEN_KREISLAUF':
        return VIER_THEMENFELDER_KREISLAUF_SECTIONS;
      case 'ACHT_KAPITEL':
        return ACHT_KOMPAKTE_KAPITEL_SECTIONS;
      case 'KERNPROZESS_7':
        return KERNPROZESS_ROTER_FADEN_SECTIONS;
      case 'ARCHITEKTUR_14':
        return ARCHITEKTUR_14_GLIEDERUNG_SECTIONS;
      case 'MEISTERFASSUNG_17':
        return GEDANKENEXPERIMENT_MEISTERFASSUNG_17;
      case 'VERTIEFUNG_7':
        return GEDANKENEXPERIMENT_VERTIEFUNG_EBENEN;
      case 'KERNYTHESEN_14':
        return GEDANKENEXPERIMENT_KERNYTHESEN_SECTIONS;
      case 'GEDANKENEXPERIMENT_55':
        return GEDANKENEXPERIMENT_55_SECTIONS;
      case 'RAHMEN':
        return STRATEGISCHER_RAHMEN_SECTIONS;
      case 'ZIELSETZUNG':
        return ZIELSETZUNG_VERWENDUNGSZWECK_SECTIONS;
      case 'GEDANKENEXPERIMENT':
        return GEDANKENEXPERIMENT_ZITAT_SECTIONS;
      case 'ALL':
      default:
        return [
          ...DANKESCHOEN_UND_SCHLUSS_SECTIONS,
          ...GOLD_PLATIN_DIAMANTFADEN_15_SECTIONS,
          ...VIER_THEMENFELDER_KREISLAUF_SECTIONS,
          ...ACHT_KOMPAKTE_KAPITEL_SECTIONS,
          ...KERNPROZESS_ROTER_FADEN_SECTIONS,
          ...ARCHITEKTUR_14_GLIEDERUNG_SECTIONS,
          ...GEDANKENEXPERIMENT_MEISTERFASSUNG_17,
          ...GEDANKENEXPERIMENT_VERTIEFUNG_EBENEN,
          ...GEDANKENEXPERIMENT_KERNYTHESEN_SECTIONS,
          ...GEDANKENEXPERIMENT_55_SECTIONS,
          ...ALL_STRATEGIC_FRAMEWORK_SECTIONS,
        ];
    }
  }, [activeGroup]);

  // Categories within current pool
  const availableCategories = useMemo(() => {
    const cats = Array.from(new Set(baseSections.map((s) => s.category)));
    return ['ALL', ...cats];
  }, [baseSections]);

  // Filtered sections
  const filteredSections = useMemo(() => {
    return baseSections.filter((sec) => {
      const matchesSearch =
        combinedSearch === '' ||
        sec.title.toLowerCase().includes(combinedSearch) ||
        sec.content.toLowerCase().includes(combinedSearch) ||
        sec.category.toLowerCase().includes(combinedSearch) ||
        sec.pillar.toLowerCase().includes(combinedSearch) ||
        (sec.summary && sec.summary.toLowerCase().includes(combinedSearch));

      const matchesCategory = selectedCategory === 'ALL' || sec.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [baseSections, combinedSearch, selectedCategory]);

  const toggleBookmark = (id: number) => {
    if (bookmarkedIds.includes(id)) {
      setBookmarkedIds(bookmarkedIds.filter((bId) => bId !== id));
    } else {
      setBookmarkedIds([...bookmarkedIds, id]);
    }
  };

  const handleCopySection = (sec: DocumentSection) => {
    const textToCopy = `### ${sec.title}\n\n${sec.content}\n\n— Zitat / Auszug aus dem Strategischen Lebens-, Resilienz- und Schutzrahmen von ${OFFICIAL_AUTHOR} (Deutschland • EU • Vorbehaltlich NDA & Prüfung).`;
    navigator.clipboard.writeText(textToCopy);
    setCopiedId(sec.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const readingTimeMin = useMemo(() => {
    const words = (selectedSection?.content || '').split(/\s+/).length;
    return Math.max(1, Math.ceil(words / 190));
  }, [selectedSection]);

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

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [selectedSection.id, activeGroup]);

  const handleNav = (dir: 'prev' | 'next') => {
    const idx = filteredSections.findIndex((s) => s.id === selectedSection.id);
    if (idx === -1) return;
    if (dir === 'prev' && idx > 0) {
      setSelectedSection(filteredSections[idx - 1]);
    } else if (dir === 'next' && idx < filteredSections.length - 1) {
      setSelectedSection(filteredSections[idx + 1]);
    }
  };

  return (
    <div className="w-full space-y-8 animate-fadeIn">
      {/* Document Header Card */}
      <div className="w-full glass-panel rounded-3xl p-6 sm:p-8 border border-amber-500/30 shadow-2xl relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-mono-tech uppercase font-bold bg-amber-500/20 text-amber-200 border border-amber-400/50 flex items-center gap-1.5 shadow-sm">
                <Lock className="w-3.5 h-3.5 text-amber-400" />
                Vollständig in Ich-Perspektive • Ausbaufähiges Gedankengut
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-mono-tech bg-slate-900 text-slate-300 border border-slate-700 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Streng vertraulich • Vorbehaltlich NDA & Prüfung
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-mono-tech bg-purple-500/15 text-purple-300 border border-purple-500/30 flex items-center gap-1.5">
                <ScrollText className="w-3.5 h-3.5" />
                Persönliches Zitat & Gedankenexperiment von {OFFICIAL_AUTHOR}
              </span>
            </div>

            <div className="flex items-center gap-2 bg-slate-900/90 border border-slate-700 rounded-xl p-1 text-xs font-mono-tech">
              <button
                onClick={() => setViewMode('interactive')}
                className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                  viewMode === 'interactive'
                    ? 'bg-amber-500/20 text-amber-200 border border-amber-500/40 font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Interaktiver Navigator</span>
              </button>
              <button
                onClick={() => setViewMode('continuous')}
                className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                  viewMode === 'continuous'
                    ? 'bg-amber-500/20 text-amber-200 border border-amber-500/40 font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <ScrollText className="w-3.5 h-3.5" />
                <span>Volltext Lesemodus</span>
              </button>
            </div>
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold font-heading text-white tracking-tight leading-tight">
              Strategischer Lebens-, Resilienz- und Schutzrahmen
            </h1>
            <p className="text-base sm:text-lg text-amber-200/90 font-sans mt-2 font-medium">
              Persönliche Grundlegung, Denkmodell und ausbaufähiges Gedankengut für Deutschland, die Europäische Union und eine gemeinsame globale Verantwortung
            </p>
            <p className="text-xs sm:text-sm text-slate-300 mt-2 font-mono-tech leading-relaxed max-w-4xl">
              Kein fertiger politischer Beschluss und kein administrativer Umsetzungsplan, sondern ein strukturiertes strategisches Denkmodell in der authentischen Ich-Perspektive von {OFFICIAL_AUTHOR}.
            </p>
          </div>

          {/* Key Maxim Banner */}
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs font-mono-tech text-amber-200">
            <div className="flex items-center gap-2.5">
              <Compass className="w-5 h-5 text-amber-400 shrink-0" />
              <div>
                <span className="font-bold text-amber-300 uppercase tracking-wider block text-[10px]">
                  Methodische Leitlinie
                </span>
                <span className="text-slate-200 text-xs sm:text-sm font-semibold">
                  verstehen → strukturieren → prüfen → absichern → nachvollziehbar dokumentieren → kontrolliert weitergeben
                </span>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded bg-slate-950/80 text-amber-300/80 border border-amber-500/30 text-[11px] whitespace-nowrap self-start md:self-auto">
              Gesamtumfang: 59 strukturierte Kapitel & Abschnitte
            </span>
          </div>

          {/* Gedankenexperiment & Strategic Pillars Sub-Document Selector */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/80 font-mono-tech text-xs">
            <button
              onClick={() => {
                setActiveGroup('DANKESCHOEN');
                setSelectedCategory('ALL');
                setSelectedSection(DANKESCHOEN_UND_SCHLUSS_SECTIONS[0]);
              }}
              className={`px-3.5 py-2.5 rounded-xl border transition-all flex items-center gap-2 ${
                activeGroup === 'DANKESCHOEN'
                  ? 'bg-gradient-to-r from-rose-500/35 via-amber-500/25 to-purple-500/30 text-rose-100 border-rose-400 font-bold shadow-lg shadow-rose-500/10'
                  : 'bg-slate-900/80 text-rose-300 border-slate-800 hover:text-white hover:bg-slate-800 hover:border-rose-500/40'
              }`}
            >
              <Heart className="w-4 h-4 text-rose-400 animate-pulse" />
              <span>Gigantisches Dankeschön & Frieden</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-950 text-rose-300 font-bold border border-rose-500/40">
                Schluss & Dank
              </span>
            </button>

            <button
              onClick={() => {
                setActiveGroup('GOLD_PLATIN_DIAMANT_15');
                setSelectedCategory('ALL');
                setSelectedSection(GOLD_PLATIN_DIAMANTFADEN_15_SECTIONS[0]);
              }}
              className={`px-3.5 py-2.5 rounded-xl border transition-all flex items-center gap-2 ${
                activeGroup === 'GOLD_PLATIN_DIAMANT_15'
                  ? 'bg-gradient-to-r from-amber-500/35 via-sky-500/25 to-purple-500/30 text-amber-100 border-amber-400 font-bold shadow-lg shadow-amber-500/10'
                  : 'bg-slate-900/80 text-amber-300 border-slate-800 hover:text-white hover:bg-slate-800 hover:border-amber-500/40'
              }`}
            >
              <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
              <span>Gold-, Platin- & Diamantfaden</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-950 text-amber-300 font-bold border border-amber-500/40">
                15 Kap.
              </span>
            </button>

            <button
              onClick={() => {
                setActiveGroup('VIER_EBENEN_KREISLAUF');
                setSelectedCategory('ALL');
                setSelectedSection(VIER_THEMENFELDER_KREISLAUF_SECTIONS[0]);
              }}
              className={`px-3.5 py-2.5 rounded-xl border transition-all flex items-center gap-2 ${
                activeGroup === 'VIER_EBENEN_KREISLAUF'
                  ? 'bg-gradient-to-r from-sky-500/35 via-amber-500/25 to-purple-500/30 text-sky-100 border-sky-400 font-bold shadow-lg shadow-sky-500/10'
                  : 'bg-slate-900/80 text-sky-300 border-slate-800 hover:text-white hover:bg-slate-800 hover:border-sky-500/40'
              }`}
            >
              <Layers className="w-4 h-4 text-sky-400" />
              <span>4 Themenfelder (Kreislaufsystem)</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-950 text-sky-300 font-bold border border-sky-500/40">
                Systemkreislauf
              </span>
            </button>

            <button
              onClick={() => {
                setActiveGroup('MEISTERFASSUNG_17');
                setSelectedCategory('ALL');
                setSelectedSection(GEDANKENEXPERIMENT_MEISTERFASSUNG_17[0]);
              }}
              className={`px-3.5 py-2.5 rounded-xl border transition-all flex items-center gap-2 ${
                activeGroup === 'MEISTERFASSUNG_17'
                  ? 'bg-gradient-to-r from-amber-500/35 via-rose-500/25 to-amber-500/30 text-amber-100 border-amber-400 font-bold shadow-lg shadow-amber-500/10'
                  : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Lightbulb className="w-4 h-4 text-amber-400" />
              <span>Meisterfassung (17 Kap. & Modell)</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-950 text-amber-300 font-bold border border-amber-500/40">
                17 Kapitel
              </span>
            </button>

            <button
              onClick={() => {
                setActiveGroup('VERTIEFUNG_7');
                setSelectedCategory('ALL');
                setSelectedSection(GEDANKENEXPERIMENT_VERTIEFUNG_EBENEN[0]);
              }}
              className={`px-3.5 py-2.5 rounded-xl border transition-all flex items-center gap-2 ${
                activeGroup === 'VERTIEFUNG_7'
                  ? 'bg-gradient-to-r from-rose-500/35 via-purple-500/25 to-amber-500/30 text-rose-100 border-rose-400 font-bold shadow-lg shadow-rose-500/10'
                  : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Heart className="w-4 h-4 text-rose-400" />
              <span>Vertiefungsebenen (Selbstliebe, Raum, KI)</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-950 text-rose-300 font-bold border border-rose-500/40">
                7 Essays
              </span>
            </button>

            <button
              onClick={() => {
                setActiveGroup('KERNYTHESEN_14');
                setSelectedCategory('ALL');
                setSelectedSection(GEDANKENEXPERIMENT_KERNYTHESEN_SECTIONS[0]);
              }}
              className={`px-3.5 py-2.5 rounded-xl border transition-all flex items-center gap-2 ${
                activeGroup === 'KERNYTHESEN_14'
                  ? 'bg-amber-500/30 text-amber-100 border-amber-400 font-bold shadow-md'
                  : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Check className="w-4 h-4 text-emerald-400" />
              <span>14 Kernthesen & Leitsatz</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-950 text-emerald-300 font-bold border border-emerald-500/40">
                14 Thesen
              </span>
            </button>

            <button
              onClick={() => {
                setActiveGroup('GEDANKENEXPERIMENT_55');
                setSelectedCategory('ALL');
                setSelectedSection(GEDANKENEXPERIMENT_55_SECTIONS[0]);
              }}
              className={`px-3.5 py-2.5 rounded-xl border transition-all flex items-center gap-2 ${
                activeGroup === 'GEDANKENEXPERIMENT_55'
                  ? 'bg-amber-500/30 text-amber-100 border-amber-400 font-bold shadow-md'
                  : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Gedankenexperiment (55 Kap. Urwerk)</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-950 text-amber-300 border border-slate-800">
                55 Kapitel
              </span>
            </button>

            <button
              onClick={() => {
                setActiveGroup('RAHMEN');
                setSelectedCategory('ALL');
                setSelectedSection(STRATEGISCHER_RAHMEN_SECTIONS[0]);
              }}
              className={`px-3.5 py-2.5 rounded-xl border transition-all flex items-center gap-2 ${
                activeGroup === 'RAHMEN'
                  ? 'bg-amber-500/30 text-amber-100 border-amber-400 font-bold shadow-md'
                  : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Compass className="w-4 h-4 text-rose-400" />
              <span>Teil 1: Strategischer Rahmen</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-950 text-rose-300 border border-slate-800">
                24 Kapitel
              </span>
            </button>

            <button
              onClick={() => {
                setActiveGroup('ZIELSETZUNG');
                setSelectedCategory('ALL');
                setSelectedSection(ZIELSETZUNG_VERWENDUNGSZWECK_SECTIONS[0]);
              }}
              className={`px-3.5 py-2.5 rounded-xl border transition-all flex items-center gap-2 ${
                activeGroup === 'ZIELSETZUNG'
                  ? 'bg-amber-500/30 text-amber-100 border-amber-400 font-bold shadow-md'
                  : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:text-white hover:bg-slate-800'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-sky-400" />
              <span>Teil 2: Zielsetzung & Zweck</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-950 text-sky-300 border border-slate-800">
                10 Kapitel
              </span>
            </button>

            <button
              onClick={() => {
                setActiveGroup('GEDANKENEXPERIMENT');
                setSelectedCategory('ALL');
                setSelectedSection(GEDANKENEXPERIMENT_ZITAT_SECTIONS[0]);
              }}
              className={`px-3.5 py-2.5 rounded-xl border transition-all flex items-center gap-2 ${
                activeGroup === 'GEDANKENEXPERIMENT'
                  ? 'bg-amber-500/30 text-amber-100 border-amber-400 font-bold shadow-md'
                  : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:text-white hover:bg-slate-800'
              }`}
            >
              <FileText className="w-4 h-4 text-amber-400" />
              <span>Teil 3: Zitate & Urfassung</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-950 text-amber-300 border border-slate-800">
                26 Abschnitte
              </span>
            </button>

            <button
              onClick={() => {
                setActiveGroup('ALL');
                setSelectedCategory('ALL');
              }}
              className={`px-3.5 py-2.5 rounded-xl border transition-all flex items-center gap-2 ${
                activeGroup === 'ALL'
                  ? 'bg-amber-500/30 text-amber-100 border-amber-400 font-bold shadow-md'
                  : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:text-slate-200'
              }`}
            >
              <Layers className="w-4 h-4 text-amber-400" />
              <span>Gesamtes Gedankengut</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-950 text-amber-300 border border-slate-800 font-bold">
                {GEDANKENEXPERIMENT_MEISTERFASSUNG_17.length +
                  GEDANKENEXPERIMENT_VERTIEFUNG_EBENEN.length +
                  GEDANKENEXPERIMENT_KERNYTHESEN_SECTIONS.length +
                  GEDANKENEXPERIMENT_55_SECTIONS.length +
                  ALL_STRATEGIC_FRAMEWORK_SECTIONS.length} Abschnitte
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 glass-panel p-4 rounded-2xl border border-slate-800">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Im Gedankengut suchen (z. B. Pumpernickel, Atmen, Resilienz, NDA)..."
            value={internalSearch}
            onChange={(e) => setInternalSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-900/90 border border-slate-700 rounded-xl text-slate-200 font-mono-tech focus:outline-none focus:border-amber-400 placeholder:text-slate-500"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto scrollbar-none font-mono-tech text-xs">
          <span className="text-slate-400 text-xs flex items-center gap-1 shrink-0">
            <Filter className="w-3.5 h-3.5" /> Kategorie:
          </span>
          {availableCategories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 rounded-lg border whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-amber-500/20 text-amber-200 border-amber-400/50 font-bold'
                  : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* MODE 1: INTERACTIVE SPLIT EXPLORER */}
      {viewMode === 'interactive' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Table of Contents / Chapter List (4 of 12 cols) */}
          <div className="lg:col-span-4 glass-panel rounded-2xl border border-slate-800 p-4 space-y-2 max-h-[820px] overflow-y-auto font-mono-tech">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800 text-xs text-slate-400 px-1">
              <span className="font-bold text-slate-300">Inhaltsverzeichnis</span>
              <span className="text-amber-400 font-bold">{filteredSections.length} Treffer</span>
            </div>

            {filteredSections.map((sec) => {
              const isSelected = selectedSection.id === sec.id;
              const isBookmarked = bookmarkedIds.includes(sec.id);

              return (
                <div
                  key={sec.id}
                  onClick={() => setSelectedSection(sec)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between group ${
                    isSelected
                      ? 'bg-amber-500/20 text-amber-200 border-amber-400/50 shadow-md font-bold scale-[1.01]'
                      : 'bg-slate-900/60 text-slate-400 border-slate-800/80 hover:bg-slate-850 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-[10px] font-bold text-amber-400/80 shrink-0 w-6">
                      {sec.sectionNumber}
                    </span>
                    <div className="truncate">
                      <div className="text-xs truncate font-medium text-slate-200 group-hover:text-amber-200">
                        {sec.title}
                      </div>
                      <div className="text-[10px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                        <span>{sec.category}</span>
                        <span>•</span>
                        <span>{sec.pillar}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0 ml-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleBookmark(sec.id);
                      }}
                      className={`p-1 rounded transition-colors ${
                        isBookmarked ? 'text-amber-400' : 'text-slate-600 hover:text-slate-300'
                      }`}
                      title="Bookmark"
                    >
                      <Bookmark className="w-3.5 h-3.5 fill-current" />
                    </button>
                    <ChevronRight
                      className={`w-3.5 h-3.5 transition-transform ${
                        isSelected ? 'translate-x-1 text-amber-400' : 'text-slate-600'
                      }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Main Stage Reader (8 of 12 cols) */}
          <div className="lg:col-span-8 glass-panel bg-slate-950/90 rounded-2xl border border-slate-800 p-6 sm:p-8 space-y-6 shadow-xl">
            {/* Top Section Metadata & Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800 font-mono-tech text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/40 font-bold flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {selectedSection.pillar}
                </span>
                <span className="px-2.5 py-1 rounded-md bg-slate-900 border border-slate-700 text-slate-300">
                  Kategorie: {selectedSection.category}
                </span>
                <span className="text-slate-500 text-[11px]">
                  Kapitel #{selectedSection.sectionNumber}
                </span>
                <span className="text-slate-400 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  ~{readingTimeMin} Min. Lesezeit
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Font Size Selector */}
                <div className="flex items-center gap-1 bg-slate-900 border border-slate-700 rounded-lg p-1 text-xs font-mono-tech">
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
                  onClick={() => handleToggleSpeech(`${selectedSection.title}. ${selectedSection.content}`)}
                  className={`px-3 py-1.5 rounded-lg border transition-all flex items-center gap-1.5 text-xs font-mono-tech ${
                    isSpeaking
                      ? 'bg-rose-500/25 text-rose-200 border-rose-400 shadow-md animate-pulse'
                      : 'bg-slate-900 text-slate-400 border-slate-700 hover:text-slate-200'
                  }`}
                  title={isSpeaking ? 'Vorlesen stoppen' : 'Abschnitt auf Deutsch vorlesen lassen'}
                >
                  <Headphones className="w-3.5 h-3.5 text-amber-400" />
                  <span>{isSpeaking ? 'Stopp' : 'Vorlesen'}</span>
                </button>

                <button
                  onClick={() => handleCopySection(selectedSection)}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-amber-400 text-slate-300 hover:text-white transition-all flex items-center gap-1.5 text-xs font-mono-tech"
                >
                  {copiedId === selectedSection.id ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-amber-400" />
                  )}
                  <span>{copiedId === selectedSection.id ? 'Abschnitt kopiert!' : 'Text & Zitat kopieren'}</span>
                </button>
              </div>
            </div>

            {/* If Dankeschön group is active, render the peace sound player */}
            {activeGroup === 'DANKESCHOEN' && (
              <PeaceHarmonicSoundPlayer />
            )}

            {/* Title & Summary */}
            <div className="space-y-2">
              <h2 className="text-2xl sm:text-3xl font-bold font-heading text-white leading-tight">
                {selectedSection.title}
              </h2>
              {selectedSection.summary && (
                <p className="text-sm text-amber-200/90 font-mono-tech leading-relaxed bg-amber-500/10 p-3 rounded-xl border border-amber-500/20">
                  {selectedSection.summary}
                </p>
              )}
            </div>

            {/* Highlights */}
            {selectedSection.highlights && selectedSection.highlights.length > 0 && (
              <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
                <span className="text-xs font-mono-tech font-bold text-amber-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Kernaussagen & Systemprinzipien:</span>
                </span>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono-tech text-slate-300">
                  {selectedSection.highlights.map((h, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="text-amber-400 mt-0.5">•</span>
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* 1:1 Content Body with Clean Typography & Adaptive Font Size */}
            <div
              className={`prose prose-invert max-w-none text-slate-200 font-sans border-t border-slate-800/60 pt-4 space-y-4 ${
                fontSizeMode === 'normal'
                  ? 'text-base leading-relaxed'
                  : fontSizeMode === 'large'
                  ? 'text-lg leading-loose'
                  : 'text-xl leading-loose'
              }`}
            >
              {selectedSection.content.split('\n\n').map((para, idx) => {
                const trimmed = para.trim();
                if (!trimmed) return null;

                // Check if it's a code or diagram block
                if (trimmed.startsWith('```')) {
                  const codeText = trimmed.replace(/^```[a-z]*\n?/i, '').replace(/```$/, '');
                  return (
                    <div key={idx} className="my-4 rounded-xl overflow-hidden border border-amber-500/30 bg-slate-950 p-4 shadow-inner">
                      <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800 text-[10px] font-mono-tech text-amber-400">
                        <span>SYSTEMMODELL & DIAGRAMM</span>
                        <span>DANIEL POHL • KREISLAUFMODELL</span>
                      </div>
                      <pre className="font-mono-tech text-xs text-amber-200 overflow-x-auto leading-relaxed scrollbar-thin">
                        {codeText}
                      </pre>
                    </div>
                  );
                }

                // Check if it's a blockquote
                if (trimmed.startsWith('>')) {
                  const quoteContent = trimmed.replace(/^>\s*/gm, '');
                  return (
                    <blockquote
                      key={idx}
                      className="p-4 rounded-xl bg-gradient-to-r from-amber-500/15 via-rose-500/10 to-amber-500/5 border-l-4 border-amber-400 text-amber-100 font-sans text-base italic leading-relaxed my-4 shadow-sm"
                    >
                      {quoteContent.split('\n').map((line, lIdx) => (
                        <p key={lIdx} className="mb-1 font-medium">
                          {line.replace(/\*\*(.*?)\*\*/g, '$1')}
                        </p>
                      ))}
                    </blockquote>
                  );
                }

                // Check if it's a sub-heading (### or ##)
                if (trimmed.startsWith('### ')) {
                  return (
                    <h4 key={idx} className="text-lg font-bold font-heading text-amber-300 pt-3 pb-1 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                      <span>{trimmed.replace('### ', '')}</span>
                    </h4>
                  );
                }

                // Check if it's a bullet list
                if (trimmed.startsWith('* ') || trimmed.startsWith('- ')) {
                  const items = trimmed.split('\n');
                  return (
                    <ul key={idx} className="space-y-1.5 my-3 pl-4 border-l border-slate-700">
                      {items.map((it, iIdx) => (
                        <li key={iIdx} className="text-slate-300 flex items-start gap-2">
                          <span className="text-amber-400 font-bold">•</span>
                          <span>{it.replace(/^[\*\-]\s+/, '').replace(/\*\*(.*?)\*\*/g, '$1')}</span>
                        </li>
                      ))}
                    </ul>
                  );
                }

                // Normal Paragraph
                return (
                  <p key={idx} className="text-slate-200 leading-relaxed font-normal">
                    {para}
                  </p>
                );
              })}
            </div>

            {/* Bottom Nav Controls & Citation Badge */}
            <div className="pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono-tech">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleNav('prev')}
                  className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 hover:border-amber-400 text-slate-300 hover:text-white transition-all flex items-center gap-1"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Vorheriges Kapitel</span>
                </button>
                <button
                  onClick={() => handleNav('next')}
                  className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 hover:border-amber-400 text-slate-300 hover:text-white transition-all flex items-center gap-1"
                >
                  <span>Nächstes Kapitel</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="text-[11px] text-slate-400 text-center sm:text-right">
                <span className="text-amber-300 font-semibold">Autor: {OFFICIAL_AUTHOR} (Deutschland)</span>
                <span className="mx-2">•</span>
                <span>{OFFICIAL_LICENSE}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODE 2: CONTINUOUS BOOK / FULL-TEXT READER */}
      {viewMode === 'continuous' && (
        <div className="space-y-6 max-w-4xl mx-auto">
          {filteredSections.map((sec) => (
            <div
              key={sec.id}
              id={`section-${sec.id}`}
              className="glass-panel bg-slate-950/90 rounded-2xl border border-slate-800 p-6 sm:p-8 space-y-4 shadow-lg hover:border-amber-500/30 transition-all"
            >
              <div className="flex items-center justify-between gap-3 border-b border-slate-800/80 pb-3 font-mono-tech text-xs">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/40 font-bold">
                    Kapitel {sec.sectionNumber}
                  </span>
                  <span className="text-slate-400">{sec.category}</span>
                </div>

                <button
                  onClick={() => handleCopySection(sec)}
                  className="p-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-amber-400 text-slate-300 hover:text-white text-xs flex items-center gap-1"
                >
                  {copiedId === sec.id ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-amber-400" />
                  )}
                  <span>{copiedId === sec.id ? 'Kopiert' : 'Kopieren'}</span>
                </button>
              </div>

              <h3 className="text-xl sm:text-2xl font-bold font-heading text-white">
                {sec.title}
              </h3>

              <div className="prose prose-invert max-w-none text-base text-slate-200 leading-relaxed font-sans whitespace-pre-line pt-2">
                {sec.content}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* If Dankeschön group is active, render the reflection studio */}
      {activeGroup === 'DANKESCHOEN' && (
        <PersonalReflectionStudio />
      )}
    </div>
  );
};
