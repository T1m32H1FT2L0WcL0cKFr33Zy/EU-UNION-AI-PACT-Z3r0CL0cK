import { createFileRoute } from "@tanstack/react-router";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { decryptToken } from "@/lib/crypto.server";
import { probeHealth, probeMetrics } from "@/server/node-probe.server";

export const Route = createFileRoute("/api/cron/heartbeat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const expected = process.env.CRON_SECRET;
        const provided = request.headers.get("x-cron-secret");
        if (!expected || provided !== expected) {
          return new Response("Unauthorized", { status: 401 });
        }
        const { data: nodes } = await supabaseAdmin.from("nodes").select("*");
        if (!nodes) return Response.json({ ok: true, count: 0 });
        let online = 0, offline = 0, metricsOk = 0;
        for (const n of nodes) {
          const tok = decryptToken(n.auth_token_encrypted);
          const h = await probeHealth(n.endpoint_url, tok);
          if (h.ok) {
            online++;
            await supabaseAdmin.from("nodes").update({ status: h.status, last_seen_at: new Date().toISOString(), last_error: null }).eq("id", n.id);
            const m = await probeMetrics(n.endpoint_url, tok);
            if (m.ok) {
              metricsOk++;
              await supabaseAdmin.from("node_metrics").insert({
                node_id: n.id, captured_at: m.capturedAt,
                cpu_pct: m.cpu_pct, mem_pct: m.mem_pct, gpu_pct: m.gpu_pct,
                storage_pct: m.storage_pct, throughput_mbps: m.throughput_mbps,
                raw_json: m.raw as never,
              });
            }
          } else {
            offline++;
            await supabaseAdmin.from("nodes").update({ status: "offline", last_error: h.error }).eq("id", n.id);
          }
        }
        return Response.json({ ok: true, count: nodes.length, online, offline, metricsOk });
      },
    },
  },
});
