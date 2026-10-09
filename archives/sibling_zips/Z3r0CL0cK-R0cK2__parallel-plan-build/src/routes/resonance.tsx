import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Panel, Shell, Stat } from "@/components/Shell";
import { FREQUENCY_ANCHORS, acoustic } from "@/engine/acoustic";
import {
  BASE_MODULATOR,
  SCALING_CONSTANTS,
  abundanceCoefficient,
  resonanceKey,
  resonanceStatus,
} from "@/engine/resonance";
import { auditChain } from "@/engine/audit";
import { shortHash } from "@/engine/pnia";

export const Route = createFileRoute("/resonance")({
  head: () => ({
    meta: [
      { title: "Resonance Engine — Solfeggio Anchors & Dynamic Time Scaling" },
      {
        name: "description",
        content:
          "15 frequency anchors from 174 Hz to 963 Hz, the 666 Hz abundance modulator, dynamic time-scale factors and audible tone output for the swarm's harmonic layer.",
      },
      { property: "og:title", content: "Resonance Engine — Resonance IDE" },
      {
        property: "og:description",
        content: "Solfeggio anchors, 666 Hz abundance modulator and dynamic time-scale control.",
      },
    ],
  }),
  component: ResonancePage,
});

function ResonancePage() {
  const [activeHz, setActiveHz] = useState(BASE_MODULATOR);
  const [load, setLoad] = useState(0.2);
  const [idle, setIdle] = useState(false);
  const [audible, setAudible] = useState(false);
  const [key, setKey] = useState<string>("");

  const status = resonanceStatus(activeHz, load, idle);

  const play = (hz: number) => {
    setActiveHz(hz);
    acoustic.tone(hz, 0.35, 0.06);
    acoustic.emit(hz, "RESONANCE_CONSOLE");
  };

  const seal = async () => {
    const k = await resonanceKey("SYSTEM_BOOT", activeHz);
    setKey(k);
    await auditChain.append(
      "RESONANCE",
      `Resonance key @ ${activeHz}Hz`,
      `mode=${status.mode} scale=${status.scaleFactor} key=${k}`,
    );
  };

  return (
    <Shell
      title="Resonance Engine"
      subtitle="The harmonic layer. Every process derives its fingerprint under the influence of the 666 Hz abundance modulator, and the perceived time scale bends with frequency and load rather than ticking rigidly."
    >
      <div className="grid gap-2 md:grid-cols-4">
        <Stat label="Active frequency" value={`${activeHz} Hz`} tone="signal" />
        <Stat label="Mode" value={status.mode} tone="good" />
        <Stat label="Time-scale factor" value={status.scaleFactor.toFixed(3)} tone="warn" />
        <Stat
          label="Abundance coefficient"
          value={abundanceCoefficient(activeHz / 8, load).toFixed(3)}
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[2fr_1fr]">
        <Panel title="Frequency anchors" hint="15 · 174–963 Hz">
          <div className="grid gap-1 sm:grid-cols-2 lg:grid-cols-3">
            {FREQUENCY_ANCHORS.map((a) => (
              <button
                key={a.hz}
                onClick={() => play(a.hz)}
                className={`rounded-md border border-border px-3 py-2 text-left transition-colors ${
                  activeHz === a.hz ? "bg-primary/15 border-primary" : "bg-secondary/30"
                }`}
              >
                <div className="font-mono text-xs text-primary">{a.hz} Hz</div>
                <div className="font-mono text-[11px] text-foreground">{a.name}</div>
                <div className="text-[11px] text-muted-foreground">{a.meaning}</div>
              </button>
            ))}
          </div>
          <label className="mt-3 flex items-center gap-2 font-mono text-xs text-muted-foreground">
            <input
              type="checkbox"
              checked={audible}
              onChange={(e) => {
                setAudible(e.target.checked);
                acoustic.audible = e.target.checked;
              }}
              className="accent-primary"
            />
            AUDIBLE OUTPUT (Web Audio)
          </label>
        </Panel>

        <div className="space-y-4">
          <Panel title="Dynamic time scaling" hint="load-damped">
            <label className="block font-mono text-[11px] text-muted-foreground">
              LOAD {Math.round(load * 100)}%
              <input
                type="range"
                min={0}
                max={100}
                value={load * 100}
                onChange={(e) => setLoad(Number(e.target.value) / 100)}
                className="mt-1 w-full accent-primary"
              />
            </label>
            <label className="mt-3 flex items-center gap-2 font-mono text-xs text-muted-foreground">
              <input
                type="checkbox"
                checked={idle}
                onChange={(e) => setIdle(e.target.checked)}
                className="accent-primary"
              />
              HARMONIC IDLE ({SCALING_CONSTANTS.IDLE_CYCLE_SECONDS}s cycle)
            </label>
            <p className="mt-3 font-mono text-[11px] text-muted-foreground">
              scale = (Hz / {BASE_MODULATOR}) / (1 + load) = {status.scaleFactor.toFixed(3)}
            </p>
          </Panel>

          <Panel title="Resonance key" hint="SHA-384">
            <button
              onClick={seal}
              className="rounded-md bg-primary px-3 py-1.5 font-mono text-xs text-primary-foreground"
            >
              GENERATE & SEAL
            </button>
            <p className="mt-2 break-all font-mono text-[11px] text-muted-foreground">
              {key ? shortHash(key, 64) : "no key generated yet"}
            </p>
          </Panel>

          <Panel title="Scaling constants" hint="fixed">
            <ul className="grid gap-1 font-mono text-[11px] text-muted-foreground">
              {Object.entries(SCALING_CONSTANTS).map(([k, v]) => (
                <li key={k} className="flex justify-between gap-2">
                  <span>{k}</span>
                  <span className="text-foreground">{String(v)}</span>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </Shell>
  );
}
