import { useMemo, useState } from "react";
import { Activity, Award, Boxes, ExternalLink, Newspaper, Search } from "lucide-react";
import { NewsHoverCard } from "./NewsHoverCard";

type Theme = { id: string; slug: string; name: string; description: string | null; icon: string | null };
type Source = {
  id: string;
  name: string;
  url: string;
  authority_score: number;
  slot_no: number | null;
  last_crawled_at: string | null;
  theme_id: string | null;
  portal_type: string;
};

const TYPE_LABEL: Record<string, string> = {
  ranking: "Ranking",
  benchmark: "Benchmark",
  leaderboard: "Leaderboard",
  archive: "Archiv",
  devhub: "Dev-Hub",
  directory: "Directory",
};

export function PortalsPanel({
  themes,
  sources,
  newsCounts,
  capacity,
}: {
  themes: Theme[];
  sources: Source[];
  newsCounts: Record<string, number>;
  capacity: number;
}) {
  const [theme, setTheme] = useState<string | null>(themes[0]?.id ?? null);
  const [q, setQ] = useState("");

  const rows = useMemo(() => {
    let r = sources;
    if (theme) r = r.filter((s) => s.theme_id === theme);
    if (q.trim()) {
      const needle = q.toLowerCase();
      r = r.filter((s) => s.name.toLowerCase().includes(needle) || s.url.toLowerCase().includes(needle));
    }
    return r;
  }, [sources, theme, q]);

  const totalNews = Object.values(newsCounts).reduce((a, b) => a + b, 0);

  return (
    <section className="mt-12">
      <div className="flex items-end justify-between flex-wrap gap-3 mb-3">
        <div>
          <h3 className="text-lg font-display font-black">→ RANKING &amp; BENCHMARK PORTALE</h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            {sources.length} Portale in {themes.length} Themen · Slots {sources.length}/{capacity} ·{" "}
            {totalNews} News indexiert · Hover = News-Overlay
          </p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="grep portal…"
            className="rounded-md bg-input border border-border pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      {/* THEMEN-TABS */}
      <div className="flex flex-wrap gap-1.5 mb-4">
        <ThemeChip active={!theme} label="Alle Themen" count={sources.length} onClick={() => setTheme(null)} />
        {themes.map((t) => (
          <ThemeChip
            key={t.id}
            active={theme === t.id}
            label={t.name}
            count={sources.filter((s) => s.theme_id === t.id).length}
            onClick={() => setTheme(t.id)}
          />
        ))}
      </div>

      {/* TABELLE (CSS-Grid, damit das News-Overlay frei positionieren kann) */}
      <div className="rounded-lg border border-border overflow-hidden text-xs">
        <div className="grid grid-cols-[52px_1fr_90px_78px_150px_36px] lg:grid-cols-[52px_1fr_110px_90px_70px_170px_36px] bg-card/60 text-muted-foreground uppercase">
          <div className="px-3 py-2 font-medium">Slot</div>
          <div className="px-3 py-2 font-medium">Portal</div>
          <div className="px-3 py-2 font-medium hidden lg:block">Typ</div>
          <div className="px-3 py-2 font-medium">Autorität</div>
          <div className="px-3 py-2 font-medium">News</div>
          <div className="px-3 py-2 font-medium">Letzter Read</div>
          <div className="px-3 py-2" />
        </div>

        {rows.map((s) => {
          const count = newsCounts[s.id] ?? 0;
          return (
            <div
              key={s.id}
              className="grid grid-cols-[52px_1fr_90px_78px_150px_36px] lg:grid-cols-[52px_1fr_110px_90px_70px_170px_36px] items-center border-t border-border hover:bg-primary/10 focus-within:bg-primary/10"
            >
              <div className="px-3 py-2 text-muted-foreground">{s.slot_no ?? "—"}</div>
              <div className="px-3 py-2 font-semibold truncate">
                <NewsHoverCard sourceId={s.id} sourceName={s.name} sourceUrl={s.url} newsCount={count}>
                  <button type="button" className="text-left cursor-help hover:text-primary truncate">
                    {s.name}
                  </button>
                </NewsHoverCard>
              </div>
              <div className="px-3 py-2 hidden lg:block">
                <span className="rounded bg-secondary text-secondary-foreground px-1.5 py-0.5 text-[10px] uppercase">
                  {TYPE_LABEL[s.portal_type] ?? s.portal_type}
                </span>
              </div>
              <div className="px-3 py-2">
                <span className="flex items-center gap-1 text-primary">
                  <Award className="h-3 w-3" /> {Number(s.authority_score).toFixed(1)}
                </span>
              </div>
              <div className="px-3 py-2">
                <span
                  className={`flex items-center gap-1 ${count > 0 ? "text-accent" : "text-muted-foreground"}`}
                >
                  <Newspaper className="h-3 w-3" /> {count}
                </span>
              </div>
              <div className="px-3 py-2 text-muted-foreground truncate">
                {s.last_crawled_at
                  ? new Date(s.last_crawled_at).toLocaleString("de-DE", { timeZone: "Europe/Berlin" })
                  : "—"}
              </div>
              <div className="px-3 py-2">
                <a
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex rounded border border-border p-1 hover:bg-secondary"
                >
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          );
        })}

        {rows.length === 0 && (
          <div className="border-t border-border px-3 py-6 text-center text-muted-foreground">
            // kein Portal passt zu diesem Filter
          </div>
        )}
      </div>


      <p className="mt-2 flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <Activity className="h-3 w-3 text-primary" /> Feed-Read läuft täglich 08:44 CET über alle Portale ·{" "}
        <Boxes className="h-3 w-3" /> Kapazität {capacity} Slots
      </p>
    </section>
  );
}

function ThemeChip({
  active,
  label,
  count,
  onClick,
}: {
  active: boolean;
  label: string;
  count: number;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-md border px-2.5 py-1.5 text-xs transition-colors ${
        active
          ? "bg-primary/20 border-primary/50 text-primary"
          : "border-border text-muted-foreground hover:text-foreground hover:border-primary/40"
      }`}
    >
      {label} <span className="opacity-60">{count}</span>
    </button>
  );
}
