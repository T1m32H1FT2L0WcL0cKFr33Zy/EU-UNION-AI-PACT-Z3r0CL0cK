/**
 * Authority Compliance — the master orchestrator.
 * Drives 333 workers -> 11 consensus -> 1 apex, governed by the resource
 * governor / anti-freeze sentinel, sealed by mesh collapse and the audit chain,
 * closed by the secure finish loop with a Zero-Cache wipe.
 */
import { acoustic } from "./acoustic";
import { auditChain } from "./audit";
import { HealthMonitor, ResourceGovernor, type SystemMode } from "./governor";
import { logBus } from "./logBus";
import { masterSignature, merkleRoot, zeroCacheWipe } from "./mesh";
import { createIdentity, resonanceHash, signTask, type PniaIdentity } from "./pnia";
import { APEX_ID, CONSENSUS_NODES, MASTER_MODULES, type MasterModule } from "./registry";
import { validate } from "./zeroTrust";

export interface SwarmProgress {
  phase: "INIT" | "WORKERS" | "CROSS_ROUTING" | "CONSENSUS" | "APEX" | "FINISH";
  completed: number;
  total: number;
  throughput: number;
  etaMs: number;
  batchSize: number;
  mode: SystemMode;
  load: number;
  lastValidations: string[];
  elapsedMs: number;
}

export interface SwarmResult {
  status: "AUTHORITY_RESONANCE_ACHIEVED" | "HALTED_ZERO_TRUST";
  executionMs: number;
  workers: number;
  consensus: number;
  apex: number;
  merkleRoot: string;
  resonanceHash: string;
  pniaAnchor: string;
  masterSignature: string;
  health: "HEALTHY" | "DEGRADED" | "CRITICAL";
  acousticEvents: number;
  breakerTrips: number;
  wipedBuffers: number;
  identity: PniaIdentity;
}

export interface SwarmOptions {
  workerCount?: number;
  projectName?: string;
  onProgress?: (p: SwarmProgress) => void;
  signal?: { aborted: boolean };
}

const nextFrame = () =>
  new Promise<void>((resolve) => {
    if (typeof requestAnimationFrame === "function") requestAnimationFrame(() => resolve());
    else setTimeout(resolve, 0);
  });

export class AuthorityCompliance {
  readonly governor = new ResourceGovernor();
  readonly health = new HealthMonitor();

