import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { Clock } from "@phosphor-icons/react";
import { getCrawlTimeline } from "@/lib/portal.functions";
import { useI18n } from "@/lib/i18n";

const timelineQuery = queryOptions({
  queryKey: ["timeline"],
  queryFn: () => getCrawlTimeline(),
  refetchInterval: 120_000,
});

export const Route = createFileRoute("/timeline")({
  loader: ({ context }) => context.queryClient.ensureQueryData(timelineQuery),
  component: Timeline,
  head: () => ({
    meta: [
      { title: "Crawl-Timeline – Daily Build 08:44 CET | SHINE_AI" },
      {
        name: "description",
        content:
          "Historie aller Aggregations-Läufe des SHINE_AI Ranking Portals: Zeitstempel, gefundene Tools und gelesene Quellen pro Build.",
      },
      { property: "og:title", content: "Crawl-Timeline – SHINE_AI Ranking Portal" },
      {
        property: "og:description",
        content: "Jeder Feed-Build mit Zeitstempel, Tool-Anzahl und Quellenstatus.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});

function Timeline() {
  const { t } = useI18n();
  const { data: items } = useSuspenseQuery(timelineQuery);

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-8">
      <div className="label-caps text-[#00E5FF]">TIMELINE</div>
      <h1 className="font-display font-black text-4xl lg:text-5xl tracking-tighter mt-1 mb-6">
        {t("timeline_title")}
      </h1>

      <div className="relative pl-8">
        <div className="absolute left-2 top-2 bottom-2 w-px bg-white/10" />
        {items.length === 0 && (
          <div className="text-white/40 text-sm">
            // noch keine Historie — der erste Build läuft um 08:44 Europe/Berlin
          </div>
        )}
        {items.map((it, i) => (
          <div key={it.id} className="relative mb-4 bento-card p-4" data-testid={`timeline-item-${i}`}>
            <span className="absolute -left-6 top-6 w-3 h-3 rounded-full bg-[#00E5FF] shadow-[0_0_8px_rgba(0,229,255,0.6)]" />
            <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-white/40">
              <Clock size={12} className="text-[#EAB308]" />
              {new Date(it.finished_at ?? it.started_at).toLocaleString("de-DE", {
                timeZone: "Europe/Berlin",
              })}
              <span className={`tag ${it.status === "ok" ? "badge-success" : "badge-yellow"}`}>{it.status}</span>
            </div>
            <div className="mt-2 flex flex-wrap gap-6 text-xs">
              <span>
                <span className="label-caps">{t("tools_count")}:</span>{" "}
                <span className="text-white">{it.tools_discovered ?? 0}</span>
              </span>
              <span>
                <span className="label-caps">{t("sources_scanned")}:</span>{" "}
                <span className="text-[#22C55E]">{it.sources_ok ?? 0}</span>
              </span>
              <span>
                <span className="label-caps">{t("catalog_total")}:</span>{" "}
                <span className="text-[#EAB308]">{it.sources_total ?? 0}</span>
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
