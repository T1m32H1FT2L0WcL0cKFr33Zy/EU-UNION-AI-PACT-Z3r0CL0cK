import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Panel, Shell, Stat } from "@/components/Shell";
import { authority, type SwarmProgress } from "@/engine/authority";
import { abundanceCoefficient, structuralIntegrity } from "@/engine/resonance";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Live Telemetry — Resource Governor & Anti-Freeze Sentinel" },
      {
        name: "description",
        content:
          "Real-time swarm telemetry: throughput, ETA balance, adaptive batch sizing, circuit-breaker state and structural integrity of the 333-worker mesh.",
      },
      { property: "og:title", content: "Live Telemetry — Resonance IDE" },
      {
        property: "og:description",
        content:
          "Throughput, ETA, adaptive batching and anti-freeze circuit-breaker state for the swarm.",
      },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const [progress, setProgress] = useState<SwarmProgress | null>(null);
  const [running, setRunning] = useState(false);
  const [project, setProject] = useState("PNIA Deep-Scan & Encryption");
  const [samples, setSamples] = useState<number[]>([]);

  useEffect(() => {
    if (!progress) return;
    setSamples((s) => [...s.slice(-79), progress.load]);
  }, [progress]);

  const integrity = useMemo(
    () => structuralIntegrity(progress?.completed ?? 0, authority.governor.breakerTrips),
    [progress],
  );
  const abundance = abundanceCoefficient(progress?.throughput ?? 0, progress?.load ?? 0);

  const start = async () => {
    setRunning(true);
    setSamples([]);
    try {
      await authority.run({ projectName: project, onProgress: setProgress });
    } finally {
      setRunning(false);
    }
  };

  const eta = progress ? progress.etaMs / 1000 : 0;

  return (
    <Shell
      title="Live Telemetry"
      subtitle="The Zeitlogik balance: what the swarm is working on, how fast it is going and exactly how long the remainder will take — with the resource governor holding the machine below its freeze threshold."
    >
      <Panel title="Project" hint={running ? "RUNNING" : "IDLE"}>
        <div className="flex flex-wrap items-center gap-3">
          <input
            value={project}
            onChange={(e) => setProject(e.target.value)}
            disabled={running}
            className="min-w-64 flex-1 rounded-md border border-input bg-secondary/40 px-3 py-2 font-mono text-sm text-foreground outline-none focus:ring-1 focus:ring-ring"
          />
          <button
            onClick={start}
            disabled={running}
            className="rounded-md bg-primary px-4 py-2 font-mono text-sm text-primary-foreground disabled:opacity-50"
          >
            {running ? "TRACKING…" : "START PROJECT"}
          </button>
        </div>
      </Panel>

      <div className="mt-4 grid gap-2 md:grid-cols-4">
        <Stat label="Phase" value={progress?.phase ?? "STANDBY"} tone="signal" />
        <Stat
          label="Tasks"
          value={progress ? `${progress.completed} / ${progress.total}` : "0 / 0"}
        />
        <Stat
          label="Throughput"
          value={progress ? `${progress.throughput.toFixed(0)} /s` : "—"}
          tone="good"
        />
        <Stat label="ETA" value={progress ? `${eta.toFixed(2)} s` : "—"} tone="warn" />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel title="Resource Governor" hint={`batch ${progress?.batchSize ?? 0}`}>
          <div className="grid gap-2 sm:grid-cols-2">
            <Stat
              label="Mode"
              value={progress?.mode ?? "NOMINAL"}
              tone={progress?.mode === "DEGRADED" ? "bad" : "signal"}
            />
            <Stat
              label="Breaker trips"
              value={String(authority.governor.breakerTrips)}
              tone={authority.governor.breakerTrips > 0 ? "warn" : "good"}
            />
          </div>
          <div className="mt-3 flex h-24 items-end gap-[2px]">
            {samples.map((s, i) => (
              <span
                key={i}
                className={`flex-1 rounded-t-[1px] ${s > 0.6 ? "bg-destructive" : s > 0.3 ? "bg-accent" : "bg-primary"}`}
                style={{ height: `${Math.max(3, s * 100)}%` }}
              />
            ))}
            {samples.length === 0 && (
              <span className="font-mono text-xs text-muted-foreground">no load samples yet</span>
            )}
          </div>
          <p className="mt-2 font-mono text-[11px] text-muted-foreground">
            Load pressure per batch. Above the freeze threshold the anti-freeze sentinel drops the
            batch to its minimum instead of letting the machine stall.
          </p>
        </Panel>

        <Panel title="Resonance balance" hint="abundance / structure">
          <div className="grid gap-2 sm:grid-cols-2">
            <Stat label="Abundance coefficient" value={abundance.toFixed(3)} tone="good" />
            <Stat label="Structural integrity" value={integrity.toFixed(3)} tone="signal" />
          </div>
          <div className="mt-3 space-y-2">
            <Bar label="Integrity" value={integrity} />
            <Bar label="Load" value={progress?.load ?? 0} invert />
          </div>
        </Panel>
      </div>

      <Panel className="mt-4" title="Spotlight waterfall" hint="last 8 validations">
        <ul className="space-y-1 font-mono text-xs text-muted-foreground">
          {(progress?.lastValidations.length ? progress.lastValidations : ["—"]).map((v, i) => (
            <li key={`${v}-${i}`} className="truncate">
              <span className="text-primary">›</span> {v}
            </li>
          ))}
        </ul>
      </Panel>
    </Shell>
  );
}

function Bar({ label, value, invert }: { label: string; value: number; invert?: boolean }) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
  return (
    <div>
      <div className="flex justify-between font-mono text-[11px] text-muted-foreground">
        <span>{label}</span>
        <span>{pct}%</span>
      </div>
      <div className="mt-1 h-2 overflow-hidden rounded-full bg-secondary">
        <div
          className={`h-full ${invert ? "bg-accent" : "bg-primary"}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
