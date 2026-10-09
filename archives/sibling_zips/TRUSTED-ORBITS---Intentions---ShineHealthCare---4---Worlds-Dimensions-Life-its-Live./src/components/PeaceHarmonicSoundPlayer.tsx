import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, Play, Pause, Sparkles, Activity, Waves } from 'lucide-react';

interface FrequencyPreset {
  hz: number;
  label: string;
  theme: string;
  description: string;
}

const FREQUENCY_PRESETS: FrequencyPreset[] = [
  { hz: 432, label: '432 Hz', theme: 'Natur & Harmonie', description: 'Natürliche Schwingung, Ruhe & biologische Resonanz' },
  { hz: 528, label: '528 Hz', theme: 'Transformation & Klarheit', description: 'Solfeggio-Frequenz für Erneuerung & Perspektivwechsel' },
  { hz: 136.1, label: '136.1 Hz', theme: 'Erdton & Zentrierung', description: 'Jahreston der Erde nach Cousto, innere Stille' },
  { hz: 639, label: '639 Hz', theme: 'Verbindung & Miteinander', description: 'Resonanz für zwischenmenschliches Verstehen & Empathie' },
];

export const PeaceHarmonicSoundPlayer: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [selectedHz, setSelectedHz] = useState<number>(432);
  const [volume, setVolume] = useState<number>(0.15);
  const [isMuted, setIsMuted] = useState<boolean>(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const osc1Ref = useRef<OscillatorNode | null>(null);
  const osc2Ref = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const filterNodeRef = useRef<BiquadFilterNode | null>(null);

  const stopAudio = () => {
    if (gainNodeRef.current && audioCtxRef.current) {
      // Gentle fade-out
      const now = audioCtxRef.current.currentTime;
      gainNodeRef.current.gain.cancelScheduledValues(now);
      gainNodeRef.current.gain.setValueAtTime(gainNodeRef.current.gain.value, now);
      gainNodeRef.current.gain.linearRampToValueAtTime(0.0001, now + 0.3);
      setTimeout(() => {
        try {
          osc1Ref.current?.stop();
          osc2Ref.current?.stop();
          osc1Ref.current?.disconnect();
          osc2Ref.current?.disconnect();
        } catch {
          // ignore already stopped
        }
        osc1Ref.current = null;
        osc2Ref.current = null;
      }, 350);
    }
    setIsPlaying(false);
  };

  const startAudio = (hz: number) => {
    try {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioContextClass();
      }

      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume();
      }

      // Stop previous if running
      if (osc1Ref.current) {
        try {
          osc1Ref.current.stop();
          osc2Ref.current?.stop();
        } catch {
          // ignore
        }
      }

      const now = audioCtxRef.current.currentTime;

      // Master Gain
      const masterGain = audioCtxRef.current.createGain();
      const targetVol = isMuted ? 0 : volume;
      masterGain.gain.setValueAtTime(0.0001, now);
      masterGain.gain.linearRampToValueAtTime(targetVol, now + 0.5);

      // Lowpass Filter for warm, soft analog ambient quality
      const filter = audioCtxRef.current.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(hz * 2.5, now);
      filter.Q.setValueAtTime(1, now);

      // Primary sine wave oscillator
      const osc1 = audioCtxRef.current.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(hz, now);

      // Secondary gentle sub-harmonic / beat wave for binaural richness (+0.5 Hz)
      const osc2 = audioCtxRef.current.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(hz + 0.4, now);
      const osc2Gain = audioCtxRef.current.createGain();
      osc2Gain.gain.setValueAtTime(0.3, now);

      osc1.connect(filter);
      osc2.connect(osc2Gain);
      osc2Gain.connect(filter);
      filter.connect(masterGain);
      masterGain.connect(audioCtxRef.current.destination);

      osc1.start(now);
      osc2.start(now);

      osc1Ref.current = osc1;
      osc2Ref.current = osc2;
      gainNodeRef.current = masterGain;
      filterNodeRef.current = filter;

      setIsPlaying(true);
    } catch (err) {
      console.warn('Web Audio playback error:', err);
      setIsPlaying(false);
    }
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      stopAudio();
    } else {
      startAudio(selectedHz);
    }
  };

  const handleSelectFrequency = (hz: number) => {
    setSelectedHz(hz);
    if (isPlaying) {
      if (audioCtxRef.current && osc1Ref.current && osc2Ref.current) {
        const now = audioCtxRef.current.currentTime;
        osc1Ref.current.frequency.cancelScheduledValues(now);
        osc1Ref.current.frequency.linearRampToValueAtTime(hz, now + 0.4);
        osc2Ref.current.frequency.cancelScheduledValues(now);
        osc2Ref.current.frequency.linearRampToValueAtTime(hz + 0.4, now + 0.4);
        if (filterNodeRef.current) {
          filterNodeRef.current.frequency.cancelScheduledValues(now);
          filterNodeRef.current.frequency.linearRampToValueAtTime(hz * 2.5, now + 0.4);
        }
      } else {
        startAudio(hz);
      }
    }
  };

  const handleVolumeChange = (newVol: number) => {
    setVolume(newVol);
    if (isPlaying && gainNodeRef.current && audioCtxRef.current) {
      const now = audioCtxRef.current.currentTime;
      gainNodeRef.current.gain.cancelScheduledValues(now);
      gainNodeRef.current.gain.linearRampToValueAtTime(isMuted ? 0 : newVol, now + 0.1);
    }
  };

  const toggleMute = () => {
    const newMuted = !isMuted;
    setIsMuted(newMuted);
    if (isPlaying && gainNodeRef.current && audioCtxRef.current) {
      const now = audioCtxRef.current.currentTime;
      gainNodeRef.current.gain.cancelScheduledValues(now);
      gainNodeRef.current.gain.linearRampToValueAtTime(newMuted ? 0 : volume, now + 0.1);
    }
  };

  useEffect(() => {
    return () => {
      stopAudio();
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        try {
          audioCtxRef.current.close();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const currentPreset = FREQUENCY_PRESETS.find((p) => p.hz === selectedHz) || FREQUENCY_PRESETS[0];

  return (
    <div className="glass-panel p-4 sm:p-5 rounded-3xl border border-rose-500/40 bg-slate-950/85 shadow-xl relative overflow-hidden transition-all">
      {/* Visual Ambient Wave Glow */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
        
        {/* Title & Status */}
        <div className="flex items-center gap-3.5">
          <button
            onClick={handleTogglePlay}
            className={`w-12 h-12 rounded-2xl flex items-center justify-center border transition-all shadow-lg shrink-0 ${
              isPlaying
                ? 'bg-gradient-to-br from-rose-500 to-amber-500 text-white border-rose-300 shadow-rose-500/40 animate-pulse'
                : 'bg-slate-900/90 text-rose-300 border-rose-500/50 hover:bg-slate-800 hover:scale-105'
            }`}
            title={isPlaying ? 'Klang anhalten' : 'Harmonische Friedens-Schwingung starten'}
          >
            {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
          </button>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold font-heading text-rose-100 flex items-center gap-1.5">
                <Waves className={`w-4 h-4 text-rose-400 ${isPlaying ? 'animate-bounce' : ''}`} />
                Harmonische Resonanz des Friedens
              </span>
              <span className={`text-[10px] font-mono-tech px-2 py-0.5 rounded-full uppercase border font-semibold ${
                isPlaying
                  ? 'bg-rose-500/25 text-rose-200 border-rose-400 shadow-sm'
                  : 'bg-slate-900 text-slate-400 border-slate-800'
              }`}>
                {isPlaying ? 'Aktiv • Schwingung läuft' : 'Bereit'}
              </span>
            </div>
            <p className="text-xs text-slate-300 font-mono-tech mt-1">
              <strong className="text-amber-300">{currentPreset.label}</strong> ({currentPreset.theme}) — {currentPreset.description}
            </p>
          </div>
        </div>

        {/* Controls: Frequencies & Volume */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Preset Buttons */}
          <div className="flex flex-wrap items-center gap-1 bg-slate-900/90 p-1.5 rounded-2xl border border-slate-700/80 font-mono-tech text-xs">
            {FREQUENCY_PRESETS.map((preset) => (
              <button
                key={preset.hz}
                onClick={() => handleSelectFrequency(preset.hz)}
                className={`px-3 py-1.5 rounded-xl transition-all font-semibold ${
                  selectedHz === preset.hz
                    ? 'bg-gradient-to-r from-rose-500/35 to-amber-500/30 text-rose-100 font-bold border border-rose-400/80 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
                title={preset.description}
              >
                {preset.label}
              </button>
            ))}
          </div>

          {/* Volume Control */}
          <div className="flex items-center gap-2 bg-slate-900/90 px-3 py-2 rounded-2xl border border-slate-700/80">
            <button
              onClick={toggleMute}
              className="text-slate-300 hover:text-rose-300 transition-colors p-1"
              title={isMuted ? 'Ton an' : 'Stummschalten'}
            >
              {isMuted || volume === 0 ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <input
              type="range"
              min="0"
              max="0.4"
              step="0.01"
              value={isMuted ? 0 : volume}
              onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
              className="w-16 sm:w-20 h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-400"
              title={`Lautstärke: ${Math.round(volume * 250)}%`}
            />
          </div>
        </div>

      </div>
    </div>
  );
};
