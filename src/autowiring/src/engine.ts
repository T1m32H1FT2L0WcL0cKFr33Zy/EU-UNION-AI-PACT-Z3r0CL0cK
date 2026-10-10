/**
 * Creation by Daniel Pohl. All rights reserved.
 * Licensed under the European Union Public Licence (EUPL-1.2).
 * PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
 *
 * @author Daniel Pohl
 * @license EUPL-1.2
 *
 * AutonomousWiringEngine (Masterplan A.7).
 *
 * - `register(connector)` / `registerModule(specifier)` — static or dynamic
 *   (import()) connector registration.
 * - `discoverAll()` — imports every registered module, validates the exported
 *   connector with Zod and runs `discover()` on all connectors.
 * - `wire(task)` — capability matching picks the best connector, validates
 *   the input, invokes it; on failure the next candidate is tried, then the
 *   fallback chain (cached → manual-review → noop).
 */
import { z } from "zod";
import {
  CachedConnector,
  ManualReviewConnector,
  NoopConnector,
} from "./fallbacks.js";
import {
  ConnectorDescriptorSchema,
  type ConnectorDescriptor,
  type IAutoDiscoveredConnector,
  type WiringResult,
  type WiringStatus,
  type WiringTask,
} from "./types.js";

/** A connector module must export a `connector` implementing the interface. */
const ConnectorModuleSchema = z.object({
  connector: z.custom<IAutoDiscoveredConnector>(
    (value) =>
      typeof value === "object" &&
      value !== null &&
      typeof (value as IAutoDiscoveredConnector).invoke === "function" &&
      typeof (value as IAutoDiscoveredConnector).discover === "function" &&
      typeof (value as IAutoDiscoveredConnector).validate === "function",
    { message: "module must export a `connector` implementing IAutoDiscoveredConnector" },
  ),
});

export class AutonomousWiringEngine {
  private readonly connectors: IAutoDiscoveredConnector[] = [];
  private readonly moduleSpecifiers: string[] = [];
  private readonly cached = new CachedConnector();
  private readonly manualReview = new ManualReviewConnector();
  private readonly noop = new NoopConnector();

  /** Register a connector instance directly. */
  register(connector: IAutoDiscoveredConnector): this {
    this.connectors.push(connector);
    return this;
  }

  /** Register a module specifier; imported dynamically in `discoverAll()`. */
  registerModule(specifier: string): this {
    this.moduleSpecifiers.push(specifier);
    return this;
  }

  /**
   * Import every registered module, validate and discover all connectors.
   * Returns the descriptors of the healthy connectors.
   */
  async discoverAll(): Promise<Map<string, ConnectorDescriptor>> {
    for (const specifier of [...this.moduleSpecifiers]) {
      try {
        const mod = await import(specifier);
        const parsed = ConnectorModuleSchema.safeParse(mod);
        if (parsed.success) {
          this.connectors.push(parsed.data.connector);
        } else {
          console.warn(`[autowiring] module ${specifier} has no valid connector export`);
        }
      } catch (err) {
        console.warn(`[autowiring] failed to import ${specifier}:`, err);
      }
    }

    const found = new Map<string, ConnectorDescriptor>();
    for (const connector of this.connectors) {
      try {
        const descriptor = await connector.discover();
        ConnectorDescriptorSchema.parse(descriptor);
        found.set(connector.id, descriptor);
      } catch (err) {
        console.warn(`[autowiring] connector ${connector.id} failed discovery:`, err);
      }
    }
    return found;
  }

  /** Capability score: one point per required capability the connector has. */
  private score(connector: IAutoDiscoveredConnector, task: WiringTask): number {
    const required = new Set(task.requiredCapabilities);
    let score = 0;
    for (const cap of connector.capabilities) {
      if (cap === "*" || required.has(cap)) {
        score += 1;
      }
    }
    return score;
  }

  /** Candidates ranked by score (desc), ties keep registration order. */
  private candidates(task: WiringTask): IAutoDiscoveredConnector[] {
    return this.connectors
      .map((connector, index) => ({ connector, index, score: this.score(connector, task) }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score || a.index - b.index)
      .map((entry) => entry.connector);
  }

  /**
   * Wire a task to the best connector. Falls back through
   * cached → manual-review → noop when every real connector fails.
   */
  async wire(task: WiringTask): Promise<WiringResult> {
    const attempts: string[] = [];

    for (const connector of this.candidates(task)) {
      attempts.push(connector.id);
      try {
        if (!connector.validate(task.input)) {
          console.warn(`[autowiring] ${connector.id} rejected input for task ${task.id}`);
          continue;
        }
        const result = await connector.invoke(task.input);
        this.cached.remember(task.id, result);
        return {
          taskId: task.id,
          connectorId: connector.id,
          status: "wired",
          result,
          attempts,
        };
      } catch (err) {
        console.warn(`[autowiring] ${connector.id} failed for task ${task.id}:`, err);
      }
    }

    const fallbacks: Array<[IAutoDiscoveredConnector, WiringStatus]> = [
      [this.cached, "cached"],
      [this.manualReview, "manual-review"],
      [this.noop, "noop"],
    ];
    for (const [fallback, status] of fallbacks) {
      attempts.push(fallback.id);
      try {
        const result = await fallback.invoke({ id: task.id, input: task.input });
        return {
          taskId: task.id,
          connectorId: fallback.id,
          status,
          result,
          attempts,
        };
      } catch {
        continue;
      }
    }

    throw new Error(`[autowiring] no connector could handle task ${task.id}`);
  }

  /** Tasks queued by the ManualReviewConnector fallback. */
  get manualReviewQueue() {
    return this.manualReview.queue;
  }
}
