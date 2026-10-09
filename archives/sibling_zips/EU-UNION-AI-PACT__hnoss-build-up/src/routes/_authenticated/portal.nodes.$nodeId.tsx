import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { StatusPill } from "@/components/StatusPill";
import { useServerFn } from "@tanstack/react-start";
import { pingNode, fetchNodeMetrics } from "@/server/nodes.functions";
import { toast } from "sonner";
import { format, formatDistanceToNow } from "date-fns";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { ArrowLeft, Radio, RefreshCw } from "lucide-react";

export const Route = createFileRoute("/_authenticated/portal/nodes/$nodeId")({
  head: () => ({ meta: [{ title: "HCOS // NODE" }] }),
  component: NodeDetail,
});

type Node = { id: string; name: string; endpoint_url: string; region: string | null; node_type: string | null; status: "online" | "offline" | "degraded" | "unknown"; last_seen_at: string | null; last_error: string | null };
type Metric = { id: string; captured_at: string; cpu_pct: number | null; mem_pct: number | null; gpu_pct: number | null; storage_pct: number | null; throughput_mbps: number | null };
type Activity = { id: string; event_type: string; severity: string; message: string; created_at: string };

function NodeDetail() {
  const { nodeId } = Route.useParams();
  const [node, setNode] = useState<Node | null>(null);
  const [metrics, setMetrics] = useState<Metric[]>([]);
  const [activity, setActivity] = useState<Activity[]>([]);
  const ping = useServerFn(pingNode);
  const fetchM = useServerFn(fetchNodeMetrics);

  const load = async () => {
    const [n, m, a] = await Promise.all([
      supabase.from("nodes").select("*").eq("id", nodeId).single(),
      supabase.from("node_metrics").select("id,captured_at,cpu_pct,mem_pct,gpu_pct,storage_pct,throughput_mbps").eq("node_id", nodeId).order("captured_at", { ascending: true }).limit(100),
      supabase.from("activity_log").select("id,event_type,severity,message,created_at").eq("node_id", nodeId).order("created_at", { ascending: false }).limit(30),
    ]);
    setNode((n.data as Node) ?? null);
    setMetrics((m.data ?? []) as Metric[]);
    setActivity((a.data ?? []) as Activity[]);
  };

  useEffect(() => {
    load();
    const ch = supabase.channel(`node-${nodeId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "nodes", filter: `id=eq.${nodeId}` }, load)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "node_metrics", filter: `node_id=eq.${nodeId}` }, load)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "activity_log", filter: `node_id=eq.${nodeId}` }, load)
      .subscribe();
    return () => { supabase.removeChannel(ch); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodeId]);

  const onPing = async () => {
    try {
      const r = (await ping({ data: { id: nodeId } })) as { ok: boolean; status?: string; latencyMs?: number; error?: string };
      if (r.ok) toast.success(`${r.status} · ${r.latencyMs}ms`);
      else toast.error(r.error ?? "Failed");
    } catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
  };
  const onFetch = async () => {
    try {
      const r = (await fetchM({ data: { id: nodeId } })) as { ok: boolean; error?: string };
      if (r.ok) toast.success("Metrics captured"); else toast.error(r.error || "Fetch failed");
    } catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
  };

  if (!node) return <div className="p-6 text-xs text-muted-foreground">// loading...</div>;

  const chartData = metrics.map((m) => ({
    t: format(new Date(m.captured_at), "HH:mm:ss"),
    cpu: m.cpu_pct, mem: m.mem_pct, gpu: m.gpu_pct, storage: m.storage_pct,
  }));
  const latest = metrics[metrics.length - 1];

  return (
    <div className="p-6 space-y-6">
      <Link to="/portal/nodes" className="text-xs text-muted-foreground hover:neon-text-cyan inline-flex items-center"><ArrowLeft className="w-3 h-3 mr-1" />back to nodes</Link>

      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-black neon-text-cyan tracking-wider" style={{ fontFamily: "Orbitron, sans-serif" }}>{node.name}</h1>
          <div className="text-xs text-muted-foreground font-mono mt-1">{node.endpoint_url}</div>
          <div className="flex gap-3 mt-2 text-[10px] text-muted-foreground tracking-widest">
            {node.region && <span>REGION: {node.region}</span>}
            {node.node_type && <span>TYPE: {node.node_type}</span>}
            <span>SEEN: {node.last_seen_at ? formatDistanceToNow(new Date(node.last_seen_at)) + " ago" : "never"}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <StatusPill status={node.status} />
          <Button size="sm" variant="outline" onClick={onPing}><Radio className="w-3 h-3 mr-1" />PING</Button>
          <Button size="sm" onClick={onFetch}><RefreshCw className="w-3 h-3 mr-1" />FETCH_METRICS</Button>
        </div>
      </div>

      {node.last_error && (
        <div className="bg-destructive/10 border border-destructive/40 rounded p-3 text-xs text-destructive font-mono">// last_error: {node.last_error}</div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {([
          ["CPU", latest?.cpu_pct, "%"],
          ["MEM", latest?.mem_pct, "%"],
          ["GPU", latest?.gpu_pct, "%"],
          ["STORAGE", latest?.storage_pct, "%"],
          ["THROUGHPUT", latest?.throughput_mbps, " Mbps"],
        ] as const).map(([l, v, s]) => (
          <div key={l} className="bg-card border border-border rounded p-3">
            <div className="text-[10px] tracking-widest text-muted-foreground">{l}</div>
            <div className="text-lg font-bold neon-text-cyan">{v == null ? "NO_DATA" : `${(v as number).toFixed(1)}${s}`}</div>
          </div>
        ))}
      </div>

      <div className="bg-card border border-border rounded-lg p-4">
        <div className="text-xs tracking-widest neon-text-cyan mb-3">METRICS_TIMESERIES · {metrics.length} samples</div>
        {chartData.length === 0 ? (
          <div className="h-[240px] flex items-center justify-center text-xs text-muted-foreground">// NO_DATA · click FETCH_METRICS to capture a real sample from {node.endpoint_url}/metrics</div>
        ) : (
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={chartData}>
              <CartesianGrid stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="t" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
              <YAxis tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
              <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", fontSize: 11 }} />
              <Line type="monotone" dataKey="cpu" stroke="var(--chart-1)" dot={false} name="CPU%" />
              <Line type="monotone" dataKey="mem" stroke="var(--chart-2)" dot={false} name="MEM%" />
              <Line type="monotone" dataKey="gpu" stroke="var(--chart-3)" dot={false} name="GPU%" />
              <Line type="monotone" dataKey="storage" stroke="var(--chart-4)" dot={false} name="STORAGE%" />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="bg-card border border-border rounded-lg">
        <div className="px-4 py-2 border-b border-border text-xs tracking-widest neon-text-magenta">ACTIVITY · {node.name}</div>
        <div className="divide-y divide-border max-h-[300px] overflow-auto">
          {activity.length === 0 && <div className="p-4 text-xs text-muted-foreground">// no activity</div>}
          {activity.map((a) => (
            <div key={a.id} className="p-3">
              <div className="flex items-center gap-2">
                <span className={`text-[10px] tracking-widest font-bold ${a.severity === "error" ? "text-destructive" : a.severity === "warning" ? "text-warning" : a.severity === "success" ? "text-success" : "neon-text-cyan"}`}>{a.event_type}</span>
                <span className="text-[10px] text-muted-foreground ml-auto">{format(new Date(a.created_at), "HH:mm:ss")}</span>
              </div>
              <div className="text-xs mt-1">{a.message}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
