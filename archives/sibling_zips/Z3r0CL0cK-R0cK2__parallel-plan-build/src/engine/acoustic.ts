/**
 * Acoustic Engine — 15 Solfeggio / harmonic frequency anchors with event history
 * and optional real tone output through the Web Audio API.
 * Browser port of core/acoustic_engine.py.
 */

export interface FrequencyAnchor {
  hz: number;
  name: string;
  meaning: string;
}

export const FREQUENCY_ANCHORS: FrequencyAnchor[] = [
  { hz: 174, name: "FOUNDATION", meaning: "Pain relief / base grounding" },
  { hz: 285, name: "REGENERATION", meaning: "Tissue and state repair" },
  { hz: 396, name: "LIBERATION", meaning: "Release of fear and blockage" },
  { hz: 417, name: "TRANSMUTATION", meaning: "Change facilitation" },
  { hz: 432, name: "NATURAL_TUNING", meaning: "Natural harmonic base" },
  { hz: 528, name: "REPAIR", meaning: "Transformation, DNA repair" },
  { hz: 639, name: "CONNECTION", meaning: "Relationship / mesh linking" },
  { hz: 666, name: "ABUNDANCE", meaning: "Abundance modulator (system base)" },
  { hz: 693, name: "COHERENCE", meaning: "Consensus coherence" },
  { hz: 741, name: "AWAKENING", meaning: "Detoxification, problem solving" },
  { hz: 777, name: "AUTHORITY", meaning: "Authority resonance" },
  { hz: 852, name: "INTUITION", meaning: "Return to spiritual order" },
  { hz: 888, name: "INFINITY", meaning: "Continuous flow" },
  { hz: 936, name: "PINEAL", meaning: "Crown activation" },
  { hz: 963, name: "APEX", meaning: "Divine consciousness / apex lock" },
];

export type AcousticSeverity = "info" | "warn" | "critical";

export interface AcousticEvent {
  id: number;
  ts: number;
  hz: number;
  anchor: string;
  source: string;
  severity: AcousticSeverity;
}

export class AcousticEngine {
  private events: AcousticEvent[] = [];
  private counter = 0;
  private ctx: AudioContext | null = null;
  audible = false;
  readonly maxHistory = 4096;

  emit(hz: number, source: string, severity: AcousticSeverity = "info"): AcousticEvent {
    const anchor =
      FREQUENCY_ANCHORS.find((a) => a.hz === hz)?.name ??
      FREQUENCY_ANCHORS.reduce((best, a) =>
        Math.abs(a.hz - hz) < Math.abs(best.hz - hz) ? a : best,
      ).name;
    const event: AcousticEvent = {
      id: ++this.counter,
      ts: Date.now(),
      hz,
      anchor,
      source,
      severity,
    };
    this.events.push(event);
    if (this.events.length > this.maxHistory) this.events.shift();
    if (this.audible) this.tone(hz, severity === "critical" ? 0.22 : 0.08);
    return event;
  }

  history(limit = 50): AcousticEvent[] {
    return this.events.slice(-limit).reverse();
  }

  get count(): number {
    return this.counter;
  }

  /** Zero-Cache: overwrite then drop the acoustic history. */
  wipe(): void {
    for (const e of this.events) {
      e.source = "\u0000".repeat(8);
      e.anchor = "\u0000".repeat(8);
    }
    this.events = [];
  }

  tone(hz: number, duration = 0.12, gainPeak = 0.05): void {
    if (typeof window === "undefined") return;
    try {
      this.ctx ??= new AudioContext();
      const ctx = this.ctx;
      if (ctx.state === "suspended") void ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = hz;
      const now = ctx.currentTime;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      /* audio unavailable — silent degradation */
    }
  }
}

export const acoustic = new AcousticEngine();
