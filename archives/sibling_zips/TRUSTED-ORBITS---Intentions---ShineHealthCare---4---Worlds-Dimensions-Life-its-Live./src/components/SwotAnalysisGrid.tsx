import React, { useState } from 'react';
import { SWOT_DATA } from '../data/paperContent';
import { SwotItem } from '../types';
import { ShieldCheck, Zap, AlertTriangle, Target, CheckCircle2 } from 'lucide-react';

export const SwotAnalysisGrid: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState<string>('ALL');

  const filteredSwot = activeFilter === 'ALL'
    ? SWOT_DATA
    : SWOT_DATA.filter((s) => s.type === activeFilter);

  const getQuadrantIcon = (type: string) => {
    switch (type) {
      case 'Strengths':
        return <CheckCircle2 className="w-5 h-5 text-emerald-400" />;
      case 'Weaknesses':
        return <AlertTriangle className="w-5 h-5 text-amber-400" />;
      case 'Opportunities':
        return <Zap className="w-5 h-5 text-sky-400" />;
      case 'Threats':
        return <Target className="w-5 h-5 text-rose-400" />;
      default:
        return <ShieldCheck className="w-5 h-5 text-slate-400" />;
    }
  };

  return (
    <div className="w-full glass-panel rounded-2xl p-6 border border-slate-800 shadow-xl space-y-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-bold font-heading text-white">
              Strategic SWOT Analysis
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1 font-mono-tech">
            Free Freezy Time System Evaluation :: Institutional Sovereignty & Resilient Infrastructure
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono-tech">
          {['ALL', 'Strengths', 'Weaknesses', 'Opportunities', 'Threats'].map((f) => (
            <button
              key={f}
              onClick={() => setActiveFilter(f)}
              className={`px-3 py-1.5 rounded-lg border transition-all ${
                activeFilter === f
                  ? 'bg-amber-500/20 text-amber-200 border-amber-400/50 font-bold shadow-md'
                  : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-slate-200'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of SWOT Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredSwot.map((item, idx) => (
          <div
            key={idx}
            className={`p-5 rounded-2xl bg-gradient-to-br ${item.color} border backdrop-blur-md transition-all hover:scale-[1.01] shadow-lg flex flex-col justify-between space-y-3 group`}
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {getQuadrantIcon(item.type)}
                  <span className="text-xs font-mono-tech font-bold uppercase tracking-wider">
                    {item.type}
                  </span>
                </div>
                <span className="text-[10px] font-mono-tech px-2 py-0.5 rounded bg-slate-900/80 text-slate-300 border border-slate-700/50">
                  Ref: SWOT-0{idx + 1}
                </span>
              </div>

              <h3 className="text-base font-bold font-heading text-white group-hover:text-amber-200 transition-colors">
                {item.title}
              </h3>

              <p className="text-xs text-slate-300 leading-relaxed">
                {item.description}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-700/40 flex items-center justify-between text-xs font-mono-tech">
              <span className="text-slate-400 text-[11px]">Freezy Impact:</span>
              <span className="font-semibold text-slate-200">{item.freezyImpact}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Summary Banner */}
      <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 text-xs font-mono-tech text-slate-300 flex items-center justify-between">
        <span>Strategic Outlook: Verified Ready for Phase I Deployment</span>
        <span className="text-amber-300 font-bold">Commissioned by Daniel Pohl</span>
      </div>

    </div>
  );
};
