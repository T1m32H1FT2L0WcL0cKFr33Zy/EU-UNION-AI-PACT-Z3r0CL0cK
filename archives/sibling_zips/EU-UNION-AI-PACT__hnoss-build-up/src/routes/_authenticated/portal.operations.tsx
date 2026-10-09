import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { useServerFn } from "@tanstack/react-start";
import { pingAllNodes, refreshAllMetrics } from "@/server/operations.functions";
import { toast } from "sonner";
import { format } from "date-fns";
import { Radio, RefreshCw } from "lucide-react";

export const Route = createFileRoute("/_authenticated/portal/operations")({
  head: () => ({ meta: [{ title: "HCOS // OPS_CONSOLE" }] }),
  component: OpsConsole,
});

type Activity = { id: string; event_type: string; severity: string; message: string; created_at: string };

function OpsConsole() {
  const [log, setLog] = useState<Activity[]>([]);
  const pingAll = useServerFn(pingAllNodes);
  const refresh = useServerFn(refreshAllMetrics);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    supabase.from("activity_log").select("*").order("created_at", { ascending: false }).limit(200)
      .then(({ data }) => setLog((data ?? []) as Activity[]));
    const ch = supabase.channel("ops-stream")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "activity_log" },
        (p) => setLog((prev) => [p.new as Activity, ...prev].slice(0, 200)))
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, []);

  const onPingAll = async () => {
    setBusy("ping");
    try { const r = await pingAll({}); toast.success(`${r.online}/${r.count} online`); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
    finally { setBusy(null); }
  };
  const onRefresh = async () => {
    setBusy("refresh");
    try { const r = await refresh({}); toast.success(`${r.ok}/${r.count} metrics captured`); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
    finally { setBusy(null); }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-black neon-text-cyan tracking-wider" style={{ fontFamily: "Orbitron, sans-serif" }}>OPS_CONSOLE</h1>
          <p className="text-xs text-muted-foreground tracking-widest">// realtime activity stream · executes real HTTP calls to all your nodes</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={onPingAll} disabled={busy !== null}><Radio className="w-4 h-4 mr-1" />{busy === "ping" ? "PINGING..." : "PING_ALL"}</Button>
          <Button onClick={onRefresh} disabled={busy !== null} variant="outline"><RefreshCw className="w-4 h-4 mr-1" />{busy === "refresh" ? "FETCHING..." : "REFRESH_METRICS"}</Button>
        </div>
      </div>

      <div className="bg-card border border-border rounded-lg">
        <div className="px-4 py-2 border-b border-border text-xs tracking-widest neon-text-magenta flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-success animate-pulse" />LIVE_STREAM · {log.length} events
        </div>
        <div className="font-mono text-xs max-h-[600px] overflow-auto">
          {log.length === 0 && <div className="p-4 text-muted-foreground">// awaiting events...</div>}
          {log.map((a) => (
            <div key={a.id} className="px-4 py-1.5 hover:bg-muted/20 flex gap-3 border-b border-border/30">
              <span className="text-muted-foreground">{format(new Date(a.created_at), "HH:mm:ss")}</span>
              <span className={`font-bold w-32 truncate ${a.severity === "error" ? "text-destructive" : a.severity === "warning" ? "text-warning" : a.severity === "success" ? "text-success" : "neon-text-cyan"}`}>{a.event_type}</span>
              <span className="flex-1">{a.message}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
