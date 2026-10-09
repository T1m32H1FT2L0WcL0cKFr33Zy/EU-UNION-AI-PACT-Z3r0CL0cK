import React, { useState, useMemo } from 'react';
import { COOPERATION_PAPER_53, DocumentSection } from '../data/cooperationPaper53Data';
import { TRUSTED_ORBITS_KONZEPT_35 } from '../data/trustedOrbitsKonzept35Data';
import { CODEX_INFORMATION_PAPER_20 } from '../data/codexInformationPaper20Data';
import { ALL_STRATEGIC_FRAMEWORK_SECTIONS } from '../data/strategicFrameworkPersonalData';
import { GEDANKENEXPERIMENT_55_SECTIONS } from '../data/gedankenexperiment55Data';
import {
  GEDANKENEXPERIMENT_MEISTERFASSUNG_17,
  GEDANKENEXPERIMENT_VERTIEFUNG_EBENEN,
  GEDANKENEXPERIMENT_KERNYTHESEN_SECTIONS,
} from '../data/gedankenexperimentErweiterungData';
import {
  GOLD_PLATIN_DIAMANTFADEN_15_SECTIONS,
  VIER_THEMENFELDER_KREISLAUF_SECTIONS,
  DANKESCHOEN_UND_SCHLUSS_SECTIONS,
} from '../data/gedankenexperimentFadenData';
import { OFFICIAL_LETTERS_DATA, OfficialLetter } from '../data/officialLettersData';
import { ENGINEERING_PODS_40, WORKSTREAMS_DATA, EngineeringPod } from '../data/enterpriseBlueprintData';
import { OFFICIAL_AUTHOR, OFFICIAL_LICENSE } from '../data/paperContent';
import {
  BookOpen,
  Bookmark,
  Copy,
  Check,
  ShieldCheck,
  Sparkles,
  FileText,
  ChevronRight,
  ChevronLeft,
  Mail,
  Cpu,
  Layers,
  Search,
  ExternalLink,
  Filter,
  Heart,
  Lock,
  Lightbulb,
} from 'lucide-react';

type DocumentType =
  | 'gedankenexperiment-dank'
  | 'gedankenexperiment-faden'
  | 'gedankenexperiment-vier-ebenen'
  | 'gedankenexperiment-meister'
  | 'gedankenexperiment-vertiefung'
  | 'gedankenexperiment-thesen'
  | 'gedankenexperiment-55'
  | 'strategischer-rahmen'
  | 'cooperation-53'
  | 'konzept-35'
  | 'codex-20'
  | 'letters'
  | 'pods-40';

interface PaperReaderViewProps {
  searchQuery: string;
}

