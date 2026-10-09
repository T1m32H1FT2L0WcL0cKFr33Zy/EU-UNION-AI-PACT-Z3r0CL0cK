import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { decryptToken } from "@/lib/crypto.server";
import { probeHealth } from "./node-probe.server";

const createSchema = z.object({
  source_node_id: z.string().uuid(),
  target_node_id: z.string().uuid(),
}).refine((d) => d.source_node_id !== d.target_node_id, "Source and target must differ");

const idSchema = z.object({ id: z.string().uuid() });

export const createPeering = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => createSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { userId } = context;
    const { data: nodes } = await supabaseAdmin.from("nodes").select("id, owner_id").in("id", [data.source_node_id, data.target_node_id]);
    if (!nodes || nodes.length !== 2 || nodes.some((n) => n.owner_id !== userId)) throw new Error("Forbidden");
    const { data: row, error } = await supabaseAdmin.from("peerings").insert({
      owner_id: userId,
      source_node_id: data.source_node_id,
      target_node_id: data.target_node_id,
    }).select("id").single();
    if (error) throw new Error(error.message);
    await supabaseAdmin.from("activity_log").insert({
      owner_id: userId, event_type: "peering.created", severity: "success", message: "Peering created",
    });
    return { id: row.id };
  });

export const deletePeering = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => idSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { userId } = context;
    const { data: p } = await supabaseAdmin.from("peerings").select("owner_id").eq("id", data.id).single();
    if (!p || p.owner_id !== userId) throw new Error("Forbidden");
    const { error } = await supabaseAdmin.from("peerings").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const testPeering = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => idSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { userId } = context;
    const { data: peering } = await supabaseAdmin.from("peerings").select("*").eq("id", data.id).single();
    if (!peering || peering.owner_id !== userId) throw new Error("Forbidden");
    const { data: nodes } = await supabaseAdmin.from("nodes").select("*").in("id", [peering.source_node_id, peering.target_node_id]);
    if (!nodes || nodes.length !== 2) throw new Error("Nodes missing");
    const src = nodes.find((n) => n.id === peering.source_node_id)!;
    const tgt = nodes.find((n) => n.id === peering.target_node_id)!;
    const r1 = await probeHealth(src.endpoint_url, decryptToken(src.auth_token_encrypted));
    const r2 = await probeHealth(tgt.endpoint_url, decryptToken(tgt.auth_token_encrypted));
    if (!r1.ok || !r2.ok) {
      const err = !r1.ok ? `source: ${r1.error}` : `target: ${(r2 as { error: string }).error}`;
      await supabaseAdmin.from("peerings").update({
        last_error: err, last_tested_at: new Date().toISOString(), last_latency_ms: null,
      }).eq("id", peering.id);
      await supabaseAdmin.from("activity_log").insert({
        owner_id: userId, event_type: "peering.test", severity: "error", message: `Peering test failed: ${err}`,
      });
      return { ok: false, error: err };
    }
    const totalMs = r1.latencyMs + r2.latencyMs;
    await supabaseAdmin.from("peerings").update({
      last_latency_ms: totalMs, last_tested_at: new Date().toISOString(), last_error: null,
    }).eq("id", peering.id);
    await supabaseAdmin.from("activity_log").insert({
      owner_id: userId, event_type: "peering.test", severity: "success", message: `Peering ${src.name}↔${tgt.name}: ${totalMs}ms`,
    });
    return { ok: true, latencyMs: totalMs };
  });
