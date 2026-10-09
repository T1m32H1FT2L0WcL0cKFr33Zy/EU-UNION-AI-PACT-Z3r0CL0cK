import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { decryptToken } from "@/lib/crypto.server";
import { probeHealth, probeMetrics } from "./node-probe.server";

export const pingAllNodes = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { userId } = context;
    const { data: nodes } = await supabaseAdmin.from("nodes").select("*").eq("owner_id", userId);
    if (!nodes) return { count: 0 };
    let online = 0, offline = 0;
    for (const n of nodes) {
      const r = await probeHealth(n.endpoint_url, decryptToken(n.auth_token_encrypted));
      if (r.ok) {
        online++;
        await supabaseAdmin.from("nodes").update({ status: r.status, last_seen_at: new Date().toISOString(), last_error: null }).eq("id", n.id);
      } else {
        offline++;
        await supabaseAdmin.from("nodes").update({ status: "offline", last_error: r.error }).eq("id", n.id);
      }
    }
    await supabaseAdmin.from("activity_log").insert({
      owner_id: userId, event_type: "ops.ping_all", severity: "info",
      message: `Pinged ${nodes.length} nodes — ${online} online, ${offline} offline`,
    });
    return { count: nodes.length, online, offline };
  });

export const refreshAllMetrics = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { userId } = context;
    const { data: nodes } = await supabaseAdmin.from("nodes").select("*").eq("owner_id", userId);
    if (!nodes) return { count: 0 };
    let ok = 0, fail = 0;
    for (const n of nodes) {
      const r = await probeMetrics(n.endpoint_url, decryptToken(n.auth_token_encrypted));
      if (r.ok) {
        ok++;
        await supabaseAdmin.from("node_metrics").insert({
          node_id: n.id, captured_at: r.capturedAt,
          cpu_pct: r.cpu_pct, mem_pct: r.mem_pct, gpu_pct: r.gpu_pct,
          storage_pct: r.storage_pct, throughput_mbps: r.throughput_mbps,
          raw_json: r.raw as never,
        });
      } else {
        fail++;
        await supabaseAdmin.from("nodes").update({ last_error: r.error }).eq("id", n.id);
      }
    }
    await supabaseAdmin.from("activity_log").insert({
      owner_id: userId, event_type: "ops.refresh_metrics", severity: "info",
      message: `Refreshed metrics — ${ok} ok, ${fail} failed`,
    });
    return { count: nodes.length, ok, fail };
  });
