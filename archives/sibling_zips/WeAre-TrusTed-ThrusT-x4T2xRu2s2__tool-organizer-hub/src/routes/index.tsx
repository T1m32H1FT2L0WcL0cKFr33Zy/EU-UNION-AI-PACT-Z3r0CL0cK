import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check, Copy, Download, Search, Terminal, X } from "lucide-react";
import { GROUPS, TOOLS } from "@/data/tools";
import { ToolCard } from "@/components/ToolCard";
import { buildInstallScript } from "@/lib/install-script";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "OpenStack Bazaar — Open-Source Monitoring & AI-Agent Marktplatz" },
      {
        name: "description",
        content:
          "Kuratierter Marktplatz mit 80+ kostenlosen Open-Source-Tools für Observability, Monitoring, Logs und AI-Agents — inkl. geprüfter Links, Docker-Pull-Befehlen und Install-Skript.",
      },
      { property: "og:title", content: "OpenStack Bazaar — Open-Source Monitoring & AI-Agent Marktplatz" },
      {
        property: "og:description",
        content:
          "80+ freie Tools in Kategorien und Gruppen, mit validierten URLs, Docker-Befehlen und generierbarem Bash-Install-Skript.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Marketplace,
});

function Marketplace() {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<string>("Alle");
  const [selected, setSelected] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOOLS.filter((t) => {
      const inGroup = group === "Alle" || t.group === group;
      const inQuery =
        !q ||
        [t.name, t.desc, t.category, t.license, ...(t.replaces ?? [])]
          .join(" ")
          .toLowerCase()
          .includes(q);
      return inGroup && inQuery;
    });
  }, [query, group]);

  const grouped = useMemo(() => {
    const map = new Map<string, typeof TOOLS>();
    for (const t of filtered) {
      const list = map.get(t.group) ?? [];
      list.push(t);
      map.set(t.group, list);
    }
    return map;
  }, [filtered]);

  const selectedTools = TOOLS.filter((t) => selected.includes(t.id));
  const script = buildInstallScript(selectedTools);

  const toggle = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const copyScript = async () => {
    await navigator.clipboard.writeText(script);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const downloadScript = () => {
    const blob = new Blob([script], { type: "text/x-shellscript" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "openstack-bazaar-install.sh";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="min-h-screen pb-40">
      <header className="border-b border-border bg-background/80 backdrop-blur">
        <div className="mx-auto max-w-7xl px-6 py-14">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-primary">
            open source · self-hosted · kostenlos
          </p>
          <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-tight tracking-tight md:text-6xl">
            OpenStack Bazaar
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
            {TOOLS.length} geprüfte Tools für Observability, Monitoring, Logs, Alerting und AI-Agents —
            sortiert in {GROUPS.length} Gruppen und Kategorien. Jede URL wurde live validiert, jedes Tool
            bringt seinen Docker-Pull- bzw. Compose-Befehl mit. Auswählen, Skript ziehen, laufen lassen.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Suche: grafana, sentry-alternative, agent, ebpf ..."
                aria-label="Tools durchsuchen"
                className="w-full rounded-md border border-input bg-surface py-3 pl-10 pr-9 font-mono text-sm outline-none placeholder:text-muted-foreground focus:border-primary"
              />
              {query && (
                <button
                  onClick={() => setQuery("")}
                  aria-label="Suche löschen"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>
            <div className="font-mono text-sm text-muted-foreground">
              {filtered.length} Treffer
            </div>
          </div>

          <nav className="mt-6 flex flex-wrap gap-2" aria-label="Gruppen">
            {["Alle", ...GROUPS].map((g) => (
              <button
                key={g}
                onClick={() => setGroup(g)}
                className={`rounded-full border px-3 py-1.5 font-mono text-xs transition-colors ${
                  group === g
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-surface text-muted-foreground hover:border-primary/50 hover:text-foreground"
                }`}
              >
                {g}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6">
        {[...grouped.entries()].map(([groupName, tools]) => (
          <section key={groupName} className="py-10">
            <div className="mb-5 flex items-baseline gap-3 border-b border-border pb-3">
              <h2 className="font-mono text-lg font-semibold tracking-tight">{groupName}</h2>
              <span className="font-mono text-xs text-muted-foreground">{tools.length} Tools</span>
            </div>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {tools.map((t) => (
                <ToolCard
                  key={t.id}
                  tool={t}
                  selected={selected.includes(t.id)}
                  onToggle={toggle}
                />
              ))}
            </div>
          </section>
        ))}

        {filtered.length === 0 && (
          <p className="py-24 text-center font-mono text-sm text-muted-foreground">
            Nichts gefunden. Andere Suchbegriffe probieren.
          </p>
        )}
      </main>

      {selected.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-surface/95 backdrop-blur">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 font-mono text-sm">
              <Terminal className="size-4 text-primary" />
              {selected.length} Tool(s) im Warenkorb
              <button
                onClick={() => setSelected([])}
                className="ml-2 text-xs text-muted-foreground underline hover:text-foreground"
              >
                leeren
              </button>
            </div>
            <div className="flex gap-2">
              <button
                onClick={copyScript}
                className="inline-flex items-center gap-2 rounded-md border border-border bg-surface-2 px-4 py-2 font-mono text-sm hover:border-primary/60"
              >
                {copied ? <Check className="size-4 text-primary" /> : <Copy className="size-4" />}
                Skript kopieren
              </button>
              <button
                onClick={downloadScript}
                className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 font-mono text-sm font-semibold text-primary-foreground hover:opacity-90"
              >
                <Download className="size-4" />
                install.sh
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="mx-auto max-w-7xl px-6 py-10 font-mono text-xs text-muted-foreground">
        Alle Links wurden per HTTP-Check validiert. Lizenzen sind Best-Effort-Angaben — vor kommerziellem
        Einsatz bitte selbst prüfen (AGPL/SSPL/BSL beachten).
      </footer>
    </div>
  );
}
