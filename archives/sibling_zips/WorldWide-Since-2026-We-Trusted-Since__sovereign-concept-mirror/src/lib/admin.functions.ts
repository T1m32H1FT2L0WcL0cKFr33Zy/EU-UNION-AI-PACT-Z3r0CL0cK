import { createServerFn } from "@tanstack/react-start";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

export const getAllSovereigntyRequests = createServerFn({ method: "GET" })
  .validator((input: unknown) => {
    if (input && typeof input === "object" && "password" in input) {
      return input as { password: string };
    }
    return { password: "" };
  })
  .handler(async ({ data }) => {
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!adminPassword) throw new Error("Admin-Passwort nicht konfiguriert.");
    if (data.password !== adminPassword) throw new Error("Falsches Admin-Passwort.");

    const { data: requests, error } = await supabaseAdmin
      .from("sovereignty_requests")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw new Error("Laden fehleschlagen: " + error.message);

    return { requests };
  });

export const getRequestStats = createServerFn({ method: "GET" })
  .validator((input: unknown) => {
    if (input && typeof input === "object" && "password" in input) {
      return input as { password: string };
    }
    return { password: "" };
  })
  .handler(async ({ data }) => {
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!adminPassword) throw new Error("Admin-Passwort nicht konfiguriert.");
    if (data.password !== adminPassword) throw new Error("Falsches Admin-Passwort.");

    const { data: requests, error } = await supabaseAdmin
      .from("sovereignty_requests")
      .select("*");

    if (error) throw new Error("Laden fehleschlagen: " + error.message);

    const stats = {
      total: requests.length,
      statusDistribution: {
        sovereigntyMirrored: requests.filter((r) => r.divergence_status === "sovereignty-mirrored").length,
        conceptualDivergence: requests.filter((r) => r.divergence_status === "conceptual-divergence").length,
      },
      aiActDistribution: {} as Record<string, number>,
      avgScore: 0,
      scoreDistribution: {
        high: 0,
        medium: 0,
        low: 0,
      },
    };

    requests.forEach((r) => {
      const aiClass = (r.eu_compliance as { aiActClass?: string })?.aiActClass || "unknown";
      stats.aiActDistribution[aiClass] = (stats.aiActDistribution[aiClass] || 0) + 1;

      if (r.score >= 70) stats.scoreDistribution.high++;
      else if (r.score >= 50) stats.scoreDistribution.medium++;
      else stats.scoreDistribution.low++;
    });

    if (requests.length > 0) {
      stats.avgScore = Math.round(requests.reduce((sum, r) => sum + r.score, 0) / requests.length);
    }

    return stats;
  });

export const getRequestDetail = createServerFn({ method: "GET" })
  .validator((input: unknown) => {
    if (input && typeof input === "object" && "password" in input && "id" in input) {
      return input as { password: string; id: string };
    }
    return { password: "", id: "" };
  })
  .handler(async ({ data }) => {
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!adminPassword) throw new Error("Admin-Passwort nicht konfiguriert.");
    if (data.password !== adminPassword) throw new Error("Falsches Admin-Passwort.");

    const { data: request, error } = await supabaseAdmin
      .from("sovereignty_requests")
      .select("*")
      .eq("id", data.id)
      .single();

    if (error) throw new Error("Laden fehleschlagen: " + error.message);
    return request;
  });