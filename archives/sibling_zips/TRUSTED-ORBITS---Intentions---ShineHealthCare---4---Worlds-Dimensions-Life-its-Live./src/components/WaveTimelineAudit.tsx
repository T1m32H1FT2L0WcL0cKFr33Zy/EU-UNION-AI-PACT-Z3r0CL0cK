import React, { useState } from 'react';
import { AuditLogEvent } from '../types';
import { AUDIT_SEQUENCE_EVENTS } from '../data/paperContent';
import { Sparkles, Play, Pause, Activity, ShieldCheck, Clock, Layers, Filter } from 'lucide-react';

export const WaveTimelineAudit: React.FC = () => {
  const [events, setEvents] = useState<AuditLogEvent[]>(AUDIT_SEQUENCE_EVENTS);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [selectedWave, setSelectedWave] = useState<string>('ALL');
  const [newEventText, setNewEventText] = useState<string>('');
  const [eventDomain, setEventDomain] = useState<'Warehouse' | 'Think Tank' | 'Eureka' | 'Trusted Orbits'>('Trusted Orbits');

  const filteredEvents = selectedWave === 'ALL'
    ? events
    : events.filter((e) => e.domain === selectedWave);

  const handleAddCustomEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventText.trim()) return;

    const waveOrder = events.length + 1;
    const waveTimestamp = `FREEZY-TIME-WAVE-${waveOrder.toString().padStart(2, '0')} :: ${new Date().toISOString().replace('T', ' ').slice(0, 19)}Z`;

    const customLog: AuditLogEvent = {
      id: `AUD-900${waveOrder}-USER`,
      timestamp: waveTimestamp,
      sequenceOrder: waveOrder,
      waveFrequency: '14.1 Hz (Alpha Harmonic System Wave)',
      domain: eventDomain,
      action: newEventText,
      provenanceSource: 'Verified Executive Input Broker (DANIEL POHL System Signature)',
      verificationState: 'VERIFIED',
      details: `Logged user audit sequence event into Freezy Time wave memory buffer.`,
    };

    setEvents([customLog, ...events]);
    setNewEventText('');
  };

  const getStateBadge = (state: string) => {
    switch (state) {
      case 'VERIFIED':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
      case 'INSTITUTIONAL':
        return 'bg-sky-500/20 text-sky-300 border-sky-500/40';
      case 'ARCHIVED':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
      case 'PROPOSED':
        return 'bg-purple-500/20 text-purple-300 border-purple-500/40';
      case 'EXPERIMENTAL':
        return 'bg-rose-500/20 text-rose-300 border-rose-500/40';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  return (
    <div className="w-full glass-panel rounded-2xl p-6 border border-slate-800 shadow-xl relative overflow-hidden">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800/80">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300">
              <Sparkles className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-bold font-heading text-white">
              System Audit Paper Concept :: Free Freezy Time
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1 font-mono-tech">
            Timeless Wave Sequence Log & Provenance Audit Trail (No Temporal Deadline Constraints)
          </p>
        </div>

        {/* Wave Play/Pause & Filters */}
        <div className="flex flex-wrap items-center gap-2 font-mono-tech text-xs">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`px-3 py-1.5 rounded-lg border flex items-center gap-1.5 transition-all ${
              isPlaying
                ? 'bg-amber-500/20 text-amber-300 border-amber-400/50 shadow-md'
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? 'Wave Active' : 'Wave Paused'}</span>
          </button>

          <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-lg border border-slate-800">
            <Filter className="w-3.5 h-3.5 text-slate-500 ml-1" />
            {['ALL', 'Warehouse', 'Think Tank', 'Eureka', 'Trusted Orbits'].map((d) => (
              <button
                key={d}
                onClick={() => setSelectedWave(d)}
                className={`px-2 py-1 text-[11px] rounded transition-all ${
                  selectedWave === d
                    ? 'bg-amber-500/30 text-amber-200 font-bold'
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Dynamic Wave Frequency Pulse Bar */}
      <div className="mb-6 p-4 rounded-xl bg-slate-950/80 border border-slate-800/80 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 ${isPlaying ? 'animate-pulse' : ''}`}>
            <Activity className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <div className="text-xs font-mono-tech text-slate-300 flex items-center gap-2">
              <span className="font-bold text-amber-300">Schumann Wave Pulse:</span>
              <span>7.83 Hz Fundamental Resonance</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5 font-mono-tech">
              Asynchronous wave timestamp synchronization guarantees verifiability across zero-deadline networks.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono-tech text-slate-400">
          <Clock className="w-4 h-4 text-amber-400" />
          <span>Status: Deterministic Wave Memory</span>
        </div>
      </div>

      {/* Audit Log Timeline Events */}
      <div className="space-y-4 max-h-[480px] overflow-y-auto pr-2">
        {filteredEvents.map((evt) => (
          <div
            key={evt.id}
            className="p-4 rounded-xl glass-panel bg-slate-900/70 border border-slate-800 hover:border-amber-500/40 transition-all space-y-2 group"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono-tech pb-2 border-b border-slate-800/80">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/30 font-bold">
                  #{evt.sequenceOrder}
                </span>
                <span className="text-slate-200 font-bold">{evt.timestamp}</span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-slate-400 text-[11px]">{evt.waveFrequency}</span>
                <span className={`px-2 py-0.5 text-[10px] font-bold rounded border ${getStateBadge(evt.verificationState)}`}>
                  {evt.verificationState}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pt-1">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold font-mono-tech text-amber-300 uppercase tracking-wider">
                    [{evt.domain}]
                  </span>
                  <h4 className="text-sm font-semibold text-white group-hover:text-amber-200 transition-colors">
                    {evt.action}
                  </h4>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {evt.details}
                </p>
              </div>

              <div className="text-[11px] font-mono-tech text-slate-400 bg-slate-950/60 p-2 rounded border border-slate-800 sm:max-w-xs shrink-0">
                <span className="text-slate-500 block text-[10px]">PROVENANCE SOURCE:</span>
                <span className="text-slate-300 line-clamp-2">{evt.provenanceSource}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Custom Wave Audit Record */}
      <form onSubmit={handleAddCustomEvent} className="mt-6 pt-4 border-t border-slate-800/80 flex flex-col sm:flex-row gap-3">
        <select
          value={eventDomain}
          onChange={(e) => setEventDomain(e.target.value as any)}
          className="px-3 py-2 text-xs bg-slate-900 border border-slate-700 rounded-lg text-slate-200 font-mono-tech focus:outline-none focus:border-amber-400"
        >
          <option value="Warehouse">Warehouse</option>
          <option value="Think Tank">Think Tank</option>
          <option value="Eureka">Eureka</option>
          <option value="Trusted Orbits">Trusted Orbits</option>
        </select>

        <input
          type="text"
          placeholder="Log custom Freezy Time audit sequence action..."
          value={newEventText}
          onChange={(e) => setNewEventText(e.target.value)}
          className="flex-1 px-3 py-2 text-xs bg-slate-900 border border-slate-700 rounded-lg text-slate-200 placeholder-slate-500 font-mono-tech focus:outline-none focus:border-amber-400"
        />

        <button
          type="submit"
          className="px-4 py-2 text-xs font-mono-tech font-bold rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30 transition-all flex items-center justify-center gap-1.5"
        >
          <ShieldCheck className="w-4 h-4 text-amber-400" />
          <span>Stamp Wave Log</span>
        </button>
      </form>

    </div>
  );
};
