/**
 * Creation by Daniel Pohl. All rights reserved.
 * Licensed under the European Union Public Licence (EUPL-1.2).
 * PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
 *
 * @author Daniel Pohl
 * @license EUPL-1.2
 *
 * Fallback connectors (Masterplan A.7).
 *
 * When no registered connector can handle a task, the engine walks this
 * deterministic chain:
 *
 *   1. CachedConnector       — replay the last successful result for the task.
 *   2. ManualReviewConnector — queue the task for a human decision.
 *   3. NoopConnector         — last resort: acknowledge and do nothing.
 */
import { z } from "zod";
import type { ConnectorDescriptor, IAutoDiscoveredConnector } from "./types.js";

const descriptor = (
  id: string,
  capabilities: string[],
  healthy = true,
): ConnectorDescriptor => ({
  id,
  version: "1.0.0",
  capabilities,
  healthy,
  discoveredAt: new Date().toISOString(),
});

/** Last-resort connector: accepts everything, changes nothing. */
export class NoopConnector implements IAutoDiscoveredConnector {
  readonly id = "noop";
  readonly capabilities = ["*"];

  async discover(): Promise<ConnectorDescriptor> {
    return descriptor(this.id, this.capabilities);
  }

  validate(): boolean {
    return true;
  }

  async invoke(): Promise<unknown> {
    return { noop: true };
  }
}

/** Replays the last successful result for a task id (in-memory). */
export class CachedConnector implements IAutoDiscoveredConnector {
  readonly id = "cached";
  readonly capabilities = ["*"];
  private readonly cache = new Map<string, unknown>();

  remember(taskId: string, result: unknown): void {
    this.cache.set(taskId, result);
  }

  async discover(): Promise<ConnectorDescriptor> {
    return descriptor(this.id, this.capabilities);
  }

  validate(): boolean {
    return true;
  }

  async invoke(input: unknown): Promise<unknown> {
    const key = (input as { id?: string } | undefined)?.id;
    if (key !== undefined && this.cache.has(key)) {
      return this.cache.get(key);
    }
    throw new Error(`CachedConnector: no cached result for task ${key ?? "<unknown>"}`);
  }
}

/** Queues the task for a human decision; always succeeds. */
export class ManualReviewConnector implements IAutoDiscoveredConnector {
  readonly id = "manual-review";
  readonly capabilities = ["*"];
  readonly queue: Array<{ taskId: string; input: unknown; queuedAt: string }> = [];

  async discover(): Promise<ConnectorDescriptor> {
    return descriptor(this.id, this.capabilities);
  }

  validate(): boolean {
    return true;
  }

  async invoke(input: unknown): Promise<unknown> {
    const task = (input ?? {}) as { id?: string };
    const entry = {
      taskId: task.id ?? "unknown",
      input,
      queuedAt: new Date().toISOString(),
    };
    this.queue.push(entry);
    return { queued: true, review: entry };
  }
}

/** Zod schema for the payload passed to fallback connectors. */
export const FallbackPayloadSchema = z.object({
  id: z.string().min(1),
  input: z.unknown(),
});
