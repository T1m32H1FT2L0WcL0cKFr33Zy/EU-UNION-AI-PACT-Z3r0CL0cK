import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ChainDiagram } from "@/components/ChainDiagram";
import { Glossary } from "@/components/Glossary";
import { MatrixTable } from "@/components/MatrixTable";
import { PortalCard } from "@/components/PortalCard";
import { PortalFilters } from "@/components/PortalFilters";
import {
  LAYERS,
  LISTING_MATRIX,
  PORTALS,
  REGISTRATION_MATRIX,
  type Jurisdiction,
  type LayerId,
} from "@/data/portals";

const TITLE = "Asset Factory Portals — Emission, Listing & Settlement";
const DESCRIPTION =
  "Kuratiertes Portalverzeichnis der Kapitalmarkt-Infrastruktur: Emission, Listing, CSD, Clearing, Settlement, Custody, DLT-Register und Aufsicht.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [query, setQuery] = useState("");
  const [layer, setLayer] = useState<LayerId | "all">("all");
  const [jurisdiction, setJurisdiction] = useState<Jurisdiction | "all">("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PORTALS.filter((p) => {
      if (layer !== "all" && p.layer !== layer) return false;
      if (jurisdiction !== "all" && p.jurisdiction !== jurisdiction) return false;
      if (!q) return true;
      return [p.name, p.operator, p.summary, p.useFor].join(" ").toLowerCase().includes(q);
    });
  }, [query, layer, jurisdiction]);

  const activeLayer = LAYERS.find((l) => l.id === layer);

  return (
    <main className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="mx-auto max-w-6xl px-6 py-16 sm:py-24">
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-primary">
            Financial Market Infrastructure — Portalverzeichnis
          </p>
          <h1 className="mt-6 max-w-3xl font-serif text-4xl leading-[1.1] text-foreground sm:text-6xl">
            Die Emissions- und Registrierungsfabrik des Kapitalmarktes
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground">
            Die Notendruckerei ist nicht die Börse. Geld entsteht bei der Zentralbank, Wertpapiere
            entstehen beim Emittenten und werden erst durch Register, Verwahrung und Abwicklung
            rechtlich real. Dieses Verzeichnis ordnet die tatsächlichen Portale entlang dieser Kette
            — von der ISIN-Vergabe bis zur Settlement-Finalität.
          </p>
          <div className="mt-10">
            <ChainDiagram />
          </div>
        </div>
      </header>

      <section className="border-b border-border">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="font-serif text-3xl text-foreground">Neun Ebenen der Asset-Produktion</h2>
          <div className="mt-8 grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-3">
            {LAYERS.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setLayer(l.id)}
                className="bg-card p-5 text-left transition-colors hover:bg-secondary"
              >
                <span className="font-mono text-[11px] tracking-widest text-accent">{l.code}</span>
                <h3 className="mt-2 text-base text-foreground">{l.label}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {l.description}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section id="portale" className="border-b border-border">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="font-serif text-3xl text-foreground">Portale & Register</h2>
          <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
            {activeLayer
              ? activeLayer.description
              : "Offizielle und operative Zugänge je Ebene der Kette."}
          </p>

          <div className="mt-8">
            <PortalFilters
              query={query}
              onQuery={setQuery}
              layer={layer}
              onLayer={setLayer}
              jurisdiction={jurisdiction}
              onJurisdiction={setJurisdiction}
              count={filtered.length}
            />
          </div>

          {filtered.length === 0 ? (
            <p className="mt-10 border border-border bg-card p-8 text-sm text-muted-foreground">
              Keine Treffer. Filter zurücksetzen oder anderen Suchbegriff verwenden.
            </p>
          ) : (
            <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((p) => (
                <PortalCard key={p.name} portal={p} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="border-b border-border">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="font-serif text-3xl text-foreground">Registrierungs-Matrix</h2>
          <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
            Was wird registriert, wer macht es — und wo entsteht der Vermögenswert tatsächlich.
          </p>
          <div className="mt-8">
            <MatrixTable
              caption="Registrierungs-Matrix"
              headers={["Was wird registriert", "Wer macht es", "Beispiel"]}
              rows={REGISTRATION_MATRIX.map((r) => [r.what, r.who, r.example])}
            />
          </div>
        </div>
      </section>

      <section className="border-b border-border">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="font-serif text-3xl text-foreground">Exchange & Listing Matrix</h2>
          <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
            Dieselbe Kette in drei Rechtsräumen: EU/Deutschland, USA und Schweiz.
          </p>
          <div className="mt-8">
            <MatrixTable
              caption="Exchange und Listing Matrix nach Jurisdiktion"
              headers={["Ebene", "EU / Deutschland", "USA", "Schweiz"]}
              rows={LISTING_MATRIX.map((r) => [r.level, r.eu, r.us, r.ch])}
            />
          </div>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="font-serif text-3xl text-foreground">Glossar & Suchbegriffe</h2>
          <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
            Wer nach „Börse“ sucht, findet Handel. Wer nach diesen Begriffen sucht, findet die
            Produktion, Registrierung und Übertragung von Finanzwerten.
          </p>
          <div className="mt-8">
            <Glossary />
          </div>
        </div>
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto max-w-6xl px-6 py-10 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
          Kuratiertes Verzeichnis · keine Anlage- oder Rechtsberatung · Links führen zu externen
          Betreibern
        </div>
      </footer>
    </main>
  );
}
