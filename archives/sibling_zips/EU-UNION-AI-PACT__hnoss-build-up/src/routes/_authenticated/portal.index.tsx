import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { StatusPill } from "@/components/StatusPill";
import { formatDistanceToNow } from "date-fns";

export const Route = createFileRoute("/_authenticated/portal/")({
  head: () => ({ meta: [{ title: "HCOS // OVERVIEW" }] }),
  component: Overview,
});

type Node = { id: string; name: string; status: "online" | "offline" | "degraded" | "unknown"; last_seen_at: string | null };
type Activity = { id: string; event_type: string; severity: string; message: string; created_at: string };
type Metric = { node_id: string; cpu_pct: number | null; mem_pct: number | null; gpu_pct: number | null; storage_pct: number | null; throughput_mbps: number | null; captured_at: string };

function Overview() {
  const { user } = useAuth();
  const [nodes, setNodes] = useState<Node[]>([]);
  const [activity, setActivity] = useState<Activity[]>([]);
  const [latestByNode, setLatest] = useState<Record<string, Metric>>({});

  const load = async () => {
    if (!user) return;
    const [n, a] = await Promise.all([
      supabase.from("nodes").select("id,name,status,last_seen_at").order("created_at", { ascending: false }),
      supabase.from("activity_log").select("id,event_type,severity,message,created_at").order("created_at", { ascending: false }).limit(20),
    ]);
    setNodes((n.data ?? []) as Node[]);
    setActivity((a.data ?? []) as Activity[]);
    if (n.data && n.data.length) {
      const ids = n.data.map((x) => x.id);
      const { data: m } = await supabase
        .from("node_metrics")
        .select("node_id,cpu_pct,mem_pct,gpu_pct,storage_pct,throughput_mbps,captured_at")
        .in("node_id", ids)
        .order("captured_at", { ascending: false });
      const map: Record<string, Metric> = {};
      for (const row of (m ?? []) as Metric[]) if (!map[row.node_id]) map[row.node_id] = row;
      setLatest(map);
    } else setLatest({});
  };

  useEffect(() => {
    load();
    const ch = supabase
      .channel("overview")
      .on("postgres_changes", { event: "*", schema: "public", table: "nodes" }, load)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "activity_log" }, load)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "node_metrics" }, load)
      .subscribe();
    return () => { supabase.removeChannel(ch); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const counts = {
    online: nodes.filter((n) => n.status === "online").length,
    offline: nodes.filter((n) => n.status === "offline").length,
    degraded: nodes.filter((n) => n.status === "degraded").length,
    unknown: nodes.filter((n) => n.status === "unknown").length,
  };

  const agg = (key: keyof Metric) => {
    const vals = Object.values(latestByNode).map((m) => m[key]).filter((v): v is number => typeof v === "number");
    if (!vals.length) return null;
    return vals.reduce((a, b) => a + b, 0) / vals.length;
  };
  const fmt = (v: number | null, suffix = "%") => v == null ? "NO_DATA" : `${v.toFixed(1)}${suffix}`;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-black neon-text-cyan tracking-wider" style={{ fontFamily: "Orbitron, sans-serif" }}>OVERVIEW</h1>
        <p className="text-xs text-muted-foreground tracking-widest">// real-time aggregate of your registered nodes</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {([
          ["ONLINE", counts.online, "text-success"],
          ["OFFLINE", counts.offline, "text-destructive"],
          ["DEGRADED", counts.degraded, "text-warning"],
          ["UNKNOWN", counts.unknown, "text-muted-foreground"],
        ] as const).map(([label, val, cls]) => (
          <div key={label} className="bg-card border neon-border rounded-lg p-4">
            <div className="text-[10px] tracking-widest text-muted-foreground">{label}</div>
            <div className={`text-3xl font-black ${cls}`}>{val}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {([
          ["CPU_AVG", agg("cpu_pct")],
          ["MEM_AVG", agg("mem_pct")],
          ["GPU_AVG", agg("gpu_pct")],
          ["STORAGE_AVG", agg("storage_pct")],
        ] as const).map(([l, v]) => (
          <div key={l} className="bg-card border border-border rounded-lg p-4">
            <div className="text-[10px] tracking-widest text-muted-foreground">{l}</div>
            <div className="text-xl font-bold neon-text-cyan">{fmt(v)}</div>
          </div>
        ))}
        <div className="bg-card border border-border rounded-lg p-4">
          <div className="text-[10px] tracking-widest text-muted-foreground">THROUGHPUT_AVG</div>
          <div className="text-xl font-bold neon-text-cyan">{fmt(agg("throughput_mbps"), " Mbps")}</div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-card border border-border rounded-lg">
          <div className="px-4 py-2 border-b border-border text-xs tracking-widest neon-text-cyan">NODES</div>
          <div className="divide-y divide-border max-h-[400px] overflow-auto">
            {nodes.length === 0 && <div className="p-4 text-xs text-muted-foreground">// no nodes registered</div>}
            {nodes.map((n) => (
              <div key={n.id} className="p-3 flex items-center justify-between">
                <div>
                  <div className="text-sm">{n.name}</div>
                  <div className="text-[10px] text-muted-foreground">
                    {n.last_seen_at ? `seen ${formatDistanceToNow(new Date(n.last_seen_at))} ago` : "never seen"}
                  </div>
                </div>
                <StatusPill status={n.status} />
              </div>
            ))}
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg">
          <div className="px-4 py-2 border-b border-border text-xs tracking-widest neon-text-magenta">ACTIVITY_LOG</div>
          <div className="divide-y divide-border max-h-[400px] overflow-auto">
            {activity.length === 0 && <div className="p-4 text-xs text-muted-foreground">// no activity yet</div>}
            {activity.map((a) => (
              <div key={a.id} className="p-3">
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] tracking-widest font-bold ${
                    a.severity === "error" ? "text-destructive" : a.severity === "warning" ? "text-warning" : a.severity === "success" ? "text-success" : "neon-text-cyan"
                  }`}>{a.event_type}</span>
                  <span className="text-[10px] text-muted-foreground ml-auto">{formatDistanceToNow(new Date(a.created_at))} ago</span>
                </div>
                <div className="text-xs text-foreground/80 mt-1">{a.message}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
