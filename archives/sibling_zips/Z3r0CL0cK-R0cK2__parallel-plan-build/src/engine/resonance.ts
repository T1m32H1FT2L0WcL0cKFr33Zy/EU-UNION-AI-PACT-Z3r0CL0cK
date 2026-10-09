/**
 * Solfeggio resonance + dynamic time-scale engine + valued scaling constants
 * + Figo abundance / Struct-Abodent bridges.
 * Browser port of core/pnia_solfeggio_engine.py, pnia_dynamic_solfeggio_scaling.py,
 * pnia_scaling_constants.py, pnia_figo_abundance_bridge.py, pnia_struct_abodent.py.
 */
import { sha384 } from "./pnia";

export const BASE_MODULATOR = 666;

export const SCALING_CONSTANTS = {
  IDLE_CYCLE_SECONDS: 11,
  APEX_LOCK_HZ: 963,
  BASE_MODULATOR,
  WORKER_TIER: 333,
  CONSENSUS_TIER: 11,
  APEX_TIER: 1,
  CROSS_ROUTES: 33,
  KDB_SPECIALISTS: 444,
  TOTAL_AGENTS: 822,
} as const;

export type ResonanceMode = "ABUNDANCE_RESONANCE_ACTIVE" | "HARMONIC_IDLE" | "APEX_LOCK";

export interface ResonanceStatus {
  activeFrequency: number;
  mode: ResonanceMode;
  state: string;
  scaleFactor: number;
}

/**
 * Dynamic time-scale: the perceived tick rate is modulated by the ratio of the
 * active frequency to the 666 Hz abundance base, damped by system load.
 */
export function timeScaleFactor(activeHz: number, load: number): number {
  const ratio = activeHz / BASE_MODULATOR;
  const damped = ratio / (1 + Math.max(0, Math.min(1, load)));
  return Math.round(damped * 1000) / 1000;
}

export function resonanceStatus(activeHz: number, load: number, idle: boolean): ResonanceStatus {
  const mode: ResonanceMode = idle
    ? "HARMONIC_IDLE"
    : activeHz >= SCALING_CONSTANTS.APEX_LOCK_HZ
      ? "APEX_LOCK"
      : "ABUNDANCE_RESONANCE_ACTIVE";
  return {
    activeFrequency: activeHz,
    mode,
    state: idle ? "HARMONIC_ALIGNMENT" : "HARMONIC_DRIVE",
    scaleFactor: timeScaleFactor(activeHz, load),
  };
}

export async function resonanceKey(context: string, activeHz = BASE_MODULATOR): Promise<string> {
  return sha384(`${context}::${activeHz}Hz::PNIA_SOLFEGGIO`);
}

/** Figo Abundance Bridge — maps resource flow into an abundance coefficient. */
export function abundanceCoefficient(throughput: number, load: number): number {
  const raw = (throughput / (BASE_MODULATOR / 10)) * (1 - Math.min(0.9, load));
  return Math.round(Math.max(0, raw) * 1000) / 1000;
}

/** Struct-Abodent Bridge — structural integrity score of the current topology. */
export function structuralIntegrity(aliveWorkers: number, breakerTrips: number): number {
  const base = aliveWorkers / SCALING_CONSTANTS.WORKER_TIER;
  const penalty = Math.min(0.5, breakerTrips * 0.05);
  return Math.round(Math.max(0, base - penalty) * 1000) / 1000;
}
