import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  GOLD_PLATIN_DIAMANTFADEN_15_SECTIONS,
  VIER_THEMENFELDER_KREISLAUF_SECTIONS,
  ACHT_KOMPAKTE_KAPITEL_SECTIONS,
  KERNPROZESS_ROTER_FADEN_SECTIONS,
  ARCHITEKTUR_14_GLIEDERUNG_SECTIONS,
  DANKESCHOEN_UND_SCHLUSS_SECTIONS,
} from '../data/gedankenexperimentFadenData';
import { GEDANKENEXPERIMENT_55_SECTIONS } from '../data/gedankenexperiment55Data';
import {
  GEDANKENEXPERIMENT_MEISTERFASSUNG_17,
  GEDANKENEXPERIMENT_VERTIEFUNG_EBENEN,
  GEDANKENEXPERIMENT_KERNYTHESEN_SECTIONS,
} from '../data/gedankenexperimentErweiterungData';
import { ALL_STRATEGIC_FRAMEWORK_SECTIONS } from '../data/strategicFrameworkPersonalData';
import { SPECIFICATIONS_33_DATA } from '../data/specification33Data';
import { COOPERATION_PAPER_53 } from '../data/cooperationPaper53Data';
import { TRUSTED_ORBITS_KONZEPT_35 } from '../data/trustedOrbitsKonzept35Data';
import { CODEX_INFORMATION_PAPER_20 } from '../data/codexInformationPaper20Data';
import { ActiveTab } from '../types';
import {
  Search,
  X,
  Sparkles,
  Heart,
  Lightbulb,
  FileText,
  Compass,
  ArrowRight,
  Layers,
  Check,
  Tag,
  Radio,
} from 'lucide-react';

interface SearchResultItem {
  id: string;
  title: string;
  category: string;
  source: string;
  sectionNumber?: string;
  snippet: string;
  targetTab: ActiveTab;
  fadenMode?: 'gold-platin-diamant' | 'vier-ebenen' | 'acht-kapitel' | 'roter-faden-7' | 'architektur-14' | 'dankeschoen';
}

interface OmniSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (tab: ActiveTab, fadenMode?: any) => void;
}

