import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/_authenticated/portal/pool")({
  head: () => ({ meta: [{ title: "HCOS // RESOURCE_POOL" }] }),
  component: ResourcePool,
});

type Node = {
  id: string; name: string; status: "online" | "offline" | "degraded" | "unknown";
  cpu_cores: number | null; gpu_count: number | null;
  mem_gb: number | null; storage_gb: number | null;
};
type Metric = { node_id: string; cpu_pct: number | null; mem_pct: number | null; gpu_pct: number | null; storage_pct: number | null; throughput_mbps: number | null; captured_at: string };

function fmt(v: number | null, suffix = "") {
  return v == null ? "—" : `${v.toLocaleString(undefined, { maximumFractionDigits: 1 })}${suffix}`;
}

function ResourcePool() {
  const { user } = useAuth();
  const [nodes, setNodes] = useState<Node[]>([]);
  const [latest, setLatest] = useState<Record<string, Metric>>({});

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      const { data: n } = await supabase.from("nodes").select("id,name,status,cpu_cores,gpu_count,mem_gb,storage_gb");
      const ns = (n ?? []) as Node[];
      setNodes(ns);
      if (ns.length) {
        const { data: m } = await supabase
          .from("node_metrics")
          .select("node_id,cpu_pct,mem_pct,gpu_pct,storage_pct,throughput_mbps,captured_at")
          .in("node_id", ns.map(x=>x.id))
          .order("captured_at", { ascending: false });
        const map: Record<string, Metric> = {};
        for (const row of (m ?? []) as Metric[]) if (!map[row.node_id]) map[row.node_id] = row;
        setLatest(map);
      }
    };
    load();
    const ch = supabase.channel("pool")
      .on("postgres_changes", { event: "*", schema: "public", table: "nodes" }, load)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "node_metrics" }, load)
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [user?.id]);

  const online = nodes.filter(n => n.status === "online");
  const sum = (key: keyof Node) => online.reduce((a, n) => a + (Number(n[key]) || 0), 0);
  const totalCpu = sum("cpu_cores");
  const totalGpu = sum("gpu_count");
  const totalMem = sum("mem_gb");
  const totalStorage = sum("storage_gb");

  // Real-time used capacity via latest metric % × declared capacity
  const usedCpu = online.reduce((a, n) => a + (Number(n.cpu_cores) || 0) * ((latest[n.id]?.cpu_pct ?? 0) / 100), 0);
  const usedMem = online.reduce((a, n) => a + (Number(n.mem_gb) || 0) * ((latest[n.id]?.mem_pct ?? 0) / 100), 0);
  const usedGpu = online.reduce((a, n) => a + (Number(n.gpu_count) || 0) * ((latest[n.id]?.gpu_pct ?? 0) / 100), 0);
  const usedStorage = online.reduce((a, n) => a + (Number(n.storage_gb) || 0) * ((latest[n.id]?.storage_pct ?? 0) / 100), 0);
  const totalThroughput = online.reduce((a, n) => a + (latest[n.id]?.throughput_mbps ?? 0), 0);

  const Bar = ({ used, total }: { used: number; total: number }) => {
    const pct = total > 0 ? Math.min(100, (used / total) * 100) : 0;
    return (
      <div className="h-2 bg-muted/40 rounded overflow-hidden">
        <div className="h-full neon-glow-cyan" style={{ width: `${pct}%`, background: "var(--neon-cyan)" }} />
      </div>
    );
  };

  const cards = [
    { label: "CPU_CORES", used: usedCpu, total: totalCpu, suffix: " cores" },
    { label: "GPU_UNITS", used: usedGpu, total: totalGpu, suffix: " gpus" },
    { label: "MEMORY", used: usedMem, total: totalMem, suffix: " GB" },
    { label: "STORAGE", used: usedStorage, total: totalStorage, suffix: " GB" },
  ];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-black neon-text-cyan tracking-wider" style={{ fontFamily: "Orbitron, sans-serif" }}>RESOURCE_POOL</h1>
        <p className="text-xs text-muted-foreground tracking-widest">// HPC cluster aggregate · {online.length} of {nodes.length} nodes online</p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map(c => (
          <div key={c.label} className="bg-card border neon-border rounded-lg p-4 space-y-2">
            <div className="text-[10px] tracking-widest text-muted-foreground">{c.label}</div>
            <div className="text-2xl font-black neon-text-cyan">{fmt(c.used, c.suffix)}</div>
            <div className="text-[10px] text-muted-foreground">of {fmt(c.total, c.suffix)} declared</div>
            <Bar used={c.used} total={c.total} />
          </div>
        ))}
      </div>

      <div className="bg-card border border-border rounded-lg p-4">
        <div className="text-[10px] tracking-widest text-muted-foreground">AGGREGATE_THROUGHPUT</div>
        <div className="text-3xl font-black neon-text-magenta">{fmt(totalThroughput, " Mbps")}</div>
      </div>

      <div className="bg-card border border-border rounded-lg">
        <div className="px-4 py-2 border-b border-border text-xs tracking-widest neon-text-cyan">// PER_NODE_BREAKDOWN</div>
        <table className="w-full text-xs">
          <thead className="bg-muted/30">
            <tr className="text-left text-[10px] tracking-widest text-muted-foreground">
              <th className="p-3">NODE</th><th className="p-3">STATUS</th>
              <th className="p-3">CPU</th><th className="p-3">GPU</th><th className="p-3">MEM</th><th className="p-3">STORAGE</th>
            </tr>
          </thead>
          <tbody>
            {nodes.length === 0 && <tr><td colSpan={6} className="p-4 text-muted-foreground">// no nodes registered</td></tr>}
            {nodes.map((n) => {
              const m = latest[n.id];
              return (
                <tr key={n.id} className="border-t border-border">
                  <td className="p-3">{n.name}</td>
                  <td className="p-3 uppercase tracking-widest text-[10px]">{n.status}</td>
                  <td className="p-3">{fmt((Number(n.cpu_cores) || 0) * ((m?.cpu_pct ?? 0)/100), "/" + fmt(n.cpu_cores))}</td>
                  <td className="p-3">{fmt((Number(n.gpu_count) || 0) * ((m?.gpu_pct ?? 0)/100), "/" + fmt(n.gpu_count))}</td>
                  <td className="p-3">{fmt((Number(n.mem_gb) || 0) * ((m?.mem_pct ?? 0)/100), "/" + fmt(n.mem_gb) + " GB")}</td>
                  <td className="p-3">{fmt((Number(n.storage_gb) || 0) * ((m?.storage_pct ?? 0)/100), "/" + fmt(n.storage_gb) + " GB")}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="text-[10px] text-muted-foreground tracking-widest">
        // declare cpu_cores / gpu_count / mem_gb / storage_gb on each node (NODES → edit) for accurate aggregation
      </div>
    </div>
  );
}
