import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useRef, useState } from "react";
import { Panel, Shell, Stat } from "@/components/Shell";
import { authority, type SwarmProgress, type SwarmResult } from "@/engine/authority";
import { CONSENSUS_NODES, MASTER_MODULES } from "@/engine/registry";
import { shortHash } from "@/engine/pnia";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Resonance IDE — Swarm Command Center (333 → 11 → 1)" },
      {
        name: "description",
        content:
          "Run the 822-agent Swarm Resonance Engine in your browser: PNIA identity anchor, zero-trust validation, Merkle mesh collapse and a single apex truth.",
      },
      { property: "og:title", content: "Resonance IDE — Swarm Command Center" },
      {
        property: "og:description",
        content:
          "333 workers, 11 consensus nodes, 1 apex. Cryptographic collapse to a single source of truth, live in the browser.",
      },
    ],
  }),
  component: CommandCenter,
});

function CommandCenter() {
  const [progress, setProgress] = useState<SwarmProgress | null>(null);
  const [result, setResult] = useState<SwarmResult | null>(null);
  const [running, setRunning] = useState(false);
  const [workerCount, setWorkerCount] = useState(333);
  const abortRef = useRef({ aborted: false });

  const run = useCallback(async () => {
    abortRef.current = { aborted: false };
    setRunning(true);
    setResult(null);
    try {
      const res = await authority.run({
        workerCount,
        onProgress: setProgress,
        signal: abortRef.current,
      });
      setResult(res);
    } finally {
      setRunning(false);
    }
  }, [workerCount]);

  const pct = progress ? Math.round((progress.completed / progress.total) * 100) : 0;

  return (
    <Shell
      title="Command Center"
      subtitle="One run collapses 333 asynchronous workers through 11 synchronous consensus nodes into a single apex truth — signed, Merkle-rooted and zero-cache wiped."
    >
      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <Panel title="Swarm Control" hint={running ? `${pct}% · ${progress?.phase}` : "idle"}>
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={run}
              disabled={running}
              className="rounded-md bg-primary px-4 py-2 font-mono text-sm text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {running ? "COLLAPSING…" : "INITIATE COLLAPSE"}
            </button>
            <button
              onClick={() => (abortRef.current.aborted = true)}
              disabled={!running}
              className="rounded-md border border-border px-4 py-2 font-mono text-sm text-muted-foreground disabled:opacity-40"
            >
              HALT
            </button>
            <label className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
              WORKERS
              <input
                type="range"
                min={10}
                max={333}
                step={1}
                value={workerCount}
                onChange={(e) => setWorkerCount(Number(e.target.value))}
                disabled={running}
                className="accent-primary"
              />
              <span className="w-10 text-right text-foreground">{workerCount}</span>
            </label>
          </div>

          <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full bg-primary transition-[width] duration-150"
              style={{ width: `${pct}%` }}
            />
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            <Stat label="Phase" value={progress?.phase ?? "STANDBY"} tone="signal" />
            <Stat
              label="Throughput"
              value={progress ? `${progress.throughput.toFixed(0)} tasks/s` : "—"}
            />
            <Stat
              label="ETA"
              value={progress ? `${(progress.etaMs / 1000).toFixed(2)} s` : "—"}
              tone="warn"
            />
          </div>
        </Panel>

        <Panel title="Topology" hint="L1 → L2 → L3">
          <TopologyView active={progress?.completed ?? 0} total={workerCount} />
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_1fr]">
        <Panel
          title="Apex Resonance Output"
          hint={result ? `${result.executionMs.toFixed(2)} ms` : "awaiting collapse"}
        >
          {result ? (
            <div className="grid gap-2">
              <Stat
                label="System status"
                value={result.status}
                tone={result.status === "AUTHORITY_RESONANCE_ACHIEVED" ? "good" : "bad"}
              />
              <Stat label="Merkle root" value={shortHash(result.merkleRoot, 40)} tone="signal" />
              <Stat label="Resonance hash" value={shortHash(result.resonanceHash, 40)} />
              <Stat label="PNIA anchor" value={shortHash(result.pniaAnchor, 40)} />
              <div className="grid gap-2 sm:grid-cols-3">
                <Stat
                  label="Health"
                  value={result.health}
                  tone={result.health === "HEALTHY" ? "good" : "warn"}
                />
                <Stat label="Acoustic events" value={String(result.acousticEvents)} />
                <Stat label="Buffers wiped" value={String(result.wipedBuffers)} />
              </div>
              <p className="font-mono text-[11px] text-muted-foreground">
                ZERO DUMMYS — SINGLE SOURCE OF TRUTH · circuit-breaker trips: {result.breakerTrips}
              </p>
            </div>
          ) : (
            <p className="font-mono text-xs text-muted-foreground">
              No collapse recorded in this session. Start a run to produce a signed apex state.
            </p>
          )}
        </Panel>

        <Panel title="Spotlight — last validations" hint="ring buffer">
          <ul className="space-y-1 font-mono text-xs">
            {(progress?.lastValidations.length ? progress.lastValidations : ["—"]).map((v, i) => (
              <li key={`${v}-${i}`} className="truncate text-muted-foreground">
                <span className="text-primary">›</span> {v}
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-3">
        <Panel title="Master modules" hint="12">
          <ul className="grid grid-cols-1 gap-1 font-mono text-[11px] text-muted-foreground">
            {MASTER_MODULES.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </Panel>
        <Panel title="Consensus nodes" hint="11">
          <ul className="grid grid-cols-1 gap-1 font-mono text-[11px] text-muted-foreground">
            {CONSENSUS_NODES.map((n) => (
              <li key={n.id}>
                {n.id} · {n.module}
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Apex" hint="1">
          <p className="font-mono text-xs text-primary">APEX_RESONANCE_001</p>
          <p className="mt-2 text-xs text-muted-foreground">
            The only node permitted to declare truth. It signs the Merkle root with the PNIA anchor
            and emits the 963 Hz apex lock.
          </p>
        </Panel>
      </div>
    </Shell>
  );
}

function TopologyView({ active, total }: { active: number; total: number }) {
  const cells = 111;
  const filled = Math.round((active / Math.max(1, total)) * cells);
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-[repeat(37,minmax(0,1fr))] gap-[3px]">
        {Array.from({ length: cells }, (_, i) => (
          <span
            key={i}
            className={`aspect-square rounded-[2px] ${i < filled ? "bg-primary" : "bg-secondary"}`}
          />
        ))}
      </div>
      <div className="flex justify-center gap-1">
        {Array.from({ length: 11 }, (_, i) => (
          <span
            key={i}
            className={`h-2 w-4 rounded-[2px] ${filled === cells ? "bg-accent" : "bg-secondary"}`}
          />
        ))}
      </div>
      <div className="flex justify-center">
        <span
          className={`size-4 rounded-full ${filled === cells ? "bg-success pulse-signal" : "bg-secondary"}`}
        />
      </div>
      <p className="text-center font-mono text-[11px] text-muted-foreground">
        {active} / {total} workers · 11 consensus · 1 apex
      </p>
    </div>
  );
}
