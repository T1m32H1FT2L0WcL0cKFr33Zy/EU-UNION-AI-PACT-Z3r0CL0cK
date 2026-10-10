/**
 * Creation by Daniel Pohl. All rights reserved.
 * Licensed under the European Union Public Licence (EUPL-1.2).
 * PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
 *
 * @author Daniel Pohl
 * @license EUPL-1.2
 *
 * Core types of the Auto-Discovery & Auto-Wiring Engine (Masterplan A.7).
 *
 * A connector is anything that can be discovered at runtime, validates its
 * input with a Zod schema and can be invoked. The engine wires a task to the
 * best-matching connector and falls back through a deterministic chain when
 * every real connector fails.
 */
import { z } from "zod";

export const ConnectorDescriptorSchema = z.object({
  id: z.string().min(1),
  version: z.string().min(1),
  capabilities: z.array(z.string().min(1)),
  healthy: z.boolean(),
  discoveredAt: z.string(),
});

export type ConnectorDescriptor = z.infer<typeof ConnectorDescriptorSchema>;

export interface IAutoDiscoveredConnector {
  readonly id: string;
  readonly capabilities: string[];
  discover(): Promise<ConnectorDescriptor>;
  /** Zod-based input validation; false rejects the task for this connector. */
  validate(input: unknown): boolean;
  invoke(input: unknown): Promise<unknown>;
}

export interface WiringTask {
  id: string;
  requiredCapabilities: string[]
  input: unknown;
  timeoutMs?: number;
}

export type WiringStatus = "wired" | "cached" | "manual-review" | "noop";

export interface WiringResult {
  taskId: string;
  connectorId: string;
  status: WiringStatus;
  result: unknown;
  /** Connector ids tried, in order (real connectors first, then fallbacks). */
  attempts: string[];
}
