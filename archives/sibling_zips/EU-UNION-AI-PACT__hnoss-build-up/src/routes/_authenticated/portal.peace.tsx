import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { scanForAnomalies, triggerPeacePulse } from "@/server/peace.functions";
import { Shield, Scan, Sparkle } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/portal/peace")({
  head: () => ({ meta: [{ title: "HCOS // PEACE_CONTROL" }] }),
  component: PeaceControl,
});

type Event = {
  id: string; kind: "anomaly" | "protection" | "peace_pulse" | "threshold_breach" | "node_recovered";
  severity: "info" | "warning" | "error" | "success"; message: string; created_at: string;
  node_id: string | null;
};

const KIND_GLYPH: Record<Event["kind"], string> = {
  anomaly: "⚠", protection: "✦", peace_pulse: "☮", threshold_breach: "△", node_recovered: "✓",
};

function PeaceControl() {
  const { user } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [pulse, setPulse] = useState("Universal peace pulse broadcast");
  const [busy, setBusy] = useState(false);

  const scan = useServerFn(scanForAnomalies);
  const broadcast = useServerFn(triggerPeacePulse);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      const { data } = await supabase
        .from("peace_events")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100);
      setEvents((data ?? []) as Event[]);
    };
    load();
    const ch = supabase.channel("peace")
      .on("postgres_changes", { event: "*", schema: "public", table: "peace_events" }, load)
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [user?.id]);

  const runScan = async () => {
    setBusy(true);
    try {
      const r = await scan({ data: undefined });
      toast.success(`Scan complete · ${r.detected} signal(s) detected`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Scan failed");
    } finally { setBusy(false); }
  };

  const sendPulse = async () => {
    if (!pulse.trim()) return;
    setBusy(true);
    try {
      await broadcast({ data: { message: pulse, kind: "peace_pulse" } });
      toast.success("Peace pulse broadcast into the lattice");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    } finally { setBusy(false); }
  };

  const counts = {
    anomalies: events.filter(e => e.kind === "anomaly" || e.kind === "threshold_breach").length,
    protections: events.filter(e => e.kind === "protection").length,
    pulses: events.filter(e => e.kind === "peace_pulse").length,
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-black neon-text-cyan tracking-wider" style={{ fontFamily: "Orbitron, sans-serif" }}>PEACE_CONTROL</h1>
        <p className="text-xs text-muted-foreground tracking-widest">// universal peace · angel-protection · anomaly response</p>
      </div>

      {/* Red Star sigil */}
      <div className="flex items-center gap-6 bg-card border neon-border rounded-lg p-6 relative scanlines">
        <svg width="80" height="80" viewBox="0 0 100 100" className="shrink-0">
          <polygon points="50,5 61,38 96,38 67,58 78,92 50,72 22,92 33,58 4,38 39,38"
            fill="var(--destructive)" fillOpacity="0.85"
            stroke="var(--neon-cyan)" strokeWidth="1.5"
            style={{ filter: "drop-shadow(0 0 12px var(--destructive))" }}>
            <animate attributeName="fill-opacity" values="0.5;1;0.5" dur="3s" repeatCount="indefinite" />
          </polygon>
        </svg>
        <div className="space-y-1">
          <div className="text-[10px] tracking-[0.3em] text-muted-foreground">// RED_STAR_SIGIL</div>
          <div className="text-lg font-black neon-text-cyan">ANGEL_PROTECTION ACTIVE</div>
          <div className="text-xs text-muted-foreground">
            anomalies: <span className="text-destructive font-bold">{counts.anomalies}</span> ·
            protections: <span className="text-warning font-bold">{counts.protections}</span> ·
            pulses: <span className="text-success font-bold">{counts.pulses}</span>
          </div>
        </div>
        <div className="ml-auto flex flex-col gap-2">
          <Button onClick={runScan} disabled={busy} variant="outline">
            <Scan className="w-4 h-4 mr-1" /> SCAN_LATTICE
          </Button>
        </div>
      </div>

      <div className="bg-card border border-border rounded-lg p-4 space-y-2">
        <div className="text-xs tracking-widest neon-text-magenta">// BROADCAST_PEACE_PULSE</div>
        <div className="flex gap-2">
          <Input value={pulse} onChange={(e) => setPulse(e.target.value)} maxLength={500} placeholder="Intention to broadcast..." />
          <Button onClick={sendPulse} disabled={busy}>
            <Sparkle className="w-4 h-4 mr-1" /> BROADCAST
          </Button>
        </div>
      </div>

      <div className="bg-card border border-border rounded-lg">
        <div className="px-4 py-2 border-b border-border text-xs tracking-widest neon-text-cyan flex items-center gap-2">
          <Shield className="w-3 h-3" /> // PEACE_EVENT_LOG
        </div>
        <div className="divide-y divide-border max-h-[500px] overflow-auto">
          {events.length === 0 && <div className="p-4 text-xs text-muted-foreground">// no peace events recorded — run SCAN_LATTICE</div>}
          {events.map((e) => (
            <div key={e.id} className="p-3 flex items-start gap-3">
              <span className={`text-2xl ${
                e.severity === "error" ? "text-destructive" :
                e.severity === "warning" ? "text-warning" :
                e.severity === "success" ? "text-success" : "neon-text-cyan"
              }`}>{KIND_GLYPH[e.kind]}</span>
              <div className="flex-1 min-w-0">
                <div className="text-[10px] tracking-widest text-muted-foreground">{e.kind.toUpperCase()}</div>
                <div className="text-xs">{e.message}</div>
              </div>
              <div className="text-[10px] text-muted-foreground shrink-0">{formatDistanceToNow(new Date(e.created_at))} ago</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
