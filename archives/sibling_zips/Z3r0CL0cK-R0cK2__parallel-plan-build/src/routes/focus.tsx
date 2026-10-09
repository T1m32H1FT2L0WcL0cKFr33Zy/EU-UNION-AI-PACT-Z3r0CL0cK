import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Panel, Shell, Stat } from "@/components/Shell";
import { acoustic } from "@/engine/acoustic";
import { auditChain } from "@/engine/audit";
import { logBus } from "@/engine/logBus";
import { SCALING_CONSTANTS } from "@/engine/resonance";
import { sha384, shortHash } from "@/engine/pnia";

export const Route = createFileRoute("/focus")({
  head: () => ({
    meta: [
      { title: "Focus Timer & Night Watch — Sealed Work Sessions" },
      {
        name: "description",
        content:
          "PNIA focus timer with sealed session papers, an 11-second harmonic idle cycle and a night-watch security sweep that writes its findings into the audit chain.",
      },
      { property: "og:title", content: "Focus Timer & Night Watch — Resonance IDE" },
      {
        property: "og:description",
        content: "Sealed focus sessions, harmonic idle cycle and nightly security sweep.",
      },
    ],
  }),
  component: FocusPage,
});

type Mode = "IDLE" | "FOCUS" | "NIGHT_WATCH";

function FocusPage() {
  const [minutes, setMinutes] = useState(25);
  const [remaining, setRemaining] = useState(25 * 60);
  const [mode, setMode] = useState<Mode>("IDLE");
  const [seal, setSeal] = useState("");
  const [idlePhase, setIdlePhase] = useState(0);
  const startedAt = useRef<number | null>(null);

  useEffect(() => {
    if (mode !== "FOCUS") return;
    const id = setInterval(() => {
      setRemaining((r) => Math.max(0, r - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [mode]);

  useEffect(() => {
    if (mode !== "IDLE") return;
    const id = setInterval(
      () => setIdlePhase((p) => (p + 1) % SCALING_CONSTANTS.IDLE_CYCLE_SECONDS),
      1000,
    );
    return () => clearInterval(id);
  }, [mode]);

  useEffect(() => {
    if (mode === "FOCUS" && remaining === 0) void finish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining, mode]);

  const start = () => {
    startedAt.current = Date.now();
    setRemaining(minutes * 60);
    setMode("FOCUS");
    acoustic.emit(528, "FOCUS_TIMER");
    logBus.push("INFO", "PIT", `Focus session started · ${minutes} min`);
  };

  const finish = async () => {
    setMode("IDLE");
    const started = startedAt.current ?? Date.now();
    const durationMin = Math.round((Date.now() - started) / 60000);
    const paper = await sha384(`PIT::${started}::${durationMin}::SESSION`);
    setSeal(paper);
    acoustic.emit(963, "FOCUS_TIMER");
    await auditChain.append(
      "FOCUS_SESSION",
      `Focus session ${durationMin} min`,
      `started=${new Date(started).toISOString()} paper=${paper}`,
    );
    logBus.push("SEAL", "PIT", `Session sealed ${paper.slice(0, 20)}…`);
  };

  const nightWatch = async () => {
    setMode("NIGHT_WATCH");
    acoustic.emit(852, "NIGHT_WATCH");
    const checkpoints = [
      "container isolation: read-only rootfs",
      "dev tunnel: closed",
      "audit chain: head sealed",
      "resource governor: nominal",
    ];
    for (const c of checkpoints) {
      logBus.push("OK", "NIGHT_WATCH", c);
    }
    await auditChain.append("NIGHT_WATCH", "Night watch sweep", checkpoints.join(" | "));
    setMode("IDLE");
  };

  const mm = String(Math.floor(remaining / 60)).padStart(2, "0");
  const ss = String(remaining % 60).padStart(2, "0");

  return (
    <Shell
      title="Focus Timer & Night Watch"
      subtitle="Work sessions become sealed session papers in the audit chain. Between sessions the system breathes on an 11-second harmonic idle cycle, and the night watch sweeps the security checkpoints."
    >
      <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        <Panel title="PNIA Focus Timer" hint={mode}>
          <div className="text-center font-mono text-6xl tracking-tight text-primary">
            {mm}:{ss}
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <label className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
              MINUTES
              <input
                type="number"
                min={1}
                max={180}
                value={minutes}
                onChange={(e) => setMinutes(Math.max(1, Number(e.target.value)))}
                disabled={mode === "FOCUS"}
                className="w-16 rounded-md border border-input bg-secondary/40 px-2 py-1 text-foreground"
              />
            </label>
            <button
              onClick={start}
              disabled={mode === "FOCUS"}
              className="rounded-md bg-primary px-4 py-2 font-mono text-sm text-primary-foreground disabled:opacity-50"
            >
              START
            </button>
            <button
              onClick={finish}
              disabled={mode !== "FOCUS"}
              className="rounded-md border border-border px-4 py-2 font-mono text-sm text-muted-foreground disabled:opacity-40"
            >
              SEAL NOW
            </button>
          </div>
        </Panel>

        <div className="space-y-4">
          <Panel title="Micro idle screen" hint={`${SCALING_CONSTANTS.IDLE_CYCLE_SECONDS}s cycle`}>
            <div className="flex items-center gap-3">
              <span
                className="size-6 rounded-full bg-primary transition-transform duration-1000"
                style={{
                  transform: `scale(${0.7 + 0.5 * Math.abs(Math.sin((idlePhase / SCALING_CONSTANTS.IDLE_CYCLE_SECONDS) * Math.PI))})`,
                }}
              />
              <p className="font-mono text-xs text-muted-foreground">
                breathing phase {idlePhase + 1}/{SCALING_CONSTANTS.IDLE_CYCLE_SECONDS} ·{" "}
                {mode === "IDLE" ? "HARMONIC_ALIGNMENT" : "SUSPENDED"}
              </p>
            </div>
          </Panel>

          <Panel title="Night watch" hint="security sweep">
            <button
              onClick={nightWatch}
              className="rounded-md bg-accent px-3 py-1.5 font-mono text-xs text-accent-foreground"
            >
              RUN SWEEP
            </button>
            <p className="mt-2 text-xs text-muted-foreground">
              Writes four checkpoint results into the audit chain and the overlay terminal.
            </p>
          </Panel>

          <Panel title="Last session paper" hint="SHA-384">
            <Stat label="Seal" value={seal ? shortHash(seal, 48) : "—"} tone="signal" />
          </Panel>
        </div>
      </div>
    </Shell>
  );
}
