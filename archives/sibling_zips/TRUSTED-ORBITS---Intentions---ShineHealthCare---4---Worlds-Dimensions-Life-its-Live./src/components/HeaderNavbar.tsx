import React from 'react';
import {
  MetallicGlowTheme,
  CelestialMode,
  ActiveTab,
} from '../types';
import {
  Sun,
  Moon,
  Sparkles,
  Layers,
  Search,
  Printer,
  ShieldCheck,
  CircleDot,
  Compass,
  Heart,
} from 'lucide-react';
import { OFFICIAL_AUTHOR, OFFICIAL_LICENSE } from '../data/paperContent';

interface HeaderNavbarProps {
  currentTheme: MetallicGlowTheme;
  onThemeChange: (theme: MetallicGlowTheme) => void;
  celestialMode: CelestialMode;
  onCelestialChange: (mode: CelestialMode) => void;
  onOpenCasesModal: () => void;
  onOpenOmniSearch?: () => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
}

export const HeaderNavbar: React.FC<HeaderNavbarProps> = ({
  currentTheme,
  onThemeChange,
  celestialMode,
  onCelestialChange,
  onOpenCasesModal,
  onOpenOmniSearch,
  searchQuery,
  onSearchChange,
  activeTab,
  onTabChange,
}) => {
  const themeColors: Record<MetallicGlowTheme, { name: string; bg: string; border: string }> = {
    gold: { name: 'Gold', bg: 'bg-amber-500/20 text-amber-300', border: 'border-amber-500/50' },
    silver: { name: 'Silver', bg: 'bg-slate-300/20 text-slate-200', border: 'border-slate-300/50' },
    platinum: { name: 'Platinum', bg: 'bg-sky-200/20 text-slate-100', border: 'border-sky-200/50' },
    bronze: { name: 'Bronze', bg: 'bg-amber-700/20 text-amber-400', border: 'border-amber-700/50' },
    copper: { name: 'Copper', bg: 'bg-orange-600/20 text-orange-300', border: 'border-orange-600/50' },
    brass: { name: 'Brass', bg: 'bg-yellow-600/20 text-yellow-300', border: 'border-yellow-600/50' },
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-slate-800/90 backdrop-blur-xl transition-all duration-300 shadow-xl shadow-black/40">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3 space-y-3">
        
        {/* Top Row: Brand & Author info on left, utilities & global controls on right */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          
          {/* Brand & Author Stamp */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-amber-400/30 via-slate-800 to-amber-600/30 border border-amber-400/50 flex items-center justify-center shadow-lg shadow-amber-500/10 shrink-0">
              <Compass className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold font-heading tracking-wide text-white leading-none">
                  TRUSTED ORBITS
                </h1>
                <span className="text-[10px] uppercase font-mono-tech px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/40 font-semibold">
                  Vertraulich • NDA
                </span>
              </div>
              <p className="text-xs text-slate-400 flex flex-wrap items-center gap-1.5 font-mono-tech mt-1">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>Comm. by <strong className="text-slate-200">{OFFICIAL_AUTHOR}</strong></span>
                <span className="text-slate-600">•</span>
                <span className="text-slate-400">{OFFICIAL_LICENSE}</span>
              </p>
            </div>
          </div>

          {/* Right Tools & Global Toggles */}
          <div className="flex flex-wrap items-center gap-2">
            
            {/* Global OmniSearch Button */}
            {onOpenOmniSearch && (
              <button
                onClick={onOpenOmniSearch}
                className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-500/50 text-xs font-mono-tech font-semibold flex items-center gap-2 transition-all shadow-sm hover:scale-[1.02] group"
                title="Globale Suche über alle Werke öffnen (Ctrl+K / Cmd+K)"
              >
                <Search className="w-3.5 h-3.5 text-amber-400 group-hover:scale-110 transition-transform" />
                <span className="inline">Omni-Suche</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-950 text-amber-300 border border-amber-500/50 font-bold">
                  ⌘K
                </span>
              </button>
            )}

            {/* Cases 900x1200 Button */}
            <button
              onClick={onOpenCasesModal}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold font-mono-tech rounded-xl bg-gradient-to-r from-amber-500/25 via-slate-900 to-orange-500/25 border border-amber-400/50 text-amber-200 hover:border-amber-300 hover:bg-slate-800 transition-all shadow-md"
              title="Cases Information im Overlay 900x1200 öffnen"
            >
              <Layers className="w-3.5 h-3.5 text-amber-300" />
              <span>Cases (900×1200)</span>
            </button>

            {/* Metallic Glow Theme Selector */}
            <div className="flex items-center gap-0.5 bg-slate-900/90 p-1 rounded-xl border border-slate-700/80">
              {(['gold', 'silver', 'platinum', 'bronze', 'copper', 'brass'] as MetallicGlowTheme[]).map((theme) => (
                <button
                  key={theme}
                  onClick={() => onThemeChange(theme)}
                  title={`Metallic Light: ${theme.toUpperCase()}`}
                  className={`px-2 py-1 text-[10px] font-mono-tech font-bold uppercase rounded-lg transition-all ${
                    currentTheme === theme
                      ? `${themeColors[theme].bg} ${themeColors[theme].border} border shadow-sm`
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  {theme.slice(0, 3)}
                </button>
              ))}
            </div>

            {/* Celestial Mode Toggle */}
            <div className="flex items-center gap-0.5 bg-slate-900/90 p-1 rounded-xl border border-slate-700/80 text-xs">
              <button
                onClick={() => onCelestialChange('sun')}
                title="Sun Light Mode"
                className={`p-1.5 rounded-lg transition-all ${
                  celestialMode === 'sun'
                    ? 'bg-amber-500/30 text-amber-300 border border-amber-400/50'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onCelestialChange('moon')}
                title="Moon Night Mode"
                className={`p-1.5 rounded-lg transition-all ${
                  celestialMode === 'moon'
                    ? 'bg-sky-500/30 text-sky-200 border border-sky-400/50'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onCelestialChange('stars')}
                title="Cosmic Starfield Mode"
                className={`p-1.5 rounded-lg transition-all ${
                  celestialMode === 'stars'
                    ? 'bg-purple-500/30 text-purple-300 border border-purple-400/50'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Print / Export Button */}
            <button
              onClick={handlePrint}
              title="Print / Save PDF Paper"
              className="p-1.5 rounded-xl bg-slate-900/90 border border-slate-700 text-slate-300 hover:text-white hover:border-amber-400/50 transition-all"
            >
              <Printer className="w-4 h-4" />
            </button>

          </div>
        </div>

        {/* Bottom Row: Tab Navigation with search input */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-2.5 pt-2 border-t border-slate-800/80">
          
          {/* Navigation Tabs - Responsive Wrapping & Clear Hitboxes */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono-tech">
            <button
              onClick={() => onTabChange('faden')}
              className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-2 ${
                activeTab === 'faden'
                  ? 'bg-gradient-to-r from-amber-500/30 via-sky-500/20 to-purple-500/30 text-amber-100 border border-amber-400/90 shadow-md font-bold'
                  : 'bg-slate-900/60 text-amber-300/80 border border-slate-800 hover:text-amber-200 hover:bg-slate-800/70 hover:border-amber-500/30'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
              <span>Gold, Platin & Diamant</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-950 text-amber-300 border border-amber-500/40 font-bold">
                15 Kap.
              </span>
            </button>

            <button
              onClick={() => onTabChange('gedankengut')}
              className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-2 ${
                activeTab === 'gedankengut'
                  ? 'bg-gradient-to-r from-amber-500/25 to-rose-500/20 text-amber-200 border border-amber-500/50 shadow-sm font-bold'
                  : 'bg-slate-900/60 text-slate-300 border border-slate-800 hover:text-white hover:bg-slate-800/70'
              }`}
            >
              <Heart className="w-3.5 h-3.5 text-rose-400" />
              <span>Gedanken & Rahmen (Ich)</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-950 text-amber-300 border border-amber-500/30">
                55+59
              </span>
            </button>

            <button
              onClick={() => onTabChange('presentation')}
              className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-2 ${
                activeTab === 'presentation'
                  ? 'bg-amber-500/25 text-amber-200 border border-amber-500/50 shadow-sm font-bold'
                  : 'bg-slate-900/60 text-slate-300 border border-slate-800 hover:text-white hover:bg-slate-800/70'
              }`}
            >
              <CircleDot className="w-3.5 h-3.5 text-amber-400" />
              <span>Executive Paper</span>
            </button>

            <button
              onClick={() => onTabChange('architecture')}
              className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-2 ${
                activeTab === 'architecture'
                  ? 'bg-amber-500/25 text-amber-200 border border-amber-500/50 shadow-sm font-bold'
                  : 'bg-slate-900/60 text-slate-300 border border-slate-800 hover:text-white hover:bg-slate-800/70'
              }`}
            >
              <Layers className="w-3.5 h-3.5 text-amber-400" />
              <span>3D Graph & Säulen</span>
            </button>

            <button
              onClick={() => onTabChange('audit')}
              className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-2 ${
                activeTab === 'audit'
                  ? 'bg-amber-500/25 text-amber-200 border border-amber-500/50 shadow-sm font-bold'
                  : 'bg-slate-900/60 text-slate-300 border border-slate-800 hover:text-white hover:bg-slate-800/70'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Audit Tool</span>
            </button>

            <button
              onClick={() => onTabChange('swot')}
              className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-2 ${
                activeTab === 'swot'
                  ? 'bg-amber-500/25 text-amber-200 border border-amber-500/50 shadow-sm font-bold'
                  : 'bg-slate-900/60 text-slate-300 border border-slate-800 hover:text-white hover:bg-slate-800/70'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              <span>SWOT Matrix</span>
            </button>

            <button
              onClick={() => onTabChange('metrics')}
              className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-2 ${
                activeTab === 'metrics'
                  ? 'bg-amber-500/25 text-amber-200 border border-amber-500/50 shadow-sm font-bold'
                  : 'bg-slate-900/60 text-slate-300 border border-slate-800 hover:text-white hover:bg-slate-800/70'
              }`}
            >
              <Compass className="w-3.5 h-3.5 text-amber-400" />
              <span>HPC & Assets</span>
            </button>

            <button
              onClick={() => onTabChange('specifications')}
              className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-2 ${
                activeTab === 'specifications'
                  ? 'bg-amber-500/25 text-amber-200 border border-amber-500/50 shadow-sm font-bold'
                  : 'bg-slate-900/60 text-slate-300 border border-slate-800 hover:text-white hover:bg-slate-800/70'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>33× Specs</span>
            </button>
          </div>

          {/* Quick Filter Input */}
          <div className="relative min-w-[200px] lg:w-56 shrink-0">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Abschnitte filtern..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-900/90 border border-slate-700/80 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-400/80 transition-all font-mono-tech"
            />
          </div>

        </div>

      </div>
    </header>
  );
};
