/**
 * Creation by Daniel Pohl. All rights reserved.
 * Licensed under the European Union Public Licence (EUPL-1.2).
 * PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
 *
 * @author Daniel Pohl
 * @license EUPL-1.2
 *
 * Auto-Discovery & Auto-Wiring Engine (Legal-as-Code Masterplan, Teil A.7).
 *
 * Discovers runtime connectors (e.g. OBP, EUIPO, DTCC adapters), imports them
 * dynamically, validates them with Zod and wires tasks to the best-matching
 * connector with a deterministic fallback chain.
 */
export * from "./types.js";
export * from "./fallbacks.js";
export * from "./engine.js";
