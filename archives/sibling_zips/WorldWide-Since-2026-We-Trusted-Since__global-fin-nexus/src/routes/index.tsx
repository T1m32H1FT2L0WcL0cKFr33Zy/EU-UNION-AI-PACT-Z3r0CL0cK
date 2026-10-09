import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { portals, categories } from "@/data/portals";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Finance-Portal-Verzeichnis: Banking, Settlement, KYC, Crypto" },
      {
        name: "description",
        content:
          "Kuratiertes Verzeichnis echter Portale für Multi-Banking, Settlement, Treasury, KYC/AML, Regulierung, Tokenisierung und Crypto-Custody – alles in einem Portal durchsuchbar.",
      },
      { property: "og:title", content: "Finance-Portal-Verzeichnis: Banking, Settlement, KYC, Crypto" },
      {
        property: "og:description",
        content:
          "Kuratiertes Verzeichnis echter Portale für Multi-Banking, Settlement, Treasury, KYC/AML, Regulierung, Tokenisierung und Crypto-Custody – alles in einem Portal durchsuchbar.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<string>("Alle");

  const counts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of portals) map[p.category] = (map[p.category] ?? 0) + 1;
    return map;
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return portals.filter((p) => {
      if (active !== "Alle" && p.category !== active) return false;
      if (!q) return true;
      return [p.name, p.category, p.region, p.note, p.tags.join(" ")]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [query, active]);

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-12 sm:py-16">
      <header className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
          One Portal · Global Finance Infrastructure
        </p>
        <h1 className="mt-4 text-4xl font-semibold leading-tight sm:text-5xl">
          Verzeichnis für Settlement, Multi-Banking, Compliance und Digital Assets
        </h1>
        <p className="mt-5 text-base leading-relaxed text-muted-foreground">
          {portals.length} recherchierte, echte Portale in {categories.length} Kategorien: Kontoeröffnung in
          verschiedenen Ländern, Fiat-Settlement über EZB-/BIS-Infrastruktur, Depot- und Treasury-Konten,
          KYC- und AML-Module, Aufsichts- und Registerseiten, ISV-Partnerprogramme sowie Crypto,
          Tokenisierung und Trading. Erfundene Anbieter sind bewusst nicht enthalten.
        </p>
        <p className="mt-4 text-sm">
          <Link to="/isv-partner" className="text-primary underline underline-offset-2">
            → ISV / MVP Channel &amp; Technical Partner: Settlement &amp; Open Banking Programme
          </Link>
        </p>
      </header>


      <div className="panel mt-10 p-5 shadow-elevated">
        <label htmlFor="search" className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
          Suche
        </label>
        <input
          id="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="z. B. IBAN, MiCA, Custody, Lizenz, Dubai, Treasury …"
          className="mt-2 w-full rounded-md border border-input bg-background px-4 py-3 text-base outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/30"
        />
        <div className="mt-4 flex flex-wrap gap-2">
          {["Alle", ...categories].map((cat) => {
            const isActive = active === cat;
            return (
              <button
                key={cat}
                onClick={() => setActive(cat)}
                className={
                  "rounded-full border px-3 py-1.5 text-sm transition-colors " +
                  (isActive
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-secondary text-secondary-foreground hover:bg-accent")
                }
              >
                {cat}
                <span className="ml-1.5 text-xs opacity-70">
                  {cat === "Alle" ? portals.length : (counts[cat] ?? 0)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <p className="mt-8 text-sm text-muted-foreground">
        {results.length} Treffer
      </p>

      <section className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {results.map((p) => (
          <a
            key={p.url}
            href={p.url}
            target="_blank"
            rel="noreferrer noopener"
            className="panel group flex flex-col p-5 transition-colors hover:border-primary/70"
          >
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-lg font-semibold leading-snug group-hover:text-primary">{p.name}</h2>
              <span className="mt-1 shrink-0 rounded-sm bg-secondary px-2 py-0.5 text-[11px] text-muted-foreground">
                {p.region}
              </span>
            </div>
            <p className="mt-2 text-xs font-medium uppercase tracking-widest text-gold">{p.category}</p>
            <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">{p.note}</p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {p.tags.map((t) => (
                <span
                  key={t}
                  className="rounded-full border border-border px-2 py-0.5 text-[11px] text-muted-foreground"
                >
                  {t}
                </span>
              ))}
            </div>
          </a>
        ))}
      </section>

      {results.length === 0 && (
        <p className="panel mt-4 p-6 text-sm text-muted-foreground">
          Keine Treffer. Suchbegriff anpassen oder Kategorie „Alle“ wählen.
        </p>
      )}

      <footer className="mt-16 border-t border-border pt-6 text-sm leading-relaxed text-muted-foreground">
        Hinweis: Kontoeröffnung, Settlement-Zugang (T2/TIPS), Verwahrlizenzen und Crypto-Handel sind
        erlaubnispflichtig. Die Aufsichtsportale in der Kategorie „Regulierung & Aufsicht“ sind der
        richtige Startpunkt für Lizenz- und Compliance-Fragen.
      </footer>
    </main>
  );
}
