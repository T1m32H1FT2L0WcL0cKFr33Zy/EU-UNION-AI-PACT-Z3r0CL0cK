/**
 * Creation by Daniel Pohl. All rights reserved.
 * Licensed under the European Union Public Licence (EUPL-1.2).
 * PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
 *
 * @author Daniel Pohl
 * @license EUPL-1.2
 */
import React, { useState } from 'react';

// Beispiel-Datenstruktur für die Treemap
const ipData = {
  name: "Root IP Node",
  children: [
    {
      name: "⚡ Legal & Patents",
      color: "#00f0ff",
      children: [
        { name: "EUPL-1.2 License", size: 40, detail: "Copyright (c) Daniel Pohl" },
        { name: "Patent Claims (EPO/EUIPO)", size: 60, detail: "Ref: EX2025D1218310" },
        { name: "eIDAS 2.0 EAA", size: 50, detail: "Expert ID: EX2025D1218310" }
      ]
    },
    {
      name: "⚡ Core Engines & Code",
      color: "#ff007f",
      children: [
        { name: "EUDI-Nexus Modules", size: 70, detail: "Creation by Daniel Pohl" },
        { name: "MCP Patent Bridge", size: 50, detail: "WIPO/EPO/USPTO API" },
        { name: "Monorepo Architecture", size: 65, detail: "pnpm / Turborepo" }
      ]
    },
    {
      name: "⚡ Supply Chain & Proof",
      color: "#7000ff",
      children: [
        { name: "Sigstore SLSA L3", size: 45, detail: "Build Provenance" },
        { name: "RFC 3161 Timestamps", size: 55, detail: "eIDAS Prior Art Proof" }
      ]
    }
  ]
};

export const IPTreemapConstellation = () => {
  const [activeCategory, setActiveCategory] = useState<any>(null);

  return (
    <div className="p-6 bg-slate-950 text-cyan-400 font-mono rounded-xl border border-cyan-500/30 shadow-[0_0_30px_rgba(0,240,255,0.15)]">
      {/* Header & Breadcrumbs */}
      <div className="flex justify-between items-center mb-4 border-b border-cyan-500/20 pb-3">
        <div>
          <h2 className="text-xl font-bold tracking-wider text-white flex items-center gap-2">
            ⚡ IP CONSTELLATION TREEMAP
          </h2>
          <p className="text-xs text-slate-400">Creation by Daniel Pohl | EUPL-1.2 | eIDAS Certified</p>
        </div>
        {activeCategory && (
          <button
            onClick={() => setActiveCategory(null)}
            className="px-3 py-1 bg-cyan-950 border border-cyan-500 hover:bg-cyan-900 text-xs rounded transition-all"
          >
            ← Zurück zur Gesamtansicht
          </button>
        )}
      </div>

      {/* Grid Constellation */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-96">
        {(activeCategory ? [activeCategory] : ipData.children).map((cat, idx) => (
          <div
            key={idx}
            onClick={() => !activeCategory && setActiveCategory(cat)}
            className="flex flex-col justify-between p-4 bg-slate-900/80 border rounded-lg cursor-pointer transition-all hover:scale-[1.02] hover:shadow-[0_0_20px_rgba(0,240,255,0.2)]"
            style={{ borderColor: cat.color }}
          >
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-slate-400 block mb-1">
                Level 1 Category
              </span>
              <h3 className="text-lg font-bold text-white mb-4" style={{ color: cat.color }}>
                {cat.name}
              </h3>

              {/* Nested Children (Level 2) */}
              <div className="space-y-2">
                {cat.children.map((child: any, cIdx: number) => (
                  <div
                    key={cIdx}
                    className="p-2 bg-slate-950/80 border border-slate-800 rounded flex justify-between items-center text-xs hover:border-cyan-500/50"
                  >
                    <span className="text-slate-200 font-semibold">{child.name}</span>
                    <span className="text-[10px] text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-800">
                      {child.detail}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 pt-2 border-t border-slate-800 text-[10px] text-slate-500 flex justify-between">
              <span>VALIDATED & CERTIFIED</span>
              <span>[PROPRIETARY & PATENTED]</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

