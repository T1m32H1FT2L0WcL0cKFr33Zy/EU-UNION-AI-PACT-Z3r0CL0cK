import React from 'react';
import { PILLARS_DATA } from '../data/paperContent';
import { MetallicGlowTheme } from '../types';
import { Archive, BrainCircuit, Atom, Orbit, CheckCircle2 } from 'lucide-react';

interface PillarsOverviewProps {
  currentTheme: MetallicGlowTheme;
}

export const PillarsOverview: React.FC<PillarsOverviewProps> = () => {
  const getPillarIcon = (name: string) => {
    switch (name) {
      case 'WAREHOUSE':
        return <Archive className="w-6 h-6 text-amber-300" />;
      case 'THINK TANK':
        return <BrainCircuit className="w-6 h-6 text-slate-200" />;
      case 'EUREKA':
        return <Atom className="w-6 h-6 text-orange-400" />;
      case 'TRUSTED ORBITS':
        return <Orbit className="w-6 h-6 text-emerald-300" />;
      default:
        return <Archive className="w-6 h-6 text-amber-300" />;
    }
  };

  return (
    <div className="w-full space-y-6">
      <div className="text-center max-w-3xl mx-auto space-y-2">
        <span className="text-xs font-mono-tech uppercase tracking-widest text-amber-400">
          The 4-Pillar Architecture
        </span>
        <h2 className="text-2xl sm:text-3xl font-bold font-heading text-white">
          Warehouse → Think Tank → Eureka → Trusted Orbits
        </h2>
        <p className="text-xs sm:text-sm text-slate-400 font-mono-tech">
          Memory + Intelligence + Innovation + Trust = Continuous Institutional Evolution
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {PILLARS_DATA.map((pillar) => (
          <div
            key={pillar.id}
            className="p-6 rounded-2xl glass-panel border border-slate-800 hover:border-amber-500/40 transition-all duration-300 hover:-translate-y-1.5 shadow-xl flex flex-col justify-between space-y-4 group"
            style={{
              boxShadow: `0 10px 30px -10px ${pillar.glowColor}`,
            }}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div
                  className="p-3 rounded-xl border flex items-center justify-center transition-transform group-hover:scale-110"
                  style={{
                    backgroundColor: `${pillar.accentColor}15`,
                    borderColor: `${pillar.accentColor}40`,
                  }}
                >
                  {getPillarIcon(pillar.name)}
                </div>
                <span className="text-[10px] font-mono-tech uppercase px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400">
                  {pillar.subTitle}
                </span>
              </div>

              <div>
                <h3 className="text-lg font-bold font-heading text-white group-hover:text-amber-200 transition-colors">
                  {pillar.name}
                </h3>
                <p className="text-xs text-amber-300/80 font-mono-tech mt-0.5">
                  {pillar.metaphor}
                </p>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                {pillar.description}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-800/80 space-y-2">
              <span className="text-[11px] font-mono-tech text-slate-400 uppercase tracking-wider block">
                Core Capabilities:
              </span>
              <ul className="space-y-1.5">
                {pillar.functions.map((fn, idx) => (
                  <li key={idx} className="text-xs text-slate-300 flex items-start gap-1.5 font-mono-tech">
                    <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                    <span>{fn}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
