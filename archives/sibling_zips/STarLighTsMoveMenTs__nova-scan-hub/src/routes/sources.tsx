import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { CheckCircle, XCircle, MagnifyingGlass } from "@phosphor-icons/react";
import { getPortalData } from "@/lib/portal.functions";
import { NewsHoverCard } from "@/components/portal/NewsHoverCard";
import { useI18n } from "@/lib/i18n";

const portalQuery = queryOptions({
  queryKey: ["portal"],
  queryFn: () => getPortalData(),
  refetchInterval: 120_000,
});

export const Route = createFileRoute("/sources")({
  loader: ({ context }) => context.queryClient.ensureQueryData(portalQuery),
  component: Sources,
  head: () => ({
    meta: [
      { title: "Quellen-Katalog – 1111 Ranking- & Benchmark-Portale | SHINE_AI" },
      {
        name: "description",
        content:
          "Vollständiger Katalog der Ranking-, Benchmark- und Leaderboard-Portale im automatischen Read-Modus, mit News-Overlay pro Portal.",
      },
      { property: "og:title", content: "Quellen-Katalog – 1111 Ranking-Portale" },
      {
        property: "og:description",
        content: "Alle aggregierten Ranking- und Benchmark-Portale mit Autorität, Status und News-Overlay.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});

function Sources() {
  const { t } = useI18n();
  const { data } = useSuspenseQuery(portalQuery);
  const [activeOnly, setActiveOnly] = useState(false);
  const [q, setQ] = useState("");

  const themeName = (id: string | null) => data.themes.find((th) => th.id === id)?.name ?? "—";

  const items = useMemo(() => {
    let r = data.sources;
    if (activeOnly) r = r.filter((s) => s.enabled && !!s.last_crawled_at);
    if (q.trim()) {
      const needle = q.toLowerCase();
      r = r.filter(
        (s) =>
          s.name.toLowerCase().includes(needle) ||
          s.url.toLowerCase().includes(needle) ||
          themeName(s.theme_id).toLowerCase().includes(needle),
      );
    }
    return r;
  }, [data.sources, activeOnly, q]);

  const active = data.sources.filter((s) => s.enabled).length;

  return (
    <div className="max-w-[1600px] mx-auto px-6 py-8">
      <div className="mb-6">
        <div className="label-caps text-[#00E5FF]">{t("sources_catalog")}</div>
        <h1 className="font-display font-black text-4xl lg:text-5xl tracking-tighter mt-1">
          {data.sourceCapacity} <span className="text-[#EAB308]">SOURCES</span>
        </h1>
        <p className="text-white/60 text-sm mt-2">{t("catalog_desc")}</p>
      </div>

      <div className="flex flex-wrap items-center gap-3 mb-4">
        <div className="relative flex-1 max-w-md">
          <MagnifyingGlass size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
          <input
            data-testid="sources-search"
            placeholder={t("search_placeholder")}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="w-full pl-9 h-10 bg-black border border-white/10 text-white text-xs rounded-none focus:outline-none focus:ring-1 focus:ring-[#00E5FF]"
          />
        </div>
        <button
          data-testid="toggle-active-only"
          onClick={() => setActiveOnly((p) => !p)}
          className={`h-10 px-4 border text-xs uppercase tracking-widest transition-colors ${
            activeOnly
              ? "border-[#22C55E] text-[#22C55E] bg-[#22C55E]/5"
              : "border-white/10 text-white/60 bg-transparent hover:bg-white/5 hover:text-white"
          }`}
        >
          {activeOnly ? t("show_all") : t("show_active")}
        </button>
        <span className="label-caps ml-auto">
          {items.length} · {active} active · {data.sourceCapacity} slots
        </span>
      </div>

      <div className="bento-card">
        <div className="grid grid-cols-12 gap-4 px-6 py-3 border-b border-white/10 label-caps">
          <div className="col-span-1">#</div>
          <div className="col-span-4">Source</div>
          <div className="col-span-3">Thema</div>
          <div className="col-span-1 text-right">News</div>
          <div className="col-span-2 hidden md:block">URL</div>
          <div className="col-span-1 text-right">Status</div>
        </div>
        <div className="max-h-[70vh] overflow-y-auto">
          {items.map((s, i) => (
            <div
              key={s.id}
              data-testid={`source-row-${i}`}
              className="data-row grid grid-cols-12 gap-4 px-6 py-2 items-center text-xs"
            >
              <div className="col-span-1 text-white/40">{String(s.slot_no ?? i + 1).padStart(4, "0")}</div>
              <div className="col-span-4 text-white truncate">
                <NewsHoverCard
                  sourceId={s.id}
                  sourceName={s.name}
                  sourceUrl={s.url}
                  newsCount={data.newsCounts[s.id] ?? 0}
                >
                  <button type="button" className="text-left cursor-help hover:text-[#00E5FF] truncate">
                    {s.name}
                  </button>
                </NewsHoverCard>
              </div>
              <div className="col-span-3">
                <span className="tag">{themeName(s.theme_id)}</span>
              </div>
              <div className="col-span-1 text-right text-[#EAB308]">{data.newsCounts[s.id] ?? 0}</div>
              <div className="col-span-2 hidden md:block text-white/40 truncate">
                <a href={s.url} target="_blank" rel="noreferrer" className="hover:text-[#00E5FF]">
                  {s.url.replace(/^https?:\/\//, "").slice(0, 30)}
                </a>
              </div>
              <div className="col-span-1 text-right">
                {s.enabled && s.last_crawled_at ? (
                  <CheckCircle size={14} weight="fill" className="text-[#22C55E] inline" />
                ) : (
                  <XCircle size={14} weight="fill" className="text-white/20 inline" />
                )}
              </div>
            </div>
          ))}
          {items.length === 0 && <div className="p-8 text-center text-white/40 text-sm">No matches.</div>}
        </div>
      </div>
    </div>
  );
}
