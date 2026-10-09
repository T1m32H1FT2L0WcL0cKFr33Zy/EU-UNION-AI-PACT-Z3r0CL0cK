/**
 * @license
 * Copyright EU IP1-2 BY
 * Commission by Daniel Pohl
 * TRUSTED ORBITS — Global Infrastructure, Governance & Innovation Framework
 */

import React, { useState, useEffect } from 'react';
import { MetallicGlowTheme, CelestialMode, ActiveTab } from './types';
import { HeaderNavbar } from './components/HeaderNavbar';
import { MetallicGlowCanvas } from './components/MetallicGlowCanvas';
import { PaperReaderView } from './components/PaperReaderView';
import { InteractiveKnowledgeGraph } from './components/InteractiveKnowledgeGraph';
import { WaveTimelineAudit } from './components/WaveTimelineAudit';
import { SwotAnalysisGrid } from './components/SwotAnalysisGrid';
import { MetricsTable } from './components/MetricsTable';
import { PillarsOverview } from './components/PillarsOverview';
import { CaseStudyPipModal } from './components/CaseStudyPipModal';
import { Specification33Catalogue } from './components/Specification33Catalogue';
import { StrategicFrameworkIchView } from './components/StrategicFrameworkIchView';
import { GedankenexperimentFadenView } from './components/GedankenexperimentFadenView';
import { OmniSearchModal } from './components/OmniSearchModal';
import { OFFICIAL_AUTHOR, OFFICIAL_LICENSE, OFFICIAL_FRAMEWORK_TITLE } from './data/paperContent';
import {
  ShieldCheck,
  Sparkles,
  Layers,
  Clock,
  ExternalLink,
  ChevronRight,
  Zap,
  Globe,
  Radio,
  FileText,
  Heart,
  Lightbulb,
} from 'lucide-react';

