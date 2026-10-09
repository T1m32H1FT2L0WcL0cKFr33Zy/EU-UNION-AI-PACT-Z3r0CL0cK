import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

const archetype = z.enum([
  "sumerian", "polynesian", "yoruba", "inca", "shinto", "nordic", "egyptian", "other",
]);

const createSchema = z.object({
  title: z.string().trim().min(1).max(120),
  content: z.string().trim().min(1).max(4000),
  archetype,
  intensity: z.number().int().min(1).max(7).default(1),
});

const idSchema = z.object({ id: z.string().uuid() });
const statusSchema = idSchema.extend({
  status: z.enum(["manifesting", "active", "fulfilled", "archived"]),
});

export const createWish = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => createSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { userId } = context;
    const { data: row, error } = await supabaseAdmin
      .from("wish_archive")
      .insert({
        owner_id: userId,
        title: data.title,
        content: data.content,
        archetype: data.archetype,
        intensity: data.intensity,
      })
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    await supabaseAdmin.from("activity_log").insert({
      owner_id: userId, event_type: "wish.manifested", severity: "info",
      message: `Wish "${data.title}" manifested under ${data.archetype} archetype`,
    });
    return { id: row.id };
  });

export const updateWishStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => statusSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { userId } = context;
    const { data: existing } = await supabaseAdmin
      .from("wish_archive").select("owner_id, title").eq("id", data.id).single();
    if (!existing || existing.owner_id !== userId) throw new Error("Forbidden");
    const fulfilled_at = data.status === "fulfilled" ? new Date().toISOString() : null;
    const { error } = await supabaseAdmin.from("wish_archive")
      .update({ status: data.status, fulfilled_at })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    await supabaseAdmin.from("activity_log").insert({
      owner_id: userId, event_type: `wish.${data.status}`,
      severity: data.status === "fulfilled" ? "success" : "info",
      message: `Wish "${existing.title}" → ${data.status}`,
    });
    return { ok: true };
  });

export const deleteWish = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => idSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { userId } = context;
    const { data: existing } = await supabaseAdmin
      .from("wish_archive").select("owner_id").eq("id", data.id).single();
    if (!existing || existing.owner_id !== userId) throw new Error("Forbidden");
    const { error } = await supabaseAdmin.from("wish_archive").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
