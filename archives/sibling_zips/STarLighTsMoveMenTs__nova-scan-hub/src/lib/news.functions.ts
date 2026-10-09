import { createServerFn } from "@tanstack/react-start";
import { publicClient } from "./portal.server";

export const getSourceNews = createServerFn({ method: "GET" })
  .inputValidator((data: { sourceId: string }) => data)
  .handler(async ({ data }) => {
    const sb = publicClient();
    const res = await sb
      .from("news_items")
      .select("id,title,url,summary,published_at,created_at")
      .eq("source_id", data.sourceId)
      .order("published_at", { ascending: false, nullsFirst: false })
      .limit(8);
    return res.data ?? [];
  });

export const getLatestNews = createServerFn({ method: "GET" }).handler(async () => {
  const sb = publicClient();
  const res = await sb
    .from("news_items")
    .select("id,title,url,summary,published_at,source_id")
    .order("published_at", { ascending: false, nullsFirst: false })
    .limit(60);
  return res.data ?? [];
});
