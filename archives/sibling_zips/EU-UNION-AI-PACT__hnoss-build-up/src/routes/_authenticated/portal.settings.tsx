import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/portal/settings")({
  head: () => ({ meta: [{ title: "HCOS // SETTINGS" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const { user } = useAuth();
  const [callsign, setCallsign] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("callsign").eq("id", user.id).single()
      .then(({ data }) => setCallsign(data?.callsign ?? ""));
  }, [user?.id]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setBusy(true);
    const { error } = await supabase.from("profiles").update({ callsign: callsign.trim().slice(0, 80) }).eq("id", user.id);
    setBusy(false);
    if (error) toast.error(error.message); else toast.success("Profile saved");
  };

  const cronUrl = typeof window !== "undefined" ? `${window.location.origin}/api/cron/heartbeat` : "/api/cron/heartbeat";

  return (
    <div className="p-6 space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-black neon-text-cyan tracking-wider" style={{ fontFamily: "Orbitron, sans-serif" }}>SETTINGS</h1>
      </div>

      <form onSubmit={save} className="bg-card border border-border rounded-lg p-4 space-y-3">
        <div className="text-xs tracking-widest neon-text-cyan">OPERATOR_PROFILE</div>
        <div><Label>Email</Label><Input value={user?.email ?? ""} readOnly className="font-mono" /></div>
        <div><Label>Callsign</Label><Input maxLength={80} value={callsign} onChange={(e) => setCallsign(e.target.value)} /></div>
        <Button type="submit" disabled={busy}>{busy ? "..." : "SAVE"}</Button>
      </form>

      <div className="bg-card border border-border rounded-lg p-4 space-y-3">
        <div className="text-xs tracking-widest neon-text-magenta">CRON_HEARTBEAT_ENDPOINT</div>
        <p className="text-xs text-muted-foreground">// POST to this URL with header <span className="font-mono neon-text-cyan">X-Cron-Secret: &lt;your CRON_SECRET&gt;</span> to ping all nodes and capture metrics across all operators.</p>
        <Input readOnly value={cronUrl} className="font-mono text-xs" onClick={(e) => (e.currentTarget as HTMLInputElement).select()} />
        <p className="text-[10px] text-muted-foreground">// rotate the CRON_SECRET via the Lovable Cloud secrets panel.</p>
      </div>

      <div className="bg-card border border-border rounded-lg p-4 space-y-3">
        <div className="text-xs tracking-widest neon-text-cyan">HCOS_NODE_SPEC</div>
        <p className="text-xs text-muted-foreground">// stand up any HTTP server implementing these two endpoints and the portal will talk to it for real.</p>
        <pre className="bg-background border border-border rounded p-3 text-[11px] font-mono overflow-auto">{`GET  {endpoint_url}/health
  -> 200 { "status": "ok", "version": "1.0.0" }

GET  {endpoint_url}/metrics
  -> 200 {
       "cpu_pct":         <number 0-100>,
       "mem_pct":         <number 0-100>,
       "gpu_pct":         <number 0-100 | null>,
       "storage_pct":     <number 0-100>,
       "throughput_mbps": <number>
     }

Auth (optional):
  Authorization: Bearer <token registered in this portal>

Timeouts:
  /health and /metrics must respond within 8000 ms.

Status semantics:
  online   = HTTP 200 within 2500 ms
  degraded = HTTP 200 between 2500-8000 ms
  offline  = non-2xx, timeout, or network error
`}</pre>
        <details className="text-xs">
          <summary className="cursor-pointer neon-text-cyan tracking-widest">MINIMAL_BUN_NODE_EXAMPLE</summary>
          <pre className="bg-background border border-border rounded p-3 text-[11px] font-mono overflow-auto mt-2">{`// hcos-node.ts — \`bun run hcos-node.ts\`
import os from "node:os";
const TOKEN = process.env.HCOS_TOKEN;

Bun.serve({
  port: 3000,
  async fetch(req) {
    if (TOKEN && req.headers.get("authorization") !== \`Bearer \${TOKEN}\`)
      return new Response("forbidden", { status: 403 });
    const url = new URL(req.url);
    if (url.pathname === "/health")
      return Response.json({ status: "ok", version: "1.0.0" });
    if (url.pathname === "/metrics") {
      const load = os.loadavg()[0];
      const cpu_pct = Math.min(100, (load / os.cpus().length) * 100);
      const mem_pct = (1 - os.freemem() / os.totalmem()) * 100;
      return Response.json({
        cpu_pct, mem_pct, gpu_pct: null,
        storage_pct: 0, throughput_mbps: 0,
      });
    }
    return new Response("not found", { status: 404 });
  },
});`}</pre>
        </details>
      </div>
    </div>
  );
}