export default function App() {
  const [currentTheme, setCurrentTheme] = useState<MetallicGlowTheme>('gold');
  const [celestialMode, setCelestialMode] = useState<CelestialMode>('stars');
  const [activeTab, setActiveTab] = useState<ActiveTab>('presentation');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isCasesModalOpen, setIsCasesModalOpen] = useState<boolean>(false);
  const [activeCaseId, setActiveCaseId] = useState<string>('CASE-01');
  const [fadenViewMode, setFadenViewMode] = useState<'gold-platin-diamant' | 'vier-ebenen' | 'acht-kapitel' | 'roter-faden-7' | 'architektur-14' | 'dankeschoen'>('gold-platin-diamant');
  const [isOmniSearchOpen, setIsOmniSearchOpen] = useState<boolean>(false);

  // Global hotkey Ctrl+K / Cmd+K for Omni-Search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsOmniSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const themeGlowClass: Record<MetallicGlowTheme, string> = {
    gold: 'border-amber-500/30 shadow-amber-500/10',
    silver: 'border-slate-300/30 shadow-slate-300/10',
    platinum: 'border-sky-200/30 shadow-sky-200/10',
    bronze: 'border-amber-700/30 shadow-amber-700/10',
    copper: 'border-orange-600/30 shadow-orange-600/10',
    brass: 'border-yellow-600/30 shadow-yellow-600/10',
  };

  const themeTextGradient: Record<MetallicGlowTheme, string> = {
    gold: 'from-amber-200 via-yellow-400 to-amber-500',
    silver: 'from-slate-100 via-slate-300 to-slate-400',
    platinum: 'from-sky-100 via-teal-200 to-slate-200',
    bronze: 'from-amber-300 via-amber-600 to-amber-800',
    copper: 'from-orange-200 via-orange-400 to-red-600',
    brass: 'from-yellow-200 via-amber-300 to-yellow-600',
  };

  return (
    <div className="relative min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-amber-500/30 selection:text-amber-200 flex flex-col overflow-x-hidden">
      
      {/* Dynamic Metallic Glow & Celestial Wave Background Canvas */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <MetallicGlowCanvas theme={currentTheme} celestialMode={celestialMode} />
        {/* Subtle glass reflection overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-slate-950/40 to-slate-950 pointer-events-none" />
      </div>

      {/* Global Sticky Header Navbar */}
      <HeaderNavbar
        currentTheme={currentTheme}
        onThemeChange={setCurrentTheme}
        celestialMode={celestialMode}
        onCelestialChange={setCelestialMode}
        onOpenCasesModal={() => setIsCasesModalOpen(true)}
        onOpenOmniSearch={() => setIsOmniSearchOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {/* Main Content Body */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
        
        {/* Apple Glass Hero Presentation Banner */}
        <section className={`w-full glass-panel rounded-3xl p-6 sm:p-8 border ${themeGlowClass[currentTheme]} shadow-2xl transition-all duration-500 relative overflow-hidden`}>
          {/* Decorative Corner Refraction */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-amber-500/10 via-transparent to-transparent rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-10 -left-10 w-72 h-72 bg-gradient-to-tr from-sky-500/10 via-transparent to-transparent rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              {/* Badges */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 text-[11px] font-mono-tech uppercase font-bold rounded-full bg-rose-500/20 text-rose-200 border border-rose-400/50 flex items-center gap-1.5 shadow-sm">
                  <Heart className="w-3.5 h-3.5 text-rose-400" />
                  Friedensmanifest 2026 aktiv
                </span>
                <span className="px-3 py-1 text-[11px] font-mono-tech uppercase font-bold rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/40 flex items-center gap-1.5 shadow-sm">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Interner Arbeitsentwurf (Vertraulich • NDA-Vorbehalt)
                </span>
                <span className="px-2.5 py-0.5 text-[10px] font-mono-tech rounded-full bg-slate-900/90 text-slate-300 border border-slate-700 flex items-center gap-1">
                  <Clock className="w-3 h-3 text-amber-400" />
                  Free Freezy Time Paradigm
                </span>
                <span className="px-2.5 py-0.5 text-[10px] font-mono-tech rounded-full bg-slate-900/90 text-slate-300 border border-slate-700">
                  Reflective Surface: {currentTheme.toUpperCase()}
                </span>
                <span className="px-2.5 py-0.5 text-[10px] font-mono-tech rounded-full bg-slate-900/90 text-slate-300 border border-slate-700">
                  Celestial: {celestialMode.toUpperCase()}
                </span>
              </div>

              {/* Title & Author */}
              <div>
                <h1 className={`text-2xl sm:text-3xl lg:text-4xl font-extrabold font-heading tracking-tight bg-gradient-to-r ${themeTextGradient[currentTheme]} bg-clip-text text-transparent`}>
                  {OFFICIAL_FRAMEWORK_TITLE}
                </h1>
                <p className="text-sm sm:text-base text-slate-300 mt-2 font-body leading-relaxed">
                  Geschütztes internes Arbeitsdossier zu souveräner Architektur, Hochleistungsrechnen,
                  Wissensbewahrung und dezentralen Vertrauensstrukturen — streng vertraulich, nicht zur Weitergabe ohne Geheimhaltungsvereinbarung (NDA) und rechtliche Prüfung.
                </p>
              </div>

              {/* Legal & Attribution Footprint */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono-tech text-slate-400 pt-1">
                <span className="text-amber-300 font-semibold">
                  Commission by: {OFFICIAL_AUTHOR}
                </span>
                <span>•</span>
                <span className="text-slate-300">
                  Copyright License: {OFFICIAL_LICENSE}
                </span>
                <span>•</span>
                <span className="text-slate-400">
                  Architecture: 4-Pillars Sovereign Continuum
                </span>
              </div>
            </div>

            {/* Quick Action Hub */}
            <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
              <button
                onClick={() => {
                  setFadenViewMode('dankeschoen');
                  setActiveTab('faden');
                }}
                className="px-4 py-3 rounded-xl bg-gradient-to-r from-rose-500/35 via-amber-500/25 to-purple-500/35 border border-rose-400/80 hover:border-rose-300 text-rose-100 font-mono-tech text-xs font-bold transition-all shadow-lg hover:shadow-rose-500/25 flex items-center justify-between gap-3 group"
              >
                <div className="flex items-center gap-2">
                  <Heart className="w-4 h-4 text-rose-400 group-hover:scale-110 transition-transform animate-pulse" />
                  <span>Gigantisches Dankeschön & Frieden</span>
                </div>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-950 text-rose-300 border border-rose-500/50 font-bold">
                  Manifest 2026
                </span>
              </button>

              <button
                onClick={() => {
                  setFadenViewMode('gold-platin-diamant');
                  setActiveTab('faden');
                }}
                className="px-4 py-3 rounded-xl bg-gradient-to-r from-amber-500/30 via-sky-500/20 to-purple-500/30 border border-amber-400/80 hover:border-amber-300 text-amber-100 font-mono-tech text-xs font-bold transition-all shadow-lg hover:shadow-amber-500/25 flex items-center justify-between gap-3 group"
              >
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-300 group-hover:scale-110 transition-transform animate-pulse" />
                  <span>Gold-, Platin- & Diamantfaden</span>
                </div>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-950 text-amber-300 border border-amber-500/50 font-bold">
                  15 Kap. + 4 Ebenen
                </span>
              </button>

              <button
                onClick={() => setActiveTab('gedankengut')}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500/20 via-rose-500/15 to-amber-500/20 border border-amber-400/60 hover:border-amber-300 text-amber-100 font-mono-tech text-xs font-semibold transition-all shadow-md hover:shadow-amber-500/10 flex items-center justify-between gap-3 group"
              >
                <div className="flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-amber-300 group-hover:scale-110 transition-transform" />
                  <span>Gedankenexperiment (55 Kap.)</span>
                </div>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-950 text-amber-300 border border-amber-500/30">
                  Meister & Thesen
                </span>
              </button>

              <button
                onClick={() => setActiveTab('gedankengut')}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-500/20 via-slate-900 to-amber-500/20 border border-rose-400/50 hover:border-amber-400 text-amber-200 font-mono-tech text-xs font-semibold transition-all shadow-md hover:shadow-rose-500/10 flex items-center justify-between gap-3 group"
              >
                <div className="flex items-center gap-2">
                  <Heart className="w-4 h-4 text-rose-400 group-hover:scale-110 transition-transform" />
                  <span>Strategischer Rahmen (Ich)</span>
                </div>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-950 text-amber-300 border border-amber-500/30">
                  59 Kap.
                </span>
              </button>

              <button
                onClick={() => setIsCasesModalOpen(true)}
                className="px-4 py-3 rounded-xl bg-gradient-to-r from-amber-500/30 via-slate-900 to-amber-600/30 border border-amber-400/60 hover:border-amber-300 text-amber-200 font-mono-tech text-xs font-bold transition-all shadow-lg hover:shadow-amber-500/20 flex items-center justify-between gap-3 group"
              >
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-amber-300 group-hover:rotate-12 transition-transform" />
                  <span>Cases Paper (900×1200)</span>
                </div>
                <ChevronRight className="w-4 h-4 text-amber-400 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={() => setActiveTab('audit')}
                className="px-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700 hover:border-amber-400/50 text-slate-300 hover:text-white font-mono-tech text-xs transition-all flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2">
                  <Radio className="w-4 h-4 text-sky-400" />
                  <span>Freezy Wave Audit Log</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
              </button>

              <button
                onClick={() => setActiveTab('specifications')}
                className="px-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700 hover:border-amber-400/50 text-slate-300 hover:text-white font-mono-tech text-xs transition-all flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>33× System Taxonomies</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
              </button>
            </div>
          </div>
        </section>

        {/* Tab View Container */}
        <section className="transition-all duration-300">
          
          {/* TAB: Der Gold-, Platin- und Diamantfaden & Die 4 Ebenen */}
          {activeTab === 'faden' && (
            <GedankenexperimentFadenView initialSearch={searchQuery} initialViewMode={fadenViewMode} />
          )}

          {/* TAB: Strategischer Rahmen in Ich-Perspektive (Daniel Pohl) */}
          {activeTab === 'gedankengut' && (
            <StrategicFrameworkIchView initialSearch={searchQuery} />
          )}

          {/* TAB 1: Presentation & Executive Paper */}
          {activeTab === 'presentation' && (
            <div className="space-y-8 animate-fadeIn">
              {/* 4 Pillars Overview Cards */}
              <PillarsOverview currentTheme={currentTheme} />

              {/* Deep Institutional Paper Reader View */}
              <PaperReaderView searchQuery={searchQuery} />
            </div>
          )}

          {/* TAB 2: Architecture & 3D Interactive Graph */}
          {activeTab === 'architecture' && (
            <div className="space-y-8 animate-fadeIn">
              <div className="w-full glass-panel rounded-2xl p-6 border border-slate-800 shadow-xl space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
                  <div>
                    <h2 className="text-xl font-bold font-heading text-white flex items-center gap-2">
                      <Layers className="w-5 h-5 text-amber-400" />
                      4-Pillar Topological Knowledge Graph & Sovereign Mesh
                    </h2>
                    <p className="text-xs text-slate-400 font-mono-tech mt-1">
                      Interactive high-performance node simulation federating Warehouse, Think Tank, Eureka, and Trusted Orbits
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/30 text-xs font-mono-tech">
                    Live Canvas Simulation
                  </span>
                </div>

                <InteractiveKnowledgeGraph
                  currentTheme={currentTheme}
                  onSelectNodeForCaseModal={(nodeId) => {
                    setActiveCaseId(nodeId);
                    setIsCasesModalOpen(true);
                  }}
                />
              </div>

              {/* Pillars architectural breakdown */}
              <PillarsOverview currentTheme={currentTheme} />
            </div>
          )}

          {/* TAB 3: Wave Timeline Audit (Free Freezy Time System) */}
          {activeTab === 'audit' && (
            <div className="space-y-8 animate-fadeIn">
              <WaveTimelineAudit />
            </div>
          )}

          {/* TAB 4: SWOT Strategic Analysis Matrix */}
          {activeTab === 'swot' && (
            <div className="space-y-8 animate-fadeIn">
              <SwotAnalysisGrid />
            </div>
          )}

          {/* TAB 5: HPC & Infrastructure Metrics Table */}
          {activeTab === 'metrics' && (
            <div className="space-y-8 animate-fadeIn">
              <MetricsTable />
            </div>
          )}

          {/* TAB 6: 33x System Design & Architecture Taxonomies */}
          {activeTab === 'specifications' && (
            <div className="space-y-8 animate-fadeIn">
              <Specification33Catalogue />
            </div>
          )}

        </section>

      </main>

      {/* Screen-in-Screen 900x1200 Pixel Case Study Window Modal */}
      <CaseStudyPipModal
        isOpen={isCasesModalOpen}
        onClose={() => setIsCasesModalOpen(false)}
        initialCaseId={activeCaseId}
      />

      {/* Global OmniSearch Modal with Keyboard Shortcut Cmd+K / Ctrl+K */}
      <OmniSearchModal
        isOpen={isOmniSearchOpen}
        onClose={() => setIsOmniSearchOpen(false)}
        onNavigate={(targetTab, fadenMode) => {
          if (fadenMode) {
            setFadenViewMode(fadenMode);
          }
          setActiveTab(targetTab);
        }}
      />

      {/* Official Footprint & Legal Footer */}
      <footer className="relative z-10 w-full glass-panel border-t border-slate-800/80 mt-12 py-8 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6 text-xs font-mono-tech text-slate-400">
          
          <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-slate-950 font-bold text-sm shadow-md">
              TO
            </div>
            <div>
              <p className="font-semibold text-slate-200">
                {OFFICIAL_FRAMEWORK_TITLE}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Harmonic Free Freezy Time Architecture • Multi-Metallic Optical Glow Engine
              </p>
            </div>
          </div>

          {/* Copyright & Commission footprint */}
          <div className="flex flex-col items-center md:items-end gap-1 text-center md:text-right">
            <p className="text-amber-300 font-semibold">
              Commission by {OFFICIAL_AUTHOR}
            </p>
            <p className="text-[11px] text-slate-400">
              Copyright & Intellectual Property: {OFFICIAL_LICENSE}
            </p>
            <p className="text-[10px] text-slate-500">
              All factors, matrices, graphs, tables & Freezy-Time sequence records preserved.
            </p>
          </div>

        </div>
      </footer>

    </div>
  );
}