export const PaperReaderView: React.FC<PaperReaderViewProps> = ({ searchQuery: externalSearchQuery }) => {
  const [activeDocType, setActiveDocType] = useState<DocumentType>('gedankenexperiment-meister');
  const [internalSearch, setInternalSearch] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [bookmarkedIds, setBookmarkedIds] = useState<number[]>([]);
  const [copied, setCopied] = useState<boolean>(false);

  // Active section for documents
  const [selectedSectionDank, setSelectedSectionDank] = useState<DocumentSection>(DANKESCHOEN_UND_SCHLUSS_SECTIONS[0]);
  const [selectedSectionFaden, setSelectedSectionFaden] = useState<DocumentSection>(GOLD_PLATIN_DIAMANTFADEN_15_SECTIONS[0]);
  const [selectedSectionVierEbenen, setSelectedSectionVierEbenen] = useState<DocumentSection>(VIER_THEMENFELDER_KREISLAUF_SECTIONS[0]);
  const [selectedSectionMeister, setSelectedSectionMeister] = useState<DocumentSection>(GEDANKENEXPERIMENT_MEISTERFASSUNG_17[0]);
  const [selectedSectionVertiefung, setSelectedSectionVertiefung] = useState<DocumentSection>(GEDANKENEXPERIMENT_VERTIEFUNG_EBENEN[0]);
  const [selectedSectionThesen, setSelectedSectionThesen] = useState<DocumentSection>(GEDANKENEXPERIMENT_KERNYTHESEN_SECTIONS[0]);
  const [selectedSectionGedanken, setSelectedSectionGedanken] = useState<DocumentSection>(GEDANKENEXPERIMENT_55_SECTIONS[0]);
  const [selectedSectionRahmen, setSelectedSectionRahmen] = useState<DocumentSection>(ALL_STRATEGIC_FRAMEWORK_SECTIONS[0]);
  const [selectedSection53, setSelectedSection53] = useState<DocumentSection>(COOPERATION_PAPER_53[0]);
  const [selectedSection35, setSelectedSection35] = useState<DocumentSection>(TRUSTED_ORBITS_KONZEPT_35[0]);
  const [selectedSection20, setSelectedSection20] = useState<DocumentSection>(CODEX_INFORMATION_PAPER_20[0]);

  // Active letter for Letters
  const [selectedLetterId, setSelectedLetterId] = useState<string>('letter-en-universal');

  // Filter for Pods
  const [podDomainFilter, setPodDomainFilter] = useState<string>('ALL');

  const combinedSearch = (externalSearchQuery || internalSearch).toLowerCase().trim();

  // Handle current document data
  const currentSections = useMemo(() => {
    if (activeDocType === 'gedankenexperiment-dank') return DANKESCHOEN_UND_SCHLUSS_SECTIONS;
    if (activeDocType === 'gedankenexperiment-faden') return GOLD_PLATIN_DIAMANTFADEN_15_SECTIONS;
    if (activeDocType === 'gedankenexperiment-vier-ebenen') return VIER_THEMENFELDER_KREISLAUF_SECTIONS;
    if (activeDocType === 'gedankenexperiment-meister') return GEDANKENEXPERIMENT_MEISTERFASSUNG_17;
    if (activeDocType === 'gedankenexperiment-vertiefung') return GEDANKENEXPERIMENT_VERTIEFUNG_EBENEN;
    if (activeDocType === 'gedankenexperiment-thesen') return GEDANKENEXPERIMENT_KERNYTHESEN_SECTIONS;
    if (activeDocType === 'gedankenexperiment-55') return GEDANKENEXPERIMENT_55_SECTIONS;
    if (activeDocType === 'strategischer-rahmen') return ALL_STRATEGIC_FRAMEWORK_SECTIONS;
    if (activeDocType === 'cooperation-53') return COOPERATION_PAPER_53;
    if (activeDocType === 'konzept-35') return TRUSTED_ORBITS_KONZEPT_35;
    if (activeDocType === 'codex-20') return CODEX_INFORMATION_PAPER_20;
    return [];
  }, [activeDocType]);

  const activeSection = useMemo(() => {
    if (activeDocType === 'gedankenexperiment-dank') return selectedSectionDank;
    if (activeDocType === 'gedankenexperiment-faden') return selectedSectionFaden;
    if (activeDocType === 'gedankenexperiment-vier-ebenen') return selectedSectionVierEbenen;
    if (activeDocType === 'gedankenexperiment-meister') return selectedSectionMeister;
    if (activeDocType === 'gedankenexperiment-vertiefung') return selectedSectionVertiefung;
    if (activeDocType === 'gedankenexperiment-thesen') return selectedSectionThesen;
    if (activeDocType === 'gedankenexperiment-55') return selectedSectionGedanken;
    if (activeDocType === 'strategischer-rahmen') return selectedSectionRahmen;
    if (activeDocType === 'cooperation-53') return selectedSection53;
    if (activeDocType === 'konzept-35') return selectedSection35;
    if (activeDocType === 'codex-20') return selectedSection20;
    return GEDANKENEXPERIMENT_MEISTERFASSUNG_17[0];
  }, [
    activeDocType,
    selectedSectionDank,
    selectedSectionFaden,
    selectedSectionVierEbenen,
    selectedSectionMeister,
    selectedSectionVertiefung,
    selectedSectionThesen,
    selectedSectionGedanken,
    selectedSectionRahmen,
    selectedSection53,
    selectedSection35,
    selectedSection20,
  ]);

  const setActiveSection = (sec: DocumentSection) => {
    if (activeDocType === 'gedankenexperiment-dank') setSelectedSectionDank(sec);
    if (activeDocType === 'gedankenexperiment-faden') setSelectedSectionFaden(sec);
    if (activeDocType === 'gedankenexperiment-vier-ebenen') setSelectedSectionVierEbenen(sec);
    if (activeDocType === 'gedankenexperiment-meister') setSelectedSectionMeister(sec);
    if (activeDocType === 'gedankenexperiment-vertiefung') setSelectedSectionVertiefung(sec);
    if (activeDocType === 'gedankenexperiment-thesen') setSelectedSectionThesen(sec);
    if (activeDocType === 'gedankenexperiment-55') setSelectedSectionGedanken(sec);
    if (activeDocType === 'strategischer-rahmen') setSelectedSectionRahmen(sec);
    if (activeDocType === 'cooperation-53') setSelectedSection53(sec);
    if (activeDocType === 'konzept-35') setSelectedSection35(sec);
    if (activeDocType === 'codex-20') setSelectedSection20(sec);
  };

  const categories = useMemo(() => {
    const cats = Array.from(new Set(currentSections.map((s) => s.category)));
    return ['ALL', ...cats];
  }, [currentSections]);

  const filteredSections = useMemo(() => {
    return currentSections.filter((sec) => {
      const matchesSearch =
        combinedSearch === '' ||
        sec.title.toLowerCase().includes(combinedSearch) ||
        sec.content.toLowerCase().includes(combinedSearch) ||
        sec.pillar.toLowerCase().includes(combinedSearch) ||
        sec.category.toLowerCase().includes(combinedSearch);

      const matchesCategory = selectedCategory === 'ALL' || sec.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [currentSections, combinedSearch, selectedCategory]);

  const toggleBookmark = (id: number) => {
    if (bookmarkedIds.includes(id)) {
      setBookmarkedIds(bookmarkedIds.filter((bId) => bId !== id));
    } else {
      setBookmarkedIds([...bookmarkedIds, id]);
    }
  };

  const handleCopyCitation = (title: string) => {
    const citationText = `"${title}" - Official Specification by ${OFFICIAL_AUTHOR}. License: ${OFFICIAL_LICENSE}. TRUSTED ORBITS Framework.`;
    navigator.clipboard.writeText(citationText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const selectedLetter = OFFICIAL_LETTERS_DATA.find((l) => l.id === selectedLetterId) || OFFICIAL_LETTERS_DATA[0];

  const filteredPods = useMemo(() => {
    return ENGINEERING_PODS_40.filter((pod) => {
      const matchesDomain = podDomainFilter === 'ALL' || pod.domain === podDomainFilter;
      const matchesSearch =
        combinedSearch === '' ||
        pod.name.toLowerCase().includes(combinedSearch) ||
        pod.mission.toLowerCase().includes(combinedSearch) ||
        pod.technologies.some((t) => t.toLowerCase().includes(combinedSearch)) ||
        pod.leadDiscipline.toLowerCase().includes(combinedSearch);
      return matchesDomain && matchesSearch;
    });
  }, [podDomainFilter, combinedSearch]);

  // Navigate next/previous section
  const handleNavSection = (direction: 'prev' | 'next') => {
    const currentIndex = currentSections.findIndex((s) => s.id === activeSection.id);
    if (currentIndex === -1) return;
    if (direction === 'prev' && currentIndex > 0) {
      setActiveSection(currentSections[currentIndex - 1]);
    } else if (direction === 'next' && currentIndex < currentSections.length - 1) {
      setActiveSection(currentSections[currentIndex + 1]);
    }
  };

  return (
    <div className="w-full glass-panel rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-2xl space-y-6">
      
      {/* Top Banner & Multi-Document Selector */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6 border-b border-slate-800/80 pb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="p-2.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300">
              <BookOpen className="w-6 h-6" />
            </span>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold font-heading text-white">
                Comprehensive Institutional Corpus & Document Archive
              </h2>
              <p className="text-xs text-slate-400 font-mono-tech mt-0.5">
                Commission by {OFFICIAL_AUTHOR} (Germany) • License: {OFFICIAL_LICENSE}
              </p>
            </div>
          </div>
        </div>

        {/* Local Search input */}
        <div className="relative min-w-[260px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search all papers, sections, pods..."
            value={internalSearch}
            onChange={(e) => setInternalSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-900 border border-slate-700 rounded-xl text-slate-200 font-mono-tech focus:outline-none focus:border-amber-400"
          />
        </div>
      </div>

      {/* Document Switcher Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none font-mono-tech text-xs">
        <button
          onClick={() => {
            setActiveDocType('gedankenexperiment-dank');
            setSelectedCategory('ALL');
          }}
          className={`px-4 py-2.5 rounded-xl border flex items-center gap-2 whitespace-nowrap transition-all ${
            activeDocType === 'gedankenexperiment-dank'
              ? 'bg-gradient-to-r from-rose-500/30 via-amber-500/20 to-purple-500/30 text-rose-100 border-rose-400/80 shadow-md font-bold scale-[1.02]'
              : 'bg-slate-900/60 text-rose-300/80 border-slate-800 hover:text-rose-200 hover:bg-slate-800/60'
          }`}
        >
          <Heart className="w-4 h-4 text-rose-400 animate-pulse" />
          <span>Gigantisches Dankeschön & Frieden</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-950 text-rose-300 font-bold border border-rose-500/40">
            Schluss & Dank
          </span>
        </button>

        <button
          onClick={() => {
            setActiveDocType('gedankenexperiment-faden');
            setSelectedCategory('ALL');
          }}
          className={`px-4 py-2.5 rounded-xl border flex items-center gap-2 whitespace-nowrap transition-all ${
            activeDocType === 'gedankenexperiment-faden'
              ? 'bg-gradient-to-r from-amber-500/30 via-sky-500/20 to-purple-500/30 text-amber-100 border-amber-400/80 shadow-md font-bold scale-[1.02]'
              : 'bg-slate-900/60 text-amber-300/80 border-slate-800 hover:text-amber-200 hover:bg-slate-800/60'
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
          <span>Gold, Platin & Diamant</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-950 text-amber-300 font-bold border border-amber-500/40">
            15 Kapitel
          </span>
        </button>

        <button
          onClick={() => {
            setActiveDocType('gedankenexperiment-vier-ebenen');
            setSelectedCategory('ALL');
          }}
          className={`px-4 py-2.5 rounded-xl border flex items-center gap-2 whitespace-nowrap transition-all ${
            activeDocType === 'gedankenexperiment-vier-ebenen'
              ? 'bg-gradient-to-r from-sky-500/30 via-amber-500/20 to-purple-500/30 text-sky-100 border-sky-400/80 shadow-md font-bold scale-[1.02]'
              : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <Layers className="w-4 h-4 text-sky-400" />
          <span>4 Themenfelder (Kreislauf)</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-950 text-sky-300 font-bold border border-sky-500/40">
            Systemmodell
          </span>
        </button>

        <button
          onClick={() => {
            setActiveDocType('gedankenexperiment-meister');
            setSelectedCategory('ALL');
          }}
          className={`px-4 py-2.5 rounded-xl border flex items-center gap-2 whitespace-nowrap transition-all ${
            activeDocType === 'gedankenexperiment-meister'
              ? 'bg-gradient-to-r from-amber-500/30 via-rose-500/20 to-amber-500/30 text-amber-100 border-amber-400/80 shadow-md font-bold scale-[1.02]'
              : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <Lightbulb className="w-4 h-4 text-amber-400" />
          <span>Meisterfassung (17 Kap. & Modell)</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-950 text-amber-300 font-bold border border-amber-500/40">
            17 Kapitel
          </span>
        </button>

        <button
          onClick={() => {
            setActiveDocType('gedankenexperiment-vertiefung');
            setSelectedCategory('ALL');
          }}
          className={`px-4 py-2.5 rounded-xl border flex items-center gap-2 whitespace-nowrap transition-all ${
            activeDocType === 'gedankenexperiment-vertiefung'
              ? 'bg-gradient-to-r from-rose-500/25 via-purple-500/20 to-amber-500/25 text-rose-100 border-rose-400/80 shadow-md font-bold scale-[1.02]'
              : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <Heart className="w-4 h-4 text-rose-400" />
          <span>Vertiefungsebenen (7 Essays)</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-950 text-rose-300 font-bold border border-rose-500/40">
            7 Essays
          </span>
        </button>

        <button
          onClick={() => {
            setActiveDocType('gedankenexperiment-thesen');
            setSelectedCategory('ALL');
          }}
          className={`px-4 py-2.5 rounded-xl border flex items-center gap-2 whitespace-nowrap transition-all ${
            activeDocType === 'gedankenexperiment-thesen'
              ? 'bg-amber-500/20 text-amber-200 border-amber-400/60 shadow-md font-bold scale-[1.02]'
              : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <Check className="w-4 h-4 text-emerald-400" />
          <span>14 Kernthesen</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-950 text-emerald-300 font-bold border border-emerald-500/40">
            14 Thesen
          </span>
        </button>

        <button
          onClick={() => {
            setActiveDocType('gedankenexperiment-55');
            setSelectedCategory('ALL');
          }}
          className={`px-4 py-2.5 rounded-xl border flex items-center gap-2 whitespace-nowrap transition-all ${
            activeDocType === 'gedankenexperiment-55'
              ? 'bg-amber-500/25 text-amber-100 border-amber-400/80 shadow-md font-bold scale-[1.02]'
              : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>55 Kapitel Urwerk</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-950 text-amber-300">
            55 Kap.
          </span>
        </button>

        <button
          onClick={() => {
            setActiveDocType('strategischer-rahmen');
            setSelectedCategory('ALL');
          }}
          className={`px-4 py-2.5 rounded-xl border flex items-center gap-2 whitespace-nowrap transition-all ${
            activeDocType === 'strategischer-rahmen'
              ? 'bg-amber-500/20 text-amber-200 border-amber-400/50 shadow-md font-bold scale-[1.02]'
              : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <Heart className="w-4 h-4 text-rose-400" />
          <span>Strategischer Rahmen (Ich)</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-950 text-amber-300 border border-amber-500/30">
            59 Kapitel
          </span>
        </button>

        <button
          onClick={() => {
            setActiveDocType('cooperation-53');
            setSelectedCategory('ALL');
          }}
          className={`px-4 py-2.5 rounded-xl border flex items-center gap-2 whitespace-nowrap transition-all ${
            activeDocType === 'cooperation-53'
              ? 'bg-amber-500/20 text-amber-200 border-amber-400/50 shadow-md font-bold scale-[1.02]'
              : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <FileText className="w-4 h-4 text-amber-400" />
          <span>Cooperation & Recognition</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-950 text-amber-300 border border-amber-500/30">
            53 Chapters
          </span>
        </button>

        <button
          onClick={() => {
            setActiveDocType('konzept-35');
            setSelectedCategory('ALL');
          }}
          className={`px-4 py-2.5 rounded-xl border flex items-center gap-2 whitespace-nowrap transition-all ${
            activeDocType === 'konzept-35'
              ? 'bg-amber-500/20 text-amber-200 border-amber-400/50 shadow-md font-bold scale-[1.02]'
              : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <Layers className="w-4 h-4 text-sky-400" />
          <span>Plattformkonzept (3D & Tech)</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-950 text-sky-300 border border-sky-500/30">
            35 Kapitel
          </span>
        </button>

        <button
          onClick={() => {
            setActiveDocType('codex-20');
            setSelectedCategory('ALL');
          }}
          className={`px-4 py-2.5 rounded-xl border flex items-center gap-2 whitespace-nowrap transition-all ${
            activeDocType === 'codex-20'
              ? 'bg-amber-500/20 text-amber-200 border-amber-400/50 shadow-md font-bold scale-[1.02]'
              : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Codex Information Paper</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-950 text-emerald-300 border border-emerald-500/30">
            20 Sections
          </span>
        </button>

        <button
          onClick={() => setActiveDocType('letters')}
          className={`px-4 py-2.5 rounded-xl border flex items-center gap-2 whitespace-nowrap transition-all ${
            activeDocType === 'letters'
              ? 'bg-amber-500/20 text-amber-200 border-amber-400/50 shadow-md font-bold scale-[1.02]'
              : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <Mail className="w-4 h-4 text-purple-400" />
          <span>Diplomatic Cover Letters</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-950 text-purple-300 border border-purple-500/30">
            EN & DE
          </span>
        </button>

        <button
          onClick={() => setActiveDocType('pods-40')}
          className={`px-4 py-2.5 rounded-xl border flex items-center gap-2 whitespace-nowrap transition-all ${
            activeDocType === 'pods-40'
              ? 'bg-amber-500/20 text-amber-200 border-amber-400/50 shadow-md font-bold scale-[1.02]'
              : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          <Cpu className="w-4 h-4 text-amber-400" />
          <span>40 Engineering Pods</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-950 text-amber-300 border border-amber-500/30">
            Scaling Blueprint
          </span>
        </button>
      </div>

      {/* VIEW 1, 2, 3, 0: SECTION-BASED DOCUMENTS (59, 53, 35, 20) */}
      {(activeDocType === 'strategischer-rahmen' || activeDocType === 'cooperation-53' || activeDocType === 'konzept-35' || activeDocType === 'codex-20') && (
        <div className="space-y-6">
          
          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 font-mono-tech text-xs scrollbar-none">
            <span className="text-slate-500 text-[11px] flex items-center gap-1 pr-2">
              <Filter className="w-3 h-3" /> Category:
            </span>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 rounded-lg border transition-all ${
                  selectedCategory === cat
                    ? 'bg-amber-500/20 text-amber-200 border-amber-400/50 font-bold'
                    : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Main Layout: Sidebar Section List + Main Reading Stage */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left Sidebar: Chapters Index (4 of 12 cols) */}
            <div className="lg:col-span-4 space-y-2 max-h-[700px] overflow-y-auto pr-2 font-mono-tech border-r border-slate-800/60">
              <div className="text-[11px] uppercase text-slate-400 tracking-wider px-2 py-1 flex items-center justify-between border-b border-slate-800 pb-2">
                <span>Table of Contents</span>
                <span className="text-amber-400 font-bold">{filteredSections.length} Sections</span>
              </div>

              {filteredSections.map((sec) => {
                const isSelected = activeSection.id === sec.id;
                const isBookmarked = bookmarkedIds.includes(sec.id);

                return (
                  <div
                    key={sec.id}
                    onClick={() => setActiveSection(sec)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between group ${
                      isSelected
                        ? 'bg-amber-500/20 text-amber-200 border-amber-400/50 shadow-md font-bold'
                        : 'bg-slate-900/60 text-slate-400 border-slate-800/80 hover:bg-slate-850 hover:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-[10px] font-bold text-amber-400/80 shrink-0 w-6">
                        {sec.sectionNumber}
                      </span>
                      <div className="truncate">
                        <div className="text-xs truncate">{sec.title.replace(/^\d+\.\s*/, '')}</div>
                        <div className="text-[10px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                          <span>{sec.pillar}</span>
                          <span>•</span>
                          <span>{sec.category}</span>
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

            {/* Right Pane: Complete Reading Document View (8 of 12 cols) */}
            <div className="lg:col-span-8 glass-panel bg-slate-950/80 rounded-2xl border border-slate-800 p-6 sm:p-8 flex flex-col justify-between space-y-6">
              
              <div className="space-y-6">
                {/* Section Meta & Copy Citation */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800 font-mono-tech text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/40 font-bold flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      {activeSection.pillar}
                    </span>
                    <span className="px-2.5 py-1 rounded-md bg-slate-900 border border-slate-700 text-slate-300">
                      Category: {activeSection.category}
                    </span>
                    <span className="text-slate-500 text-[11px]">
                      Section ID #{activeSection.id}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleCopyCitation(activeSection.title)}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-amber-400 text-slate-300 hover:text-white transition-all flex items-center gap-1.5 text-xs font-mono-tech"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-amber-400" />}
                      <span>{copied ? 'Citation Copied!' : 'Copy Citation'}</span>
                    </button>
                  </div>
                </div>

                {/* Section Title */}
                <div>
                  <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold font-heading text-white leading-tight">
                    {activeSection.title}
                  </h3>
                  {activeSection.summary && (
                    <p className="text-sm text-amber-200/80 font-mono-tech mt-2 leading-relaxed">
                      {activeSection.summary}
                    </p>
                  )}
                </div>

                {/* Section Key Highlights */}
                {activeSection.highlights && activeSection.highlights.length > 0 && (
                  <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
                    <span className="text-xs font-mono-tech font-bold text-amber-300 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      <span>Key Architectural & Policy Highlights:</span>
                    </span>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono-tech text-slate-300">
                      {activeSection.highlights.map((h, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <span className="text-amber-400 mt-0.5">•</span>
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Unabridged Verbatim Section Content */}
                <div className="prose prose-invert max-w-none text-sm sm:text-base text-slate-200 leading-relaxed font-sans whitespace-pre-line space-y-4 border-t border-slate-800/60 pt-4">
                  {activeSection.content}
                </div>
              </div>

              {/* Navigation Arrows & Legal Footer */}
              <div className="pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono-tech">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleNavSection('prev')}
                    className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 hover:border-amber-400 text-slate-300 hover:text-white transition-all flex items-center gap-1 text-xs"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Previous</span>
                  </button>
                  <button
                    onClick={() => handleNavSection('next')}
                    className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 hover:border-amber-400 text-slate-300 hover:text-white transition-all flex items-center gap-1 text-xs"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="text-[11px] text-slate-400 text-center sm:text-right">
                  <span className="text-amber-300 font-semibold">Commission by {OFFICIAL_AUTHOR} (Germany)</span>
                  <span className="mx-2">•</span>
                  <span>License: {OFFICIAL_LICENSE}</span>
                </div>
              </div>

            </div>

          </div>

        </div>
      )}

      {/* VIEW 4: DIPLOMATIC COVER LETTERS (UNIVERSAL EN & DE) */}
      {activeDocType === 'letters' && (
        <div className="space-y-6">
          {/* Language Selector */}
          <div className="flex items-center gap-2 border-b border-slate-800 pb-4">
            <button
              onClick={() => setSelectedLetterId('letter-en-universal')}
              className={`px-4 py-2 rounded-xl border flex items-center gap-2 font-mono-tech text-xs transition-all ${
                selectedLetterId === 'letter-en-universal'
                  ? 'bg-amber-500/20 text-amber-200 border-amber-400/50 font-bold shadow-md'
                  : 'bg-slate-900/70 text-slate-400 border-slate-800 hover:text-slate-200'
              }`}
            >
              <span>🇬🇧 Universal Diplomatic Letter (English)</span>
            </button>
            <button
              onClick={() => setSelectedLetterId('letter-de-official')}
              className={`px-4 py-2 rounded-xl border flex items-center gap-2 font-mono-tech text-xs transition-all ${
                selectedLetterId === 'letter-de-official'
                  ? 'bg-amber-500/20 text-amber-200 border-amber-400/50 font-bold shadow-md'
                  : 'bg-slate-900/70 text-slate-400 border-slate-800 hover:text-slate-200'
              }`}
            >
              <span>🇩🇪 Deutsches Institutionelles Anschreiben (Deutsch)</span>
            </button>
          </div>

          {/* Letter Body Frame */}
          <div className="glass-panel bg-slate-950/90 rounded-2xl border border-slate-800 p-6 sm:p-10 space-y-6 max-w-4xl mx-auto shadow-2xl relative overflow-hidden">
            {/* Subtle Metallic Corner Emblem */}
            <div className="absolute top-6 right-6 opacity-20 pointer-events-none">
              <ShieldCheck className="w-24 h-24 text-amber-400" />
            </div>

            {/* Letter Header */}
            <div className="space-y-3 border-b border-slate-800 pb-6 font-mono-tech">
              <div className="flex items-center justify-between text-xs text-amber-400">
                <span className="font-bold tracking-wider">OFFICIAL DIPLOMATIC DISPATCH</span>
                <span>{selectedLetter.dateOrWave}</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold font-heading text-white">
                {selectedLetter.title}
              </h3>
              <div className="text-xs text-slate-300 space-y-1">
                <div><strong>To:</strong> {selectedLetter.recipient}</div>
                <div><strong>Subject:</strong> {selectedLetter.subject}</div>
                <div><strong>Signatory:</strong> {selectedLetter.signatory}</div>
              </div>
            </div>

            {/* Letter Structured Sections */}
            <div className="space-y-6 text-sm sm:text-base leading-relaxed text-slate-200 font-sans">
              {selectedLetter.sections.map((sec, idx) => (
                <div key={idx} className="space-y-2">
                  <h4 className="text-base sm:text-lg font-bold font-heading text-amber-200">
                    {sec.heading}
                  </h4>
                  <div className="whitespace-pre-line text-slate-300 leading-relaxed font-body">
                    {sec.body}
                  </div>
                </div>
              ))}
            </div>

            {/* Letter Seal & Copy Button */}
            <div className="pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono-tech text-xs">
              <div className="text-slate-400 text-center sm:text-left">
                <p className="text-amber-300 font-semibold">{selectedLetter.signatory}</p>
                <p className="text-[11px] text-slate-500">{selectedLetter.license}</p>
              </div>

              <button
                onClick={() => {
                  const fullText = `${selectedLetter.title}\n\nTo: ${selectedLetter.recipient}\nSubject: ${selectedLetter.subject}\n\n` +
                    selectedLetter.sections.map((s) => `${s.heading}\n${s.body}`).join('\n\n') +
                    `\n\nSignatory: ${selectedLetter.signatory}\nLicense: ${selectedLetter.license}`;
                  navigator.clipboard.writeText(fullText);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2500);
                }}
                className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-700 hover:border-amber-400 text-amber-300 flex items-center gap-2"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Letter Copied to Clipboard!' : 'Copy Full Official Letter'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 5: 40 ENGINEERING PODS & SCALING BLUEPRINT */}
      {activeDocType === 'pods-40' && (
        <div className="space-y-6">
          
          {/* Header & Filter Controls */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4 font-mono-tech">
            <div>
              <h3 className="text-lg font-bold font-heading text-white flex items-center gap-2">
                <Cpu className="w-5 h-5 text-amber-400" />
                <span>40 Multi-Disciplinary Engineering Pods & Workstreams</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Detailed work breakdown structure across Warehouse, Think Tank, Eureka, and Trusted Orbits
              </p>
            </div>

            {/* Domain Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              {['ALL', 'Warehouse', 'Think Tank', 'Eureka', 'Trusted Orbits', 'Governance'].map((dom) => (
                <button
                  key={dom}
                  onClick={() => setPodDomainFilter(dom)}
                  className={`px-3 py-1.5 rounded-lg border transition-all ${
                    podDomainFilter === dom
                      ? 'bg-amber-500/20 text-amber-200 border-amber-400/50 font-bold'
                      : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-slate-200'
                  }`}
                >
                  {dom}
                </button>
              ))}
            </div>
          </div>

          {/* Operational Workstreams Overview Banner */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 font-mono-tech text-xs">
            {WORKSTREAMS_DATA.map((ws) => (
              <div key={ws.id} className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 space-y-1.5">
                <div className="flex items-center justify-between text-[10px] text-amber-400 font-bold">
                  <span>{ws.id.toUpperCase()}</span>
                  <span className="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/30">
                    {ws.status}
                  </span>
                </div>
                <h4 className="font-bold text-slate-200 line-clamp-1">{ws.title}</h4>
                <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">{ws.focus}</p>
              </div>
            ))}
          </div>

          {/* Grid of 40 Pods */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 font-mono-tech">
            {filteredPods.map((pod) => (
              <div
                key={pod.id}
                className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-amber-500/40 transition-all flex flex-col justify-between space-y-3 group shadow-sm hover:shadow-md hover:shadow-amber-500/5"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-amber-400">{pod.podCode}</span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-950 text-slate-300 border border-slate-700 text-[10px]">
                      {pod.domain}
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-white group-hover:text-amber-200 transition-colors">
                    {pod.name}
                  </h4>

                  <p className="text-xs text-slate-300 font-sans leading-relaxed">
                    {pod.mission}
                  </p>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-800/80 text-[11px]">
                  <div>
                    <span className="text-slate-500 text-[10px] uppercase">Tech Stack:</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {pod.technologies.map((t, idx) => (
                        <span key={idx} className="px-1.5 py-0.5 rounded bg-slate-950 text-slate-300 border border-slate-800 text-[10px]">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="text-slate-400 text-[10px]">
                    <span className="text-slate-500">Lead Discipline: </span>
                    <span className="text-slate-300">{pod.leadDiscipline}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>
      )}

    </div>
  );
};
