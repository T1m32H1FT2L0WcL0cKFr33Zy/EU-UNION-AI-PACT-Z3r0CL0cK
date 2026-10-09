import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

const triggerSchema = z.object({
  message: z.string().trim().min(1).max(500),
  kind: z.enum(["protection", "peace_pulse"]).default("peace_pulse"),
});

/**
 * Scans for anomalies across the operator's nodes & metrics and writes peace_events.
 * Real signals only: offline status, threshold breaches on most-recent metrics.
 */
export const scanForAnomalies = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { userId } = context;
    let detected = 0;

    const { data: nodes } = await supabaseAdmin
      .from("nodes")
      .select("id, name, status")
      .eq("owner_id", userId);

    for (const n of nodes ?? []) {
      if (n.status === "offline") {
        await supabaseAdmin.from("peace_events").insert({
          owner_id: userId, node_id: n.id, kind: "anomaly", severity: "error",
          message: `Node "${n.name}" is offline — Angel-Protection engaged`,
          payload: { status: n.status },
        });
        detected++;
      }

      const { data: metric } = await supabaseAdmin
        .from("node_metrics")
        .select("cpu_pct, mem_pct, gpu_pct, storage_pct, captured_at")
        .eq("node_id", n.id)
        .order("captured_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (!metric) continue;

      const breaches: string[] = [];
      if ((metric.cpu_pct ?? 0) > 90) breaches.push(`CPU ${metric.cpu_pct}%`);
      if ((metric.mem_pct ?? 0) > 90) breaches.push(`MEM ${metric.mem_pct}%`);
      if ((metric.gpu_pct ?? 0) > 95) breaches.push(`GPU ${metric.gpu_pct}%`);
      if ((metric.storage_pct ?? 0) > 90) breaches.push(`STORAGE ${metric.storage_pct}%`);
      if (breaches.length) {
        await supabaseAdmin.from("peace_events").insert({
          owner_id: userId, node_id: n.id, kind: "threshold_breach", severity: "warning",
          message: `Threshold breach on "${n.name}": ${breaches.join(", ")}`,
          payload: metric as never,
        });
        detected++;
      }
    }

    return { ok: true, detected };
  });

export const triggerPeacePulse = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => triggerSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { userId } = context;
    const { error } = await supabaseAdmin.from("peace_events").insert({
      owner_id: userId, kind: data.kind, severity: "success", message: data.message,
    });
    if (error) throw new Error(error.message);
    await supabaseAdmin.from("activity_log").insert({
      owner_id: userId, event_type: `peace.${data.kind}`, severity: "success",
      message: data.message,
    });
    return { ok: true };
  });
