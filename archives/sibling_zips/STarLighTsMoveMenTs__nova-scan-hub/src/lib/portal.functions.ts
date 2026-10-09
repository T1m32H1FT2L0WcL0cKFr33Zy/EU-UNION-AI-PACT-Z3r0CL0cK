import { createServerFn } from "@tanstack/react-start";
import { publicClient } from "./portal.server";

export const getPortalData = createServerFn({ method: "GET" }).handler(async () => {
  const sb = publicClient();

  const [tools, groups, categories, sources, themes, crawl, newsIds] = await Promise.all([
    sb
      .from("tools")
      .select(
        "id,slug,name,tagline,description,homepage,repo_url,docker_image,helm_chart,license,logo_url,composite_score,global_rank,is_open_source,category_id,group_id",
      )
      .order("composite_score", { ascending: false })
      .limit(55),
    sb.from("groups").select("id,slug,name,description,icon,sort_order").order("sort_order"),
    sb
      .from("categories")
      .select("id,slug,name,description,icon,sort_order,group_id")
      .order("sort_order"),
    sb
      .from("sources")
      .select(
        "id,slug,name,url,description,authority_score,slot_no,last_crawled_at,enabled,theme_id,portal_type,news_url",
      )
      .order("authority_score", { ascending: false }),
    sb
      .from("source_themes")
      .select("id,slug,name,description,icon,sort_order")
      .order("sort_order"),
    sb
      .from("crawl_runs")
      .select("id,started_at,finished_at,status,tools_discovered,sources_ok,sources_total")
      .order("started_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    sb.from("news_items").select("source_id").limit(10000),
  ]);

  const newsCounts: Record<string, number> = {};
  for (const n of newsIds.data ?? []) {
    newsCounts[n.source_id] = (newsCounts[n.source_id] ?? 0) + 1;
  }

  return {
    tools: tools.data ?? [],
    groups: groups.data ?? [],
    categories: categories.data ?? [],
    sources: sources.data ?? [],
    themes: themes.data ?? [],
    newsCounts,
    lastCrawl: crawl.data,
    sourceCapacity: 1111,
  };
});

export const getToolRecipes = createServerFn({ method: "GET" })
  .inputValidator((data: { toolId: string }) => data)
  .handler(async ({ data }) => {
    const sb = publicClient();
    const res = await sb
      .from("install_recipes")
      .select("id,tool_id,install_type,title,command,script,file_extension,notes,validated,sort_order")
      .eq("tool_id", data.toolId)
      .order("sort_order");
    return res.data ?? [];
  });

export const getCrawlTimeline = createServerFn({ method: "GET" }).handler(async () => {
  const sb = publicClient();
  const res = await sb
    .from("crawl_runs")
    .select("id,started_at,finished_at,status,tools_discovered,sources_ok,sources_total")
    .order("started_at", { ascending: false })
    .limit(50);
  return res.data ?? [];
});
