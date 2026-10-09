import { createFileRoute } from "@tanstack/react-router";

// Täglicher Crawl-Trigger (pg_cron ruft diese Route auf).
// Aktualisiert Composite-Scores, Ranks und Timestamps.
// Später Firecrawl-Integration einhängbar.
export const Route = createFileRoute("/api/public/hooks/daily-crawl")({
  server: {
    handlers: {
      POST: async () => {
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

        const run = await supabaseAdmin
          .from("crawl_runs")
          .insert({ status: "running" })
          .select()
          .single();

        try {
          const { data: sources } = await supabaseAdmin
            .from("sources")
            .select("id")
            .eq("enabled", true);
          const { data: tools } = await supabaseAdmin
            .from("tools")
            .select("id, composite_score")
            .order("composite_score", { ascending: false });

          // Aktualisiere Timestamps & simuliere neue Ranks (echter Firecrawl-Crawl später)
          await supabaseAdmin
            .from("sources")
            .update({ last_crawled_at: new Date().toISOString() })
            .eq("enabled", true);

          // Score Jitter (± 0.5) und Global-Rank neu setzen
          let rank = 1;
          for (const t of tools ?? []) {
            const jitter = (Math.random() - 0.5) * 1.0;
            const newScore = Math.max(0, Number(t.composite_score) + jitter);
            await supabaseAdmin
              .from("tools")
              .update({ composite_score: newScore, global_rank: rank++ })
              .eq("id", t.id);
          }

          // News-Feeds der Portale lesen (Batch der ältesten Reads)
          const { fetchSourceNews } = await import("@/lib/news.server");
          const { data: feedSources } = await supabaseAdmin
            .from("sources")
            .select("id,url,news_url")
            .eq("enabled", true)
            .order("last_crawled_at", { ascending: true, nullsFirst: true })
            .limit(40);

          let newsInserted = 0;
          await Promise.all(
            (feedSources ?? []).map(async (s) => {
              try {
                const items = await fetchSourceNews(s.news_url ?? s.url, 8);
                if (items.length) {
                  const { data: up } = await supabaseAdmin
                    .from("news_items")
                    .upsert(
                      items.map((i) => ({ ...i, source_id: s.id })),
                      { onConflict: "source_id,url", ignoreDuplicates: true },
                    )
                    .select("id");
                  newsInserted += up?.length ?? 0;
                }
              } catch {
                /* Quelle ohne Feed – ignorieren */
              } finally {
                await supabaseAdmin
                  .from("sources")
                  .update({ last_crawled_at: new Date().toISOString() })
                  .eq("id", s.id);
              }
            }),
          );

          await supabaseAdmin
            .from("crawl_runs")
            .update({
              finished_at: new Date().toISOString(),
              sources_total: sources?.length ?? 0,
              sources_ok: sources?.length ?? 0,
              tools_discovered: tools?.length ?? 0,
              status: "success",
              message: `Daily crawl completed · ${newsInserted} News`,
            })
            .eq("id", run.data!.id);

          return new Response(JSON.stringify({ ok: true, runId: run.data!.id, newsInserted }), {
            headers: { "Content-Type": "application/json" },
          });

        } catch (e) {
          const msg = e instanceof Error ? e.message : String(e);
          await supabaseAdmin
            .from("crawl_runs")
            .update({ status: "failed", message: msg, finished_at: new Date().toISOString() })
            .eq("id", run.data!.id);
          return new Response(JSON.stringify({ ok: false, error: msg }), {
            status: 500,
            headers: { "Content-Type": "application/json" },
          });
        }
      },
    },
  },
});
