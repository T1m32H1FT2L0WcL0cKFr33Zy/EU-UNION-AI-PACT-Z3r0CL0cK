import { createFileRoute } from "@tanstack/react-router";
import { Panel, Shell } from "@/components/Shell";
import { MASTER_MODULES } from "@/engine/registry";
import { SCALING_CONSTANTS } from "@/engine/resonance";

export const Route = createFileRoute("/architecture")({
  head: () => ({
    meta: [
      { title: "Architecture — Layers, Policies and the 822-Agent Mapping" },
      {
        name: "description",
        content:
          "How the Swarm Resonance Engine is put together: swarm core, stability layer, audit layer, resonance layer, and the zero-trust plus zero-cache policies behind them.",
      },
      { property: "og:title", content: "Architecture — Resonance IDE" },
      {
        property: "og:description",
        content: "Swarm core, stability, audit and resonance layers of the 822-agent engine.",
      },
    ],
  }),
  component: ArchitecturePage,
});

const LAYERS = [
  {
    name: "A · Swarm core",
    items: [
      "PNIA Identity — SHA-384 genesis anchor, fingerprint, task signatures",
      "Acoustic Engine — 15 anchors 174–963 Hz, event history, Web Audio output",
      "Zero-Trust Validator — MOCK/DUMMY/FAKE/PLACEHOLDER/TODO defense",
      "Mesh Collapse — Merkle reduction, SHA-512 master signature, Zero-Cache wipe",
      "Authority Compliance — orchestrator, module routing, secure finish loop",
    ],
  },
  {
    name: "B · Stability",
    items: [
      "Resource Governor — adaptive batch sizing against measured frame budget",
      "Anti-Freeze Sentinel — hard circuit breaker, no stall, no blackscreen",
      "Health Monitor — heartbeat, exponential backoff self-healing, degradation",
      "System Sentinel, Micro Idle Screen, Night Watch",
    ],
  },
  {
    name: "C · Audit",
    items: [
      "Sovereign Audit Logger — hash-linked append-only chain",
      "Toolchain, AppImage, MCP, Database-MCP, Container, Dev Tunnel, Shortcut auditors",
      "CSV export and printable sealed HTML report",
    ],
  },
  {
    name: "D · Resonance & time",
    items: [
      "Solfeggio Engine with 666 Hz abundance modulator",
      "Dynamic Solfeggio time-scaling — load-damped scale factor",
      "Valued scaling constants, Figo Abundance and Struct-Abodent bridges",
      "Focus Timer with sealed session papers, News Logger",
    ],
  },
];

function ArchitecturePage() {
  return (
    <Shell
      title="Architecture"
      subtitle="333 workers collapse into 11 consensus bundlers, which collapse into exactly one apex truth. Every layer below exists to make that single truth defensible."
    >
      <Panel title="Topology" hint="333 → 11 → 1">
        <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed text-muted-foreground">
          {`  L1  impl-001 … impl-333        333 asynchronous workers
        │  + cross-01 … cross-33   33 cross routes
        ▼
  L2  consensus-01 … consensus-11  11 synchronous bundlers
        ▼
  L3  APEX_RESONANCE_001           1 authority — single source of truth

  side  kdb-impl-001 … kdb-impl-444  444 specialists
  total 12 + 333 + 33 + 444 = ${SCALING_CONSTANTS.TOTAL_AGENTS} agents`}
        </pre>
      </Panel>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {LAYERS.map((l) => (
          <Panel key={l.name} title={l.name}>
            <ul className="space-y-1 text-xs text-muted-foreground">
              {l.items.map((i) => (
                <li key={i}>
                  <span className="text-primary">·</span> {i}
                </li>
              ))}
            </ul>
          </Panel>
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel title="Master modules" hint="12">
          <ul className="grid gap-1 font-mono text-[11px] text-muted-foreground sm:grid-cols-2">
            {MASTER_MODULES.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </Panel>
        <Panel title="Policies">
          <ul className="space-y-2 text-xs text-muted-foreground">
            <li>
              <span className="text-foreground">Zero-Trust:</span> no payload reaches consensus
              without passing the placeholder immune check. A violation halts the run.
            </li>
            <li>
              <span className="text-foreground">Zero-Cache:</span> after each collapse all
              intermediate signature buffers are overwritten with padding and the acoustic history
              is wiped.
            </li>
            <li>
              <span className="text-foreground">Evidence mode:</span> auditors that would need OS
              access seal real evidence you provide — never invented results.
            </li>
          </ul>
        </Panel>
      </div>
    </Shell>
  );
}
