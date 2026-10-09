import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import {
  MagnifyingGlass,
  CaretRight,
  Sparkle,
  ArrowClockwise,
  GitBranch,
  ArrowSquareOut,
  Newspaper,
} from "@phosphor-icons/react";
import { getPortalData } from "@/lib/portal.functions";
import { getLatestNews } from "@/lib/news.functions";
import { InstallModal } from "@/components/portal/InstallModal";
import { PortalsPanel } from "@/components/portal/PortalsPanel";
import { SourcesMarquee } from "@/components/portal/SourcesMarquee";
import { StatusWidget } from "@/components/portal/StatusWidget";
import { useI18n } from "@/lib/i18n";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useEffect } from "react";

const portalQuery = queryOptions({
  queryKey: ["portal"],
  queryFn: () => getPortalData(),
  refetchInterval: 60_000,
});

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(portalQuery),
  component: Dashboard,
  head: () => ({
    meta: [
      { title: "SHINE_AI Ranking Portal – Top 50 AI Tools daily 08:44 CET" },
      {
        name: "description",
        content:
          "Täglich aggregiertes Top-50-Ranking der AI-Tools aus 1111 Ranking- und Benchmark-Portalen, inkl. validierter Install-Skripte für Docker, Kubernetes und Git.",
      },
      { property: "og:title", content: "SHINE_AI Ranking Portal – Top 50 AI Tools daily 08:44 CET" },
      {
        property: "og:description",
        content: "Täglich aggregiertes Top-50-Ranking der AI-Tools aus 1111 Ranking- und Benchmark-Portalen, inkl. validierter Install-Skripte für Docker, Kubernetes und Git.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  errorComponent: ({ error }) => (
    <div className="flex min-h-screen items-center justify-center p-6">
      <pre className="text-[#DC2626] text-sm">{error.message}</pre>
    </div>
  ),
});

function Dashboard() {
  const { t, lang } = useI18n();
  const qc = useQueryClient();
  const refresh = useServerFn(getPortalData);
  const { data } = useSuspenseQuery(portalQuery);
  const news = useQuery({ queryKey: ["latest-news"], queryFn: () => getLatestNews(), staleTime: 60_000 });

  const [selected, setSelected] = useState<{ id: string; name: string } | null>(null);
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<string | null>(null);
  const [cat, setCat] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: u }) => setIsAdmin(!!u.user));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setIsAdmin(!!s));
    return () => sub.subscription.unsubscribe();
  }, []);

  const filtered = useMemo(() => {
    let r = data.tools;
    if (group) r = r.filter((x) => x.group_id === group);
    if (cat) r = r.filter((x) => x.category_id === cat);
    if (query.trim()) {
      const q = query.toLowerCase();
      r = r.filter(
        (x) =>
          x.name.toLowerCase().includes(q) ||
          (x.tagline ?? "").toLowerCase().includes(q) ||
          (x.description ?? "").toLowerCase().includes(q),
      );
    }
    return r.slice(0, 50);
  }, [data.tools, group, cat, query]);

  const catsForGroup = group ? data.categories.filter((c) => c.group_id === group) : data.categories;
  const activeSources = data.sources.filter((s) => s.enabled).length;
  const lastRun = data.lastCrawl?.finished_at
    ? new Date(data.lastCrawl.finished_at).toLocaleString("de-DE", { timeZone: "Europe/Berlin" })
    : null;

  const marqueeItems = useMemo(
    () =>
      data.sources.slice(0, 80).map((s) => ({
        name: s.name,
        category: data.themes.find((th) => th.id === s.theme_id)?.name ?? s.portal_type,
        active: !!s.last_crawled_at,
      })),
    [data.sources, data.themes],
  );

  async function manualCrawl() {
    toast.loading("Crawl läuft…", { id: "crawl" });
    const res = await fetch("/api/public/hooks/daily-crawl", { method: "POST" });
    if (res.ok) {
      toast.success("Feed aktualisiert", { id: "crawl" });
      await refresh();
      qc.invalidateQueries({ queryKey: ["portal"] });
    } else {
      toast.error("Crawl fehlgeschlagen", { id: "crawl" });
    }
  }

  return (
    <div className="min-h-screen">
      <SourcesMarquee items={marqueeItems} catalogTotal={data.sourceCapacity} />

      <div className="max-w-[1600px] mx-auto px-6 py-8">
        {/* HERO — Bento Grid Protocol */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
          <div className="lg:col-span-2 bento-card p-8">
            <div className="label-caps text-[#00E5FF] mb-3">{t("top_of_top")}</div>
            <h1 className="font-display font-black text-4xl sm:text-5xl lg:text-6xl tracking-tighter leading-none">
              {t("tools_top50")}
            </h1>
            <p className="mt-3 text-white/60 text-sm">{t("thousand_eleven")}</p>
            <p className="mt-1 text-white/40 text-xs">{t("portal_subtitle")}</p>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              <FilterChip
                testid="filter-group-all"
                active={!group}
                accent="cyan"
                onClick={() => {
                  setGroup(null);
                  setCat(null);
                }}
                label={`${t("all_groups")} · ${data.tools.length}`}
              />
              {data.groups.map((g) => (
                <FilterChip
                  key={g.id}
                  testid={`filter-group-${g.slug}`}
                  active={group === g.id}
                  accent="yellow"
                  onClick={() => {
                    setGroup(g.id);
                    setCat(null);
                  }}
                  label={`${g.name} · ${data.tools.filter((x) => x.group_id === g.id).length}`}
                />
              ))}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <FilterChip
                testid="filter-cat-all"
                active={!cat}
                accent="cyan"
                onClick={() => setCat(null)}
                label={`${t("all_categories")} · ${catsForGroup.length}`}
              />
              {catsForGroup.map((c) => (
                <FilterChip
                  key={c.id}
                  testid={`filter-cat-${c.slug}`}
                  active={cat === c.id}
                  accent="yellow"
                  onClick={() => setCat(c.id)}
                  label={`${c.name} · ${data.tools.filter((x) => x.category_id === c.id).length}`}
                />
              ))}
            </div>

            {isAdmin && (
              <button
                onClick={manualCrawl}
                data-testid="manual-crawl-btn"
                className="mt-6 inline-flex items-center gap-2 px-4 py-2 border border-[#00E5FF]/40 text-[#00E5FF] hover:bg-[#00E5FF] hover:text-black text-xs uppercase tracking-widest transition-colors"
              >
                <ArrowClockwise size={14} /> {t("crawl_now")}
              </button>
            )}
          </div>

          <StatusWidget
            toolsCount={data.tools.length}
            sourcesActive={activeSources}
            catalogTotal={data.sourceCapacity}
            lastRun={lastRun}
          />
        </div>

        {/* SEARCH */}
        <div className="mb-4 flex items-center gap-3">
          <div className="relative flex-1 max-w-md">
            <MagnifyingGlass size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
            <input
              data-testid="search-input"
              placeholder={t("search_placeholder")}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-9 h-10 bg-black border border-white/10 text-white text-xs rounded-none focus:outline-none focus:ring-1 focus:ring-[#00E5FF]"
            />
          </div>
          <span className="label-caps">
            {filtered.length} / {data.tools.length}
          </span>
        </div>

        {/* TOOLS TABLE */}
        <div className="bento-card overflow-hidden">
          <div className="grid grid-cols-12 gap-4 px-6 py-3 border-b border-white/10 label-caps">
            <div className="col-span-1">#{t("rank")}</div>
            <div className="col-span-4">Tool</div>
            <div className="col-span-2">{t("category")}</div>
            <div className="col-span-3 hidden md:block">Meta</div>
            <div className="col-span-1 text-right">{t("score")}</div>
            <div className="col-span-1" />
          </div>

          {filtered.length === 0 ? (
            <div className="p-10 text-center text-white/50 text-sm" data-testid="loading-feed">
              <ArrowClockwise className="inline animate-spin mr-2" size={16} />
              {t("no_tools")}
            </div>
          ) : (
            filtered.map((tool, i) => {
              const category = data.categories.find((c) => c.id === tool.category_id);
              return (
                <div
                  key={tool.id}
                  data-testid={`tool-row-${i + 1}`}
                  onClick={() => setSelected({ id: tool.id, name: tool.name })}
                  className="data-row grid grid-cols-12 gap-4 px-6 py-4 cursor-pointer items-center"
                >
                  <div className="col-span-1 rank-badge">{String(i + 1).padStart(2, "0")}</div>
                  <div className="col-span-4 min-w-0">
                    <div className="text-sm text-white font-medium truncate flex items-center gap-2">
                      {tool.is_open_source && <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />}
                      {tool.name}
                    </div>
                    <div className="text-xs text-white/40 truncate mt-0.5">
                      {tool.tagline || tool.description || "—"}
                    </div>
                  </div>
                  <div className="col-span-2 min-w-0">
                    {category && <span className="tag badge-cyan">{category.name}</span>}
                  </div>
                  <div className="col-span-3 hidden md:flex flex-wrap gap-1">
                    {tool.license && <span className="tag">{tool.license}</span>}
                    {tool.is_open_source && <span className="tag badge-success">OSS</span>}
                    {tool.docker_image && <span className="tag badge-yellow">docker</span>}
                    {tool.helm_chart && <span className="tag badge-yellow">helm</span>}
                  </div>
                  <div className="col-span-1 text-right text-sm text-[#EAB308]">
                    {Number(tool.composite_score).toFixed(1)}
                  </div>
                  <div className="col-span-1 flex items-center justify-end gap-2">
                    {tool.homepage && (
                      <a
                        href={tool.homepage}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="text-white/40 hover:text-[#00E5FF]"
                        title="Homepage"
                      >
                        <ArrowSquareOut size={14} />
                      </a>
                    )}
                    {tool.repo_url && (
                      <a
                        href={tool.repo_url}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="text-white/40 hover:text-[#00E5FF]"
                        title="Repository"
                      >
                        <GitBranch size={14} />
                      </a>
                    )}
                    <CaretRight size={14} className="text-white/40" />
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* LIVE NEWS */}
        {(news.data?.length ?? 0) > 0 && (
          <div className="mt-6 bento-card p-6">
            <div className="label-caps text-[#00E5FF] mb-3 flex items-center gap-2">
              <Newspaper size={13} /> live news · {activeSources} portale
            </div>
            <ul className="grid gap-2 md:grid-cols-2">
              {news.data!.slice(0, 12).map((n) => {
                const src = data.sources.find((s) => s.id === n.source_id);
                return (
                  <li key={n.id} className="text-xs">
                    <a href={n.url} target="_blank" rel="noreferrer" className="hover:text-[#00E5FF] text-white/70">
                      <span className="text-[#EAB308]">[{src?.name ?? "portal"}]</span> {n.title}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        <PortalsPanel
          themes={data.themes}
          sources={data.sources}
          newsCounts={data.newsCounts}
          capacity={data.sourceCapacity}
        />

        <div className="mt-8 flex items-center justify-between text-[10px] tracking-widest uppercase text-white/40">
          <span className="flex items-center gap-2">
            <Sparkle size={12} className="text-[#EAB308]" weight="fill" />
            {t("footer_text")}
          </span>
          <span data-testid="footer-generated">
            {t("last_generated")}: {lastRun ?? "—"} · {lang.toUpperCase()}
          </span>
        </div>
      </div>

      {selected && (
        <InstallModal toolId={selected.id} toolName={selected.name} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  label,
  accent,
  testid,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  accent: "cyan" | "yellow";
  testid: string;
}) {
  const activeCls =
    accent === "cyan"
      ? "border-[#00E5FF] text-[#00E5FF] bg-[#00E5FF]/5"
      : "border-[#EAB308] text-[#EAB308] bg-[#EAB308]/5";
  return (
    <button
      data-testid={testid}
      onClick={onClick}
      className={`px-3 h-8 border text-xs uppercase tracking-widest transition-colors ${
        active ? activeCls : "border-white/10 text-white/60 bg-transparent hover:bg-white/5 hover:text-white"
      }`}
    >
      {label}
    </button>
  );
}
