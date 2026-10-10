/**
 * Creation by Daniel Pohl. All rights reserved.
 * Licensed under the European Union Public Licence (EUPL-1.2).
 * PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
 *
 * @author Daniel Pohl
 * @license EUPL-1.2
 */
import React, { useState } from 'react';

export const CodeSpotlightFollow = () => {
  const [pos, setPos] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      className="relative w-full h-96 bg-slate-950 overflow-hidden font-mono p-6 border border-cyan-500/30 rounded-xl cursor-crosshair shadow-2xl"
    >
      {/* ⚡ LEUCHTKEGEL (Spotlight Cone Effect) */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          background: `radial-gradient(circle 180px at ${pos.x}px ${pos.y}px, rgba(0, 240, 255, 0.25), rgba(112, 0, 255, 0.1) 40%, transparent 80%)`,
        }}
      />

      {/* 🌩️ LIGHTNING TRAIL (Zuckende Kennzeichnung der Cursor-Position) */}
      <div
        className="pointer-events-none absolute w-1 h-1 bg-cyan-300 shadow-[0_0_20px_#00f0ff] rounded-full"
        style={{ top: pos.y, left: pos.x }}
      >
        <div className="absolute -inset-4 border border-cyan-400/50 rounded-full animate-ping" />
      </div>

      {/* CODE BLOCK MIT IP-HEADERN */}
      <div className="relative z-10 text-xs space-y-2 select-none">
        <p className="text-cyan-400 font-bold">
          /** ⚡ CREATION BY DANIEL POHL | SOLE USE FRAMEWORK */
        </p>
        <p className="text-slate-400">// PATENT REF: EX2025D1218310 | eIDAS 2.0 VALIDATED</p>
        <p className="text-slate-200">
          <span className="text-purple-400">const</span> <span className="text-yellow-300">ipVault</span> = <span className="text-cyan-300">new</span> IPProtectionEngine({'{'}
        </p>
        <p className="pl-4 text-emerald-400">owner: <span className="text-white">'Daniel Pohl'</span>,</p>
        <p className="pl-4 text-emerald-400">access: <span className="text-red-400">'EXCLUSIVE_SOLE_USE'</span>,</p>
        <p className="pl-4 text-emerald-400">license: <span className="text-purple-300">'EUPL-1.2'</span>,</p>
        <p className="pl-4 text-emerald-400">status: <span className="text-cyan-300">'VERBLITZT & VERTHUNDERT'</span></p>
        <p className="text-slate-200">{'}'});</p>
      </div>
    </div>
  );
};
