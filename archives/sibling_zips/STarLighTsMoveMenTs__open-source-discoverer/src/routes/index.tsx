import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search, Download, FileSpreadsheet, FileText, Table2 } from "lucide-react";
import { ToolCard } from "@/components/ToolCard";
import { tools, categories, priceTiers, stats } from "@/lib/tools";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Tool-Katalog: Monitoring, Observability & AI-Agenten" },
      {
        name: "description",
        content:
          "Validierter Katalog mit 141 Tools: Monitoring, Logging, Tracing, LLM-Runtimes, MCP, Agent-Frameworks. Mit Install-Skripten, docker pull, AppImages, Lizenz und Preisen.",
      },
      { property: "og:title", content: "Tool-Katalog: Monitoring, Observability & AI-Agenten" },
      {
        property: "og:description",
        content:
          "141 geprüfte Tools mit Install-Pfaden, Docker-Kommandos, AppImage-Downloads, Open-Source-Status und Einstiegspreisen.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const SORTS = [
  { key: "stars", label: "Stars" },
  { key: "name", label: "Name" },
  { key: "category", label: "Kategorie" },
] as const;

function Index() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string | null>(null);
  const [tier, setTier] = useState<string | null>(null);
  const [ossOnly, setOssOnly] = useState(false);
  const [selfHostOnly, setSelfHostOnly] = useState(false);
  const [appImageOnly, setAppImageOnly] = useState(false);
  const [dockerOnly, setDockerOnly] = useState(false);
  const [sort, setSort] = useState<(typeof SORTS)[number]["key"]>("stars");

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = tools.filter((t) => {
      if (cat && t.category !== cat) return false;
      if (tier && t.priceTier !== tier) return false;
      if (ossOnly && !t.isOpenSource) return false;
      if (selfHostOnly && t.selfHosting !== "Yes") return false;
      if (appImageOnly && !t.hasAppImage) return false;
      if (dockerOnly && !t.dockerPull) return false;
      if (!needle) return true;
      return `${t.name} ${t.description} ${t.categoryLabel} ${t.license ?? ""} ${t.language ?? ""}`
        .toLowerCase()
        .includes(needle);
    });
    return list.sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name);
      if (sort === "category")
        return a.categoryLabel.localeCompare(b.categoryLabel) || (b.stars ?? 0) - (a.stars ?? 0);
      return (b.stars ?? 0) - (a.stars ?? 0);
    });
  }, [q, cat, tier, ossOnly, selfHostOnly, appImageOnly, dockerOnly, sort]);

  return (
    <main className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/40">
        <div className="mx-auto max-w-7xl px-5 py-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-primary">
            Tiefen-Scan &middot; validiert
          </p>
          <h1 className="mt-3 font-mono text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Tool-Katalog: Monitoring, Observability &amp; AI-Agenten
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            {stats.total} Tools aus deiner Liste — kategorisiert, mit Open-Source-Status, Lizenz,
            Einstiegspreis, Self-Hosting-Fähigkeit, Installations-Skripten, <code>docker pull</code>{" "}
            und direkten AppImage-/Binary-Download-Pfaden. Websites, Repos und Registries wurden
            automatisiert geprüft.
          </p>

          <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {[
              ["Tools", stats.total],
              ["Open Source", stats.oss],
              ["Self-Hosting", stats.selfHost],
              ["Docker-Images", stats.docker],
              ["mit AppImage", stats.appimage],
            ].map(([label, value]) => (
              <div key={label as string} className="rounded-lg border border-border bg-card p-3">
                <dt className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                  {label}
                </dt>
                <dd className="mt-1 font-mono text-xl font-bold text-foreground">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 flex flex-wrap gap-2">
            {[
              { href: "/downloads/tools-katalog.xlsx", label: "XLSX", Icon: FileSpreadsheet },
              { href: "/downloads/tools-katalog.csv", label: "CSV", Icon: Table2 },
              { href: "/downloads/tools-katalog.md", label: "Markdown", Icon: FileText },
            ].map(({ href, label, Icon }) => (
              <a
                key={href}
                href={href}
                download
                className="inline-flex items-center gap-2 rounded-md border border-primary/40 bg-primary/10 px-3 py-1.5 font-mono text-xs text-primary transition-colors hover:bg-primary/20"
              >
                <Icon className="size-3.5" />
                {label} herunterladen
              </a>
            ))}
          </div>
        </div>
      </header>

      <section className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto max-w-7xl space-y-3 px-5 py-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Tool, Beschreibung, Lizenz oder Sprache suchen…"
                className="w-full rounded-md border border-border bg-card py-2 pl-9 pr-3 font-mono text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
              />
            </div>
            <div className="flex gap-1 rounded-md border border-border bg-card p-1">
              {SORTS.map((s) => (
                <button
                  key={s.key}
                  onClick={() => setSort(s.key)}
                  className={`rounded px-2.5 py-1 font-mono text-xs transition-colors ${
                    sort === s.key
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <Chip active={cat === null} onClick={() => setCat(null)}>
              Alle Kategorien ({tools.length})
            </Chip>
            {categories.map((c) => (
              <Chip key={c.key} active={cat === c.key} onClick={() => setCat(cat === c.key ? null : c.key)}>
                {c.label} ({c.count})
              </Chip>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {priceTiers.map((p) => (
              <Chip key={p} active={tier === p} onClick={() => setTier(tier === p ? null : p)}>
                {p}
              </Chip>
            ))}
            <span className="mx-1 w-px bg-border" />
            <Chip active={ossOnly} onClick={() => setOssOnly(!ossOnly)}>
              Open Source
            </Chip>
            <Chip active={selfHostOnly} onClick={() => setSelfHostOnly(!selfHostOnly)}>
              Self-Hosting
            </Chip>
            <Chip active={dockerOnly} onClick={() => setDockerOnly(!dockerOnly)}>
              docker pull
            </Chip>
            <Chip active={appImageOnly} onClick={() => setAppImageOnly(!appImageOnly)}>
              AppImage
            </Chip>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-8">
        <p className="mb-4 font-mono text-xs text-muted-foreground">
          {filtered.length} Treffer
        </p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((t) => (
            <ToolCard key={t.slug} tool={t} />
          ))}
        </div>
        {filtered.length === 0 && (
          <p className="rounded-lg border border-dashed border-border p-10 text-center font-mono text-sm text-muted-foreground">
            Keine Tools für diese Filter.
          </p>
        )}
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-5 py-6 font-mono text-[11px] text-muted-foreground">
          <Download className="size-3" />
          Preise &amp; Verfügbarkeit wurden zum Scan-Zeitpunkt automatisiert erfasst — bitte vor
          Kaufentscheidungen auf der Anbieterseite gegenprüfen.
        </div>
      </footer>
    </main>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-2.5 py-1 font-mono text-[11px] transition-colors ${
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border text-muted-foreground hover:border-primary/50 hover:text-foreground"
      }`}
    >
      {children}
    </button>
  );
}
