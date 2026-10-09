import React, { useState } from 'react';
import { CASE_STUDIES_DATA } from '../data/paperContent';
import { CaseStudy } from '../types';
import {
  X,
  ArrowLeft,
  Maximize2,
  Minimize2,
  CheckCircle2,
  Layers,
  BarChart3,
  Shield,
  Clock,
  Sparkles,
} from 'lucide-react';

interface CaseStudyPipModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialCaseId?: string;
}

export const CaseStudyPipModal: React.FC<CaseStudyPipModalProps> = ({
  isOpen,
  onClose,
  initialCaseId,
}) => {
  const [selectedCase, setSelectedCase] = useState<CaseStudy>(
    CASE_STUDIES_DATA.find((c) => c.id === initialCaseId) || CASE_STUDIES_DATA[0]
  );
  const [isExpanded, setIsExpanded] = useState<boolean>(false);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      
      {/* 900x1200 Pixel Screen-in-Screen Window Frame */}
      <div
        className={`relative w-full glass-panel rounded-2xl border border-amber-500/40 shadow-2xl shadow-amber-500/10 flex flex-col overflow-hidden transition-all duration-300 ${
          isExpanded
            ? 'max-w-6xl h-[92vh]'
            : 'max-w-[900px] h-[85vh] max-h-[1050px]'
        }`}
        style={{
          boxShadow: '0 20px 60px -15px rgba(212, 175, 55, 0.25), 0 0 30px rgba(0,0,0,0.8)',
        }}
      >
        {/* Window Title Bar */}
        <div className="px-4 py-3 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between shrink-0 font-mono-tech">
          
          <div className="flex items-center gap-3">
            {/* Back Button */}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-amber-500/20 text-slate-300 hover:text-amber-200 border border-slate-700 hover:border-amber-400 transition-all flex items-center gap-1.5 text-xs font-semibold"
              title="Return to Main Presentation"
            >
              <ArrowLeft className="w-4 h-4 text-amber-400" />
              <span>Back</span>
            </button>

            <div className="h-4 w-px bg-slate-800" />

            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" />
              <span className="text-xs font-bold text-white tracking-wide">
                SCREEN-IN-SCREEN PAPER :: 900x1200 WINDOW
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/30">
                In-App Overlay (No New Tab)
              </span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition-all"
              title={isExpanded ? 'Contract Window' : 'Expand Window'}
            >
              {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

        </div>

        {/* Content Body: Sidebar Navigation + Case Document */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden bg-slate-950/90">
          
          {/* Case Navigation Sidebar */}
          <div className="w-full md:w-64 bg-slate-900/60 border-b md:border-b-0 md:border-r border-slate-800 p-3 space-y-2 overflow-y-auto shrink-0 font-mono-tech">
            <div className="text-[10px] uppercase text-slate-500 tracking-wider px-2 py-1 flex items-center gap-1">
              <Layers className="w-3 h-3 text-amber-400" />
              <span>Institutional Cases</span>
            </div>

            {CASE_STUDIES_DATA.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedCase(c)}
                className={`w-full text-left p-3 rounded-xl border transition-all space-y-1 ${
                  selectedCase.id === c.id
                    ? 'bg-amber-500/20 text-amber-200 border-amber-400/50 shadow-md font-bold'
                    : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <div className="text-[10px] uppercase text-amber-400">{c.caseNumber}</div>
                <div className="text-xs line-clamp-1 font-heading text-white">{c.title}</div>
                <div className="text-[11px] text-slate-400 line-clamp-1">{c.sector}</div>
              </button>
            ))}

            <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-[11px] text-slate-400 space-y-2 mt-4">
              <div className="flex items-center gap-1.5 text-amber-300 font-bold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Screen-in-Screen Mode</span>
              </div>
              <p className="leading-tight text-[10px] text-slate-400">
                Operating within 900x1200 target window bounds without opening external browser windows.
              </p>
            </div>
          </div>

          {/* Detailed Case Paper Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            
            {/* Header Banner */}
            <div className="p-5 rounded-2xl glass-panel bg-gradient-to-r from-amber-500/15 via-slate-900 to-orange-500/15 border border-amber-500/30 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono-tech">
                <span className="px-2.5 py-1 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold">
                  {selectedCase.caseNumber}
                </span>
                <span className="text-slate-400">{selectedCase.sector}</span>
              </div>

              <h2 className="text-2xl font-bold font-heading text-white">
                {selectedCase.title}
              </h2>

              <p className="text-xs text-slate-300 font-mono-tech">
                {selectedCase.subTitle}
              </p>
            </div>

            {/* Problem & Solution Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
                <div className="flex items-center gap-2 text-rose-300 font-mono-tech text-xs font-bold">
                  <Shield className="w-4 h-4 text-rose-400" />
                  <span>Problem Statement</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {selectedCase.problemStatement}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
                <div className="flex items-center gap-2 text-emerald-300 font-mono-tech text-xs font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Solution Architecture</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {selectedCase.solutionArchitecture}
                </p>
              </div>
            </div>

            {/* Freezy Time Impact */}
            <div className="p-4 rounded-xl bg-slate-950 border border-amber-500/30 flex items-start gap-3">
              <Clock className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold font-mono-tech text-amber-300 uppercase">
                  Free Freezy Time System Impact
                </h4>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  {selectedCase.freezyTimeImpact}
                </p>
              </div>
            </div>

            {/* Interactive Bar Chart Representation */}
            <div className="p-5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between font-mono-tech text-xs">
                <div className="flex items-center gap-2 text-white font-bold">
                  <BarChart3 className="w-4 h-4 text-amber-400" />
                  <span>Performance Metric Evaluation Graph (%)</span>
                </div>
                <span className="text-slate-400 text-[10px]">Source: Verified Provenance</span>
              </div>

              <div className="space-y-3 font-mono-tech text-xs">
                {selectedCase.diagramData.labels.map((lbl, idx) => {
                  const val = selectedCase.diagramData.values[idx];
                  return (
                    <div key={lbl} className="space-y-1">
                      <div className="flex justify-between text-slate-300 text-[11px]">
                        <span>{lbl}</span>
                        <span className="text-amber-300 font-bold">{val}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-400 transition-all duration-500"
                          style={{ width: `${val}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Key Outcomes List */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold font-mono-tech text-slate-300 uppercase">
                Verified Outcomes & Public Value
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono-tech">
                {selectedCase.outcomes.map((out, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-slate-300 flex items-start gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{out}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer Footprint */}
            <div className="pt-4 border-t border-slate-800 text-[11px] font-mono-tech text-slate-500 flex items-center justify-between">
              <span>Paper Ref: EU IP1-2 BY</span>
              <span>Commissioned by Daniel Pohl</span>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
};
