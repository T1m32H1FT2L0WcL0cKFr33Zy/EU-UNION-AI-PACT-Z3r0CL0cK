import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { encryptToken, decryptToken } from "@/lib/crypto.server";
import { probeHealth, probeMetrics } from "./node-probe.server";

const urlSchema = z.string().url().max(2048).refine((u) => /^https?:\/\//i.test(u), "Must be http(s)");

const createSchema = z.object({
  name: z.string().trim().min(1).max(80),
  endpoint_url: urlSchema,
  auth_token: z.string().max(2048).optional().default(""),
  region: z.string().trim().max(80).optional().default(""),
  node_type: z.string().trim().max(80).optional().default(""),
  latitude: z.number().min(-90).max(90).nullable().optional(),
  longitude: z.number().min(-180).max(180).nullable().optional(),
  cpu_cores: z.number().int().min(0).max(8192).nullable().optional(),
  gpu_count: z.number().int().min(0).max(1024).nullable().optional(),
  mem_gb: z.number().min(0).max(1048576).nullable().optional(),
  storage_gb: z.number().min(0).max(10485760).nullable().optional(),
});

const updateSchema = createSchema.extend({ id: z.string().uuid() });
const idSchema = z.object({ id: z.string().uuid() });

async function logEvent(ownerId: string, nodeId: string | null, eventType: string, severity: "info" | "warning" | "error" | "success", message: string) {
  await supabaseAdmin.from("activity_log").insert({ owner_id: ownerId, node_id: nodeId, event_type: eventType, severity, message });
}

export const createNode = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => createSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { userId } = context;
    const enc = data.auth_token ? encryptToken(data.auth_token) : null;
    const { data: row, error } = await supabaseAdmin
      .from("nodes")
      .insert({
        owner_id: userId,
        name: data.name,
        endpoint_url: data.endpoint_url,
        auth_token_encrypted: enc,
        region: data.region || null,
        node_type: data.node_type || null,
        latitude: data.latitude ?? null,
        longitude: data.longitude ?? null,
        cpu_cores: data.cpu_cores ?? null,
        gpu_count: data.gpu_count ?? null,
        mem_gb: data.mem_gb ?? null,
        storage_gb: data.storage_gb ?? null,
      })
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    await logEvent(userId, row.id, "node.created", "success", `Node "${data.name}" registered`);
    return { id: row.id };
  });

export const updateNode = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => updateSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { userId } = context;
    const { data: existing, error: e1 } = await supabaseAdmin.from("nodes").select("owner_id, name").eq("id", data.id).single();
    if (e1 || !existing) throw new Error("Node not found");
    if (existing.owner_id !== userId) throw new Error("Forbidden");
    const patch = {
      name: data.name,
      endpoint_url: data.endpoint_url,
      region: data.region || null,
      node_type: data.node_type || null,
      latitude: data.latitude ?? null,
      longitude: data.longitude ?? null,
      cpu_cores: data.cpu_cores ?? null,
      gpu_count: data.gpu_count ?? null,
      mem_gb: data.mem_gb ?? null,
      storage_gb: data.storage_gb ?? null,
      ...(data.auth_token && data.auth_token.length > 0
        ? { auth_token_encrypted: encryptToken(data.auth_token) }
        : {}),
    };
    const { error } = await supabaseAdmin.from("nodes").update(patch).eq("id", data.id);
    if (error) throw new Error(error.message);
    await logEvent(userId, data.id, "node.updated", "info", `Node "${data.name}" updated`);
    return { ok: true };
  });

export const deleteNode = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => idSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { userId } = context;
    const { data: existing } = await supabaseAdmin.from("nodes").select("owner_id, name").eq("id", data.id).single();
    if (!existing || existing.owner_id !== userId) throw new Error("Forbidden");
    const { error } = await supabaseAdmin.from("nodes").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    await logEvent(userId, null, "node.deleted", "warning", `Node "${existing.name}" deleted`);
    return { ok: true };
  });

export const pingNode = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => idSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { userId } = context;
    const { data: node } = await supabaseAdmin.from("nodes").select("*").eq("id", data.id).single();
    if (!node || node.owner_id !== userId) throw new Error("Forbidden");
    const token = decryptToken(node.auth_token_encrypted);
    const result = await probeHealth(node.endpoint_url, token);
    if (result.ok) {
      await supabaseAdmin.from("nodes").update({
        status: result.status,
        last_seen_at: new Date().toISOString(),
        last_error: null,
      }).eq("id", node.id);
      await logEvent(userId, node.id, "node.ping", "success", `${node.name}: ${result.status} (${result.latencyMs}ms)`);
      return { ok: true as const, status: result.status, latencyMs: result.latencyMs };
    } else {
      await supabaseAdmin.from("nodes").update({
        status: "offline",
        last_error: result.error,
      }).eq("id", node.id);
      await logEvent(userId, node.id, "node.ping", "error", `${node.name}: ${result.error}`);
      return { ok: false as const, error: result.error, latencyMs: result.latencyMs };
    }
  });

export const fetchNodeMetrics = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => idSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { userId } = context;
    const { data: node } = await supabaseAdmin.from("nodes").select("*").eq("id", data.id).single();
    if (!node || node.owner_id !== userId) throw new Error("Forbidden");
    const token = decryptToken(node.auth_token_encrypted);
    const result = await probeMetrics(node.endpoint_url, token);
    if (!result.ok) {
      await supabaseAdmin.from("nodes").update({ last_error: result.error }).eq("id", node.id);
      await logEvent(userId, node.id, "metrics.fetch", "error", `${node.name}: ${result.error}`);
      return { ok: false, error: result.error };
    }
    await supabaseAdmin.from("node_metrics").insert({
      node_id: node.id,
      captured_at: result.capturedAt,
      cpu_pct: result.cpu_pct,
      mem_pct: result.mem_pct,
      gpu_pct: result.gpu_pct,
      storage_pct: result.storage_pct,
      throughput_mbps: result.throughput_mbps,
      raw_json: result.raw as never,
    });
    await logEvent(userId, node.id, "metrics.fetch", "success", `${node.name}: metrics captured`);
    return { ok: true };
  });
