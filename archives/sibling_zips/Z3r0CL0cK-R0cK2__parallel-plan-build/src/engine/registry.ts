/**
 * Agent registry + swarm topology.
 * 12 Master modules, 333 Workers (impl-001..333), 33 Cross routes,
 * 444 KDB+ specialists, 11 Consensus nodes, 1 Apex = 822 agents.
 */

export const MASTER_MODULES = [
  "PNIA_IDENTITY",
  "ACOUSTIC_RESONANCE",
  "ZERO_TRUST",
  "MESH_COLLAPSE",
  "HEALTH_MONITOR",
  "RESOURCE_GOVERNOR",
  "AUDIT_CHAIN",
  "MCP_BRIDGE",
  "CONTAINER_SECURITY",
  "TIME_SCALING",
  "ABUNDANCE_BRIDGE",
  "AUTHORITY_COMPLIANCE",
] as const;

export type MasterModule = (typeof MASTER_MODULES)[number];

export type AgentLayer = "MASTER" | "WORKER" | "CROSS" | "KDB" | "CONSENSUS" | "APEX";

export interface AgentProfile {
  id: string;
  layer: AgentLayer;
  module: MasterModule;
  index: number;
}

const pad = (n: number, w: number) => String(n).padStart(w, "0");
const mod = (i: number): MasterModule =>
  MASTER_MODULES[i % MASTER_MODULES.length] as MasterModule;

export function buildRegistry(): AgentProfile[] {
  const agents: AgentProfile[] = [];
  MASTER_MODULES.forEach((m, i) =>
    agents.push({ id: `master-${pad(i + 1, 2)}`, layer: "MASTER", module: m, index: i + 1 }),
  );
  for (let i = 1; i <= 333; i++)
    agents.push({ id: `impl-${pad(i, 3)}`, layer: "WORKER", module: mod(i - 1), index: i });
  for (let i = 1; i <= 33; i++)
    agents.push({ id: `cross-${pad(i, 2)}`, layer: "CROSS", module: mod(i - 1), index: i });
  for (let i = 1; i <= 444; i++)
    agents.push({ id: `kdb-impl-${pad(i, 3)}`, layer: "KDB", module: mod(i - 1), index: i });
  return agents;
}

export const REGISTRY_TOTAL = 12 + 333 + 33 + 444;

export interface ConsensusNode {
  id: string;
  module: MasterModule;
}

export const CONSENSUS_NODES: ConsensusNode[] = MASTER_MODULES.slice(0, 11).map((m, i) => ({
  id: `consensus-${pad(i + 1, 2)}`,
  module: m,
}));

export const APEX_ID = "APEX_RESONANCE_001";
