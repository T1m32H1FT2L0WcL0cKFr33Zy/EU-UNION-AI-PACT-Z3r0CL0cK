import { createFileRoute } from "@tanstack/react-router";

// News-Aggregation über die Ranking-Portale.
// Verarbeitet pro Aufruf einen Batch (default 40) der am längsten nicht gecrawlten Quellen.
export const Route = createFileRoute("/api/public/hooks/refresh-news")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { fetchSourceNews } = await import("@/lib/news.server");

        const url = new URL(request.url);
        const batch = Math.min(80, Math.max(1, Number(url.searchParams.get("limit") ?? 40)));

        const { data: sources, error } = await supabaseAdmin
          .from("sources")
          .select("id,name,url,news_url,last_crawled_at")
          .eq("enabled", true)
          .order("last_crawled_at", { ascending: true, nullsFirst: true })
          .limit(batch);

        if (error) {
          return Response.json({ ok: false, error: error.message }, { status: 500 });
        }

        let inserted = 0;
        let ok = 0;
        let failed = 0;

        await Promise.all(
          (sources ?? []).map(async (s) => {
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
                inserted += up?.length ?? 0;
                ok += 1;
              } else {
                failed += 1;
              }
            } catch {
              failed += 1;
            } finally {
              await supabaseAdmin
                .from("sources")
                .update({ last_crawled_at: new Date().toISOString() })
                .eq("id", s.id);
            }
          }),
        );

        return Response.json({
          ok: true,
          sources_processed: sources?.length ?? 0,
          sources_with_news: ok,
          sources_without_feed: failed,
          news_inserted: inserted,
        });
      },
    },
  },
});
