import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Panel, Shell, Stat } from "@/components/Shell";
import {
  APEX_ID,
  CONSENSUS_NODES,
  MASTER_MODULES,
  REGISTRY_TOTAL,
  buildRegistry,
  type AgentLayer,
} from "@/engine/registry";

export const Route = createFileRoute("/agents")({
  head: () => ({
    meta: [
      { title: "Agent Registry — 822 Profiles Across Six Layers" },
      {
        name: "description",
        content:
          "Browse all 822 swarm agents: 12 master modules, 333 implementation workers, 33 cross routes, 444 KDB+ specialists, 11 consensus nodes and the apex controller.",
      },
      { property: "og:title", content: "Agent Registry — Resonance IDE" },
      {
        property: "og:description",
        content: "All 822 agent profiles mapped onto the 333 → 11 → 1 swarm topology.",
      },
    ],
  }),
  component: AgentsPage,
});

const LAYERS: (AgentLayer | "ALL")[] = ["ALL", "MASTER", "WORKER", "CROSS", "KDB"];

function AgentsPage() {
  const [layer, setLayer] = useState<AgentLayer | "ALL">("ALL");
  const [module, setModule] = useState<string>("ALL");
  const [query, setQuery] = useState("");

  const registry = useMemo(() => buildRegistry(), []);
  const filtered = useMemo(
    () =>
      registry.filter(
        (a) =>
          (layer === "ALL" || a.layer === layer) &&
          (module === "ALL" || a.module === module) &&
          (query === "" || a.id.includes(query.toLowerCase())),
      ),
    [registry, layer, module, query],
  );

  return (
    <Shell
      title="Agent Registry"
      subtitle="Every profile in the swarm, mapped to its master module. 12 + 333 + 33 + 444 = 822, plus 11 consensus bundlers and one apex controller."
    >
      <div className="grid gap-2 md:grid-cols-4">
        <Stat label="Registry" value={`${REGISTRY_TOTAL} agents`} tone="signal" />
        <Stat label="Consensus" value={`${CONSENSUS_NODES.length} nodes`} />
        <Stat label="Apex" value={APEX_ID} tone="good" />
        <Stat label="Visible" value={String(filtered.length)} tone="warn" />
      </div>

      <Panel className="mt-4" title="Filter">
        <div className="flex flex-wrap items-center gap-2">
          {LAYERS.map((l) => (
            <button
              key={l}
              onClick={() => setLayer(l)}
              className={`rounded-md border border-border px-3 py-1.5 font-mono text-xs transition-colors ${
                layer === l ? "bg-primary text-primary-foreground" : "text-muted-foreground"
              }`}
            >
              {l}
            </button>
          ))}
          <select
            value={module}
            onChange={(e) => setModule(e.target.value)}
            className="rounded-md border border-input bg-secondary/40 px-2 py-1.5 font-mono text-xs text-foreground"
          >
            <option value="ALL">ALL MODULES</option>
            {MASTER_MODULES.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="impl-042"
            className="rounded-md border border-input bg-secondary/40 px-3 py-1.5 font-mono text-xs text-foreground outline-none focus:ring-1 focus:ring-ring"
          />
        </div>
      </Panel>

      <Panel className="mt-4" title="Profiles" hint={`${filtered.length} shown`}>
        <div className="grid max-h-[32rem] grid-cols-2 gap-1 overflow-y-auto pr-1 sm:grid-cols-3 lg:grid-cols-5">
          {filtered.map((a) => (
            <div
              key={a.id}
              className="rounded-md border border-border bg-secondary/30 px-2 py-1.5 font-mono text-[11px]"
            >
              <div className="truncate text-foreground">{a.id}</div>
              <div className="truncate text-muted-foreground">{a.module}</div>
              <div className="text-primary">{a.layer}</div>
            </div>
          ))}
        </div>
      </Panel>
    </Shell>
  );
}