export const OmniSearchModal: React.FC<OmniSearchModalProps> = ({
  isOpen,
  onClose,
  onNavigate,
}) => {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  // Handle ESC key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Aggregate searchable corpus
  const allItems: SearchResultItem[] = useMemo(() => {
    const items: SearchResultItem[] = [];

    // 1. Dankeschön & Frieden
    DANKESCHOEN_UND_SCHLUSS_SECTIONS.forEach((s) => {
      items.push({
        id: `dank-${s.id}`,
        title: s.title,
        category: 'Friedensmanifest & Dank',
        source: 'Gigantisches Dankeschön',
        sectionNumber: s.sectionNumber,
        snippet: s.summary || s.content.slice(0, 160) + '...',
        targetTab: 'faden',
        fadenMode: 'dankeschoen',
      });
    });

    // 2. Faden 15
    GOLD_PLATIN_DIAMANTFADEN_15_SECTIONS.forEach((s) => {
      items.push({
        id: `faden15-${s.id}`,
        title: s.title,
        category: 'Gold-, Platin- & Diamantfaden',
        source: '15 Kapitel Fadenwerk',
        sectionNumber: s.sectionNumber,
        snippet: s.summary || s.content.slice(0, 160) + '...',
        targetTab: 'faden',
        fadenMode: 'gold-platin-diamant',
      });
    });

    // 3. 4 Ebenen
    VIER_THEMENFELDER_KREISLAUF_SECTIONS.forEach((s) => {
      items.push({
        id: `ebenen4-${s.id}`,
        title: s.title,
        category: '4 System-Ebenen',
        source: 'Kreislauf Architektur',
        sectionNumber: s.sectionNumber,
        snippet: s.summary || s.content.slice(0, 160) + '...',
        targetTab: 'faden',
        fadenMode: 'vier-ebenen',
      });
    });

    // 4. 8 Kapitel
    ACHT_KOMPAKTE_KAPITEL_SECTIONS.forEach((s) => {
      items.push({
        id: `acht-${s.id}`,
        title: s.title,
        category: '8 Kompakte Kapitel',
        source: 'Synthese & Gesamtordnung',
        sectionNumber: s.sectionNumber,
        snippet: s.summary || s.content.slice(0, 160) + '...',
        targetTab: 'faden',
        fadenMode: 'acht-kapitel',
      });
    });

    // 5. 7 Kernprozess
    KERNPROZESS_ROTER_FADEN_SECTIONS.forEach((s) => {
      items.push({
        id: `kern7-${s.id}`,
        title: s.title,
        category: 'Roter Faden Kernprozess',
        source: '7 Phasen Transformation',
        sectionNumber: s.sectionNumber,
        snippet: s.summary || s.content.slice(0, 160) + '...',
        targetTab: 'faden',
        fadenMode: 'roter-faden-7',
      });
    });

    // 6. 14 Architektur
    ARCHITEKTUR_14_GLIEDERUNG_SECTIONS.forEach((s) => {
      items.push({
        id: `arch14-${s.id}`,
        title: s.title,
        category: '14-teilige Systemarchitektur',
        source: 'Konkrete Bausteine',
        sectionNumber: s.sectionNumber,
        snippet: s.summary || s.content.slice(0, 160) + '...',
        targetTab: 'faden',
        fadenMode: 'architektur-14',
      });
    });

    // 7. Gedankenexperiment 55
    GEDANKENEXPERIMENT_55_SECTIONS.forEach((s) => {
      items.push({
        id: `ge55-${s.id}`,
        title: s.title,
        category: 'Gedankenexperiment (55 Kap.)',
        source: 'Kanonisches Urwerk',
        sectionNumber: s.sectionNumber,
        snippet: s.summary || s.content.slice(0, 160) + '...',
        targetTab: 'gedankengut',
      });
    });

    // 8. Meisterfassung 17
    GEDANKENEXPERIMENT_MEISTERFASSUNG_17.forEach((s) => {
      items.push({
        id: `m17-${s.id}`,
        title: s.title,
        category: 'Meisterfassung (17 Kap.)',
        source: 'Gedankenexperiment Essenz',
        sectionNumber: s.sectionNumber,
        snippet: s.summary || s.content.slice(0, 160) + '...',
        targetTab: 'gedankengut',
      });
    });

    // 9. Strategischer Rahmen Ich
    ALL_STRATEGIC_FRAMEWORK_SECTIONS.forEach((s) => {
      items.push({
        id: `strat-${s.id}`,
        title: s.title,
        category: 'Strategischer Rahmen (Ich)',
        source: 'Daniel Pohl Perspektive',
        sectionNumber: s.sectionNumber,
        snippet: s.summary || s.content.slice(0, 160) + '...',
        targetTab: 'gedankengut',
      });
    });

    // 10. 33 Taxonomies
    Object.entries(SPECIFICATIONS_33_DATA).forEach(([catKey, list]) => {
      list.forEach((item, idx) => {
        items.push({
          id: `spec-${catKey}-${idx}`,
          title: item,
          category: '33x Taxonomie',
          source: catKey,
          snippet: `System-Taxonomie & institutionelle Spezifikation: ${item} unter ${catKey}`,
          targetTab: 'specifications',
        });
      });
    });

    // 11. Cooperation Paper 53
    COOPERATION_PAPER_53.forEach((s) => {
      items.push({
        id: `cp53-${s.id}`,
        title: s.title,
        category: '53x Kooperationspapier',
        source: s.pillar,
        sectionNumber: s.sectionNumber,
        snippet: s.summary || s.content.slice(0, 160) + '...',
        targetTab: 'presentation',
      });
    });

    // 12. Trusted Orbits Konzept 35
    TRUSTED_ORBITS_KONZEPT_35.forEach((s) => {
      items.push({
        id: `tok35-${s.id}`,
        title: s.title,
        category: '35x Trusted Orbits Blueprint',
        source: s.pillar,
        sectionNumber: s.sectionNumber,
        snippet: s.content.slice(0, 160) + '...',
        targetTab: 'presentation',
      });
    });

    // 13. Codex Information Paper 20
    CODEX_INFORMATION_PAPER_20.forEach((s) => {
      items.push({
        id: `cip20-${s.id}`,
        title: s.title,
        category: '20x Codex Informationspapier',
        source: s.pillar,
        sectionNumber: s.sectionNumber,
        snippet: s.content.slice(0, 160) + '...',
        targetTab: 'presentation',
      });
    });

    return items;
  }, []);

  const categories = [
    'ALL',
    'Friedensmanifest & Dank',
    'Gold-, Platin- & Diamantfaden',
    'Gedankenexperiment (55 Kap.)',
    'Strategischer Rahmen (Ich)',
    '33x Taxonomie',
    '53x Kooperationspapier',
    '35x Trusted Orbits Blueprint',
  ];

  const filteredResults = useMemo(() => {
    const q = query.toLowerCase().trim();
    return allItems
      .filter((item) => {
        const matchesCategory =
          selectedCategory === 'ALL' || item.category === selectedCategory;
        if (!matchesCategory) return false;

        if (!q) return true;

        return (
          item.title.toLowerCase().includes(q) ||
          item.snippet.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.source.toLowerCase().includes(q) ||
          (item.sectionNumber && item.sectionNumber.toLowerCase().includes(q))
        );
      })
      .slice(0, 40);
  }, [allItems, query, selectedCategory]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 sm:p-6 md:p-10 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div
        className="w-full max-w-3xl glass-panel bg-slate-900/95 border border-amber-500/40 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Header Bar */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center gap-3 bg-slate-950/60">
          <Search className="w-5 h-5 text-amber-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Globale Suche über alle 15 Faden-Kapitel, 55 Thesen, Manifest, Pods & Taxonomien..."
            className="w-full bg-transparent text-white placeholder-slate-400 text-sm sm:text-base outline-none font-body"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 rounded-lg text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white border border-slate-700 text-xs font-mono-tech flex items-center gap-1"
          >
            <span>ESC</span>
          </button>
        </div>

        {/* Category Pills */}
        <div className="px-4 py-2.5 border-b border-slate-800/80 bg-slate-900/50 flex items-center gap-1.5 overflow-x-auto scrollbar-none text-xs font-mono-tech">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 rounded-full whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-amber-500/25 text-amber-200 border border-amber-400/60 font-bold'
                  : 'bg-slate-800/80 text-slate-400 hover:text-slate-200 border border-slate-700/50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search Results List */}
        <div className="p-3 sm:p-4 overflow-y-auto space-y-2.5 flex-1 divide-y divide-slate-800/40">
          {filteredResults.length === 0 ? (
            <div className="py-12 text-center text-slate-400 space-y-2 font-mono-tech text-xs">
              <Compass className="w-8 h-8 text-slate-600 mx-auto" />
              <p>Keine Einträge für &bdquo;{query}&ldquo; gefunden.</p>
              <p className="text-slate-500">
                Versuche Stichwörter wie &bdquo;Frieden&ldquo;, &bdquo;Respekt&ldquo;, &bdquo;Faden&ldquo;, &bdquo;Souveränität&ldquo; oder &bdquo;Pod&ldquo;.
              </p>
            </div>
          ) : (
            filteredResults.map((item) => (
              <div
                key={item.id}
                onClick={() => {
                  onNavigate(item.targetTab, item.fadenMode);
                  onClose();
                }}
                className="pt-2.5 first:pt-0 p-3 rounded-2xl hover:bg-slate-800/60 border border-transparent hover:border-amber-500/30 transition-all cursor-pointer group flex items-start justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    {item.sectionNumber && (
                      <span className="text-[10px] font-mono-tech px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold">
                        {item.sectionNumber}
                      </span>
                    )}
                    <span className="text-[10px] font-mono-tech uppercase tracking-wider text-slate-400">
                      {item.category}
                    </span>
                    <span className="text-[10px] font-mono-tech text-slate-500">
                      • {item.source}
                    </span>
                  </div>

                  <h4 className="text-sm font-bold font-heading text-white group-hover:text-amber-200 transition-colors">
                    {item.title}
                  </h4>

                  <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                    {item.snippet}
                  </p>
                </div>

                <div className="p-2 rounded-xl bg-slate-950 text-slate-400 group-hover:text-amber-300 group-hover:bg-amber-500/20 transition-all shrink-0 mt-1">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Meta */}
        <div className="p-3 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-xs font-mono-tech text-slate-400">
          <span>{filteredResults.length} Ergebnisse geladen</span>
          <span className="text-amber-400/80">Drücke ESC zum Schließen</span>
        </div>
      </div>
    </div>
  );
};