  async run(options: SwarmOptions = {}): Promise<SwarmResult> {
    const workerCount = options.workerCount ?? 333;
    const project = options.projectName ?? "PNIA Deep-Scan & Encryption";
    const started = performance.now();

    this.governor.reset();
    this.health.clear();

    const identity = await createIdentity();
    logBus.push("SEAL", "PNIA", `Genesis anchor ${identity.genesisHash.slice(0, 24)}…`);
    acoustic.emit(432, "AUTHORITY_COMPLIANCE");
    await auditChain.append("SYSTEM", "Swarm start", `${project} :: workers=${workerCount}`);

    const spotlight: string[] = [];
    const leaves: string[] = [];
    let completed = 0;

    const report = (phase: SwarmProgress["phase"]) => {
      const elapsedMs = performance.now() - started;
      const throughput = completed / Math.max(0.001, elapsedMs / 1000);
      options.onProgress?.({
        phase,
        completed,
        total: workerCount,
        throughput,
        etaMs: throughput > 0 ? ((workerCount - completed) / throughput) * 1000 : 0,
        batchSize: this.governor.batchSize,
        mode: this.governor.mode,
        load: this.governor.lastLoad,
        lastValidations: [...spotlight].slice(-8).reverse(),
        elapsedMs,
      });
    };

    report("INIT");

    // ---- Layer 1: workers -------------------------------------------------
    let i = 0;
    while (i < workerCount) {
      if (options.signal?.aborted) break;
      const batchStart = performance.now();
      const end = Math.min(workerCount, i + this.governor.batchSize);
      for (; i < end; i++) {
        const index = i + 1;
        const id = `impl-${String(index).padStart(3, "0")}`;
        const module = MASTER_MODULES[i % MASTER_MODULES.length] as MasterModule;
        const payload = `${id}::${module}::${project}::TASK_${index}`;

        const check = validate(payload);
        if (!check.passed) {
          logBus.push("CRIT", id, `Zero-Trust violation: ${check.severity}`);
          acoustic.emit(396, id, "critical");
          await auditChain.append("SYSTEM", "Swarm halted", payload, check.severity);
          return this.halted(identity, started);
        }

        const signature = await signTask(identity, payload);
        leaves.push(signature);
        this.health.beat(id);
        completed++;

        if (index % 37 === 0) {
          spotlight.push(`${id} · ${module} · SIG ${signature.slice(0, 12)}…`);
          logBus.push("OK", id, `validated ${module}`);
          acoustic.emit(528, id);
        }
      }
      const frameMs = performance.now() - batchStart;
      this.governor.observe(frameMs);
      if (this.governor.mode === "DEGRADED")
        logBus.push("WARN", "ANTI_FREEZE", `Circuit breaker: batch -> ${this.governor.batchSize}`);
      report("WORKERS");
      await nextFrame();
    }

    // ---- Cross routing ----------------------------------------------------
    report("CROSS_ROUTING");
    for (let c = 1; c <= 33; c++) this.health.beat(`cross-${String(c).padStart(2, "0")}`);
    acoustic.emit(639, "CROSS_ROUTING");
    await nextFrame();

    // ---- Layer 2: consensus ----------------------------------------------
    report("CONSENSUS");
    const bucketSize = Math.ceil(leaves.length / CONSENSUS_NODES.length) || 1;
    const consensusHashes: string[] = [];
    for (let n = 0; n < CONSENSUS_NODES.length; n++) {
      const node = CONSENSUS_NODES[n];
      if (!node) continue;
      const bucket = leaves.slice(n * bucketSize, (n + 1) * bucketSize);
      const { root } = await merkleRoot(bucket.length ? bucket : [node.id]);
      consensusHashes.push(root);
      this.health.beat(node.id);
      logBus.push("OK", node.id, `bundled ${bucket.length} signatures`);
    }
    acoustic.emit(693, "CONSENSUS");
    await nextFrame();

    // ---- Layer 3: apex ----------------------------------------------------
    report("APEX");
    const { root } = await merkleRoot(consensusHashes);
    const resonance = await resonanceHash(root + identity.genesisHash);
    const signature = await masterSignature(root, identity.genesisHash);
    this.health.beat(APEX_ID);
    acoustic.emit(963, APEX_ID);
    logBus.push("SEAL", APEX_ID, `Merkle root ${root.slice(0, 24)}…`);

    // ---- Secure finish loop + Zero-Cache ---------------------------------
    report("FINISH");
    const wiped = zeroCacheWipe(leaves) + zeroCacheWipe(consensusHashes);
    const acousticEvents = acoustic.count;
    const health = this.health.status();
    const executionMs = performance.now() - started;

    await auditChain.append(
      "SWARM_COLLAPSE",
      `${project} collapse`,
      `merkle=${root} resonance=${resonance} workers=${workerCount} ms=${executionMs.toFixed(2)}`,
    );
    acoustic.wipe();
    logBus.push("SEAL", "ZERO_CACHE", `Wiped ${wiped} buffers · acoustic history cleared`);

    return {
      status: "AUTHORITY_RESONANCE_ACHIEVED",
      executionMs,
      workers: workerCount,
      consensus: CONSENSUS_NODES.length,
      apex: 1,
      merkleRoot: root,
      resonanceHash: resonance,
      pniaAnchor: identity.genesisHash,
      masterSignature: signature,
      health,
      acousticEvents,
      breakerTrips: this.governor.breakerTrips,
      wipedBuffers: wiped,
      identity,
    };
  }

  private halted(identity: PniaIdentity, started: number): SwarmResult {
    return {
      status: "HALTED_ZERO_TRUST",
      executionMs: performance.now() - started,
      workers: 0,
      consensus: 0,
      apex: 0,
      merkleRoot: "",
      resonanceHash: "",
      pniaAnchor: identity.genesisHash,
      masterSignature: "",
      health: "CRITICAL",
      acousticEvents: acoustic.count,
      breakerTrips: this.governor.breakerTrips,
      wipedBuffers: 0,
      identity,
    };
  }
}

export const authority = new AuthorityCompliance();
