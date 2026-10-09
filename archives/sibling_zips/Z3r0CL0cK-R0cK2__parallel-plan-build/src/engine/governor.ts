/**
 * Resource Governor + Anti-Freeze Sentinel + Health Monitor.
 * Keeps the swarm from monopolising the machine: measures frame budget,
 * scales the active batch size, self-heals dead nodes with exponential backoff.
 */

export type SystemMode = "NOMINAL" | "THROTTLED" | "DEGRADED" | "IDLE" | "NIGHT_WATCH";

export interface GovernorSample {
  ts: number;
  frameMs: number;
  load: number; // 0..1 pressure derived from frame time
  batchSize: number;
  mode: SystemMode;
}

const TARGET_FRAME_MS = 16.7;
const FREEZE_FRAME_MS = 120;

export class ResourceGovernor {
  batchSize = 24;
  readonly minBatch = 4;
  readonly maxBatch = 96;
  mode: SystemMode = "NOMINAL";
  lastLoad = 0;
  breakerTrips = 0;
  private samples: GovernorSample[] = [];

  /** Feed the measured duration of the last batch; returns the next batch size. */
  observe(frameMs: number): number {
    const load = Math.min(1, frameMs / FREEZE_FRAME_MS);
    this.lastLoad = load;

    if (frameMs >= FREEZE_FRAME_MS) {
      // Anti-Freeze Sentinel: hard circuit breaker.
      this.batchSize = this.minBatch;
      this.mode = "DEGRADED";
      this.breakerTrips++;
    } else if (frameMs > TARGET_FRAME_MS * 2) {
      this.batchSize = Math.max(this.minBatch, Math.floor(this.batchSize * 0.6));
      this.mode = "THROTTLED";
    } else if (frameMs < TARGET_FRAME_MS) {
      this.batchSize = Math.min(this.maxBatch, Math.ceil(this.batchSize * 1.35));
      this.mode = "NOMINAL";
    }

    this.samples.push({
      ts: Date.now(),
      frameMs,
      load,
      batchSize: this.batchSize,
      mode: this.mode,
    });
    if (this.samples.length > 240) this.samples.shift();
    return this.batchSize;
  }

  history(): GovernorSample[] {
    return this.samples;
  }

  reset(): void {
    this.batchSize = 24;
    this.mode = "NOMINAL";
    this.breakerTrips = 0;
    this.samples = [];
  }
}

export interface NodeHealth {
  id: string;
  lastBeat: number;
  alive: boolean;
  failures: number;
  backoffMs: number;
}

export class HealthMonitor {
  private nodes = new Map<string, NodeHealth>();
  timeoutMs = 3000;

  beat(id: string): NodeHealth {
    const node = this.nodes.get(id) ?? {
      id,
      lastBeat: Date.now(),
      alive: true,
      failures: 0,
      backoffMs: 0,
    };
    node.lastBeat = Date.now();
    node.alive = true;
    this.nodes.set(id, node);
    return node;
  }

  /** Self-healing with exponential backoff; registers unknown nodes first. */
  selfHeal(id: string): NodeHealth {
    const node = this.nodes.get(id) ?? this.beat(id);
    node.failures++;
    node.backoffMs = Math.min(30_000, 2 ** node.failures * 50);
    node.alive = false;
    this.nodes.set(id, node);
    return node;
  }

  sweep(): { alive: number; dead: number } {
    const now = Date.now();
    let alive = 0;
    let dead = 0;
    for (const node of this.nodes.values()) {
      if (now - node.lastBeat > this.timeoutMs) {
        node.alive = false;
        dead++;
      } else alive++;
    }
    return { alive, dead };
  }

  status(): "HEALTHY" | "DEGRADED" | "CRITICAL" {
    const { alive, dead } = this.sweep();
    if (dead === 0) return "HEALTHY";
    return dead > alive ? "CRITICAL" : "DEGRADED";
  }

  size(): number {
    return this.nodes.size;
  }

  clear(): void {
    this.nodes.clear();
  }
}
