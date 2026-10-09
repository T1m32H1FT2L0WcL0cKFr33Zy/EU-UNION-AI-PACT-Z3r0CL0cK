import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { partners, segments } from "@/data/isvPartners";

export const Route = createFileRoute("/isv-partner")({
  head: () => ({
    meta: [
      { title: "ISV & MVP Channel Partner: Settlement und Open Banking" },
      {
        name: "description",
        content:
          "Tabelle validierter Settlement- und Open-Banking-Anbieter mit Partnerprogramm-, ISV-Registrierungs- und Developer-Platform-URLs sowie direktem Sign-in.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:title", content: "ISV & MVP Channel Partner: Settlement und Open Banking" },
      {
        property: "og:description",
        content:
          "Validierte Partnerprogramm-, ISV- und Developer-Registrierungs-URLs für Settlement, Open Banking, BaaS und Core Banking – mit direktem Sign-in.",
      },
      { name: "twitter:title", content: "ISV & MVP Channel Partner: Settlement und Open Banking" },
      {
        name: "twitter:description",
        content:
          "Validierte Partnerprogramm-, ISV- und Developer-Registrierungs-URLs für Settlement, Open Banking, BaaS und Core Banking – mit direktem Sign-in.",
      },
    ],
  }),
  component: IsvPartner,
});

const cell = "px-3 py-3 align-top text-sm";

function Ext({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      className="text-primary underline decoration-primary/40 underline-offset-2 hover:decoration-primary"
    >
      {label}
    </a>
  );
}

function IsvPartner() {
  const [query, setQuery] = useState("");
  const [segment, setSegment] = useState<string>("Alle");

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return partners.filter((p) => {
      if (segment !== "Alle" && p.segment !== segment) return false;
      if (!q) return true;
      return [p.name, p.segment, p.access, p.site].join(" ").toLowerCase().includes(q);
    });
  }, [query, segment]);

  return (
    <main className="mx-auto w-full max-w-7xl px-5 py-12 sm:py-16">
      <header className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
          ISV · MVP · Channel &amp; Technical Partner
        </p>
        <h1 className="mt-4 text-4xl font-semibold leading-tight sm:text-5xl">
          Partnerprogramme für Settlement &amp; Open Banking
        </h1>
        <p className="mt-5 text-base leading-relaxed text-muted-foreground">
          {partners.length} validierte Anbieter aus den Bereichen Open Banking (AIS/PIS), Settlement &amp;
          Clearing, Payment Orchestration, BaaS-Kontoinfrastruktur und Core-Banking-ISV-Plattformen – jeweils
          mit Partnerprogramm, ISV-/Developer-Registrierung und direktem Sign-in.
        </p>
        <p className="mt-3 text-sm">
          <Link to="/" className="text-primary underline underline-offset-2">
            ← Zurück zum Portal-Verzeichnis
          </Link>
        </p>
      </header>

      <div className="panel mt-10 p-5 shadow-elevated">
        <label htmlFor="isv-search" className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
          Suche
        </label>
        <input
          id="isv-search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="z. B. Sandbox, Settlement, Tink, Core Banking …"
          className="mt-2 w-full rounded-md border border-input bg-background px-4 py-3 text-base outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/30"
        />
        <div className="mt-4 flex flex-wrap gap-2">
          {["Alle", ...segments].map((s) => {
            const isActive = segment === s;
            return (
              <button
                key={s}
                onClick={() => setSegment(s)}
                className={
                  "rounded-full border px-3 py-1.5 text-sm transition-colors " +
                  (isActive
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-secondary text-secondary-foreground hover:bg-accent")
                }
              >
                {s}
              </button>
            );
          })}
        </div>
      </div>

      <p className="mt-8 text-sm text-muted-foreground">{rows.length} Partner</p>

      <div className="panel mt-4 overflow-x-auto">
        <table className="w-full min-w-[1000px] border-collapse">
          <thead>
            <tr className="border-b border-border text-left text-xs uppercase tracking-widest text-muted-foreground">
              <th className="px-3 py-3 font-medium">Anbieter</th>
              <th className="px-3 py-3 font-medium">Segment</th>
              <th className="px-3 py-3 font-medium">Zugang</th>
              <th className="px-3 py-3 font-medium">Website</th>
              <th className="px-3 py-3 font-medium">Partner-/ISV-Programm</th>
              <th className="px-3 py-3 font-medium">Developer-Registrierung</th>
              <th className="px-3 py-3 font-medium">Sign in</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.name} className="border-b border-border/60 last:border-0 hover:bg-accent/40">
                <td className={cell + " font-semibold"}>{p.name}</td>
                <td className={cell + " text-muted-foreground"}>{p.segment}</td>
                <td className={cell}>
                  <span className="rounded-full border border-border px-2 py-0.5 text-[11px] text-muted-foreground">
                    {p.access}
                  </span>
                </td>
                <td className={cell}>
                  <Ext href={p.site} label="Website" />
                </td>
                <td className={cell}>
                  <Ext href={p.partnerProgram} label="Programm &amp; Anmeldung" />
                </td>
                <td className={cell}>
                  <Ext href={p.developerSignup} label="Registrieren" />
                </td>
                <td className={cell}>
                  <Ext href={p.signIn} label="Direkt einloggen" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {rows.length === 0 && (
        <p className="panel mt-4 p-6 text-sm text-muted-foreground">
          Keine Treffer. Suchbegriff anpassen oder Segment „Alle“ wählen.
        </p>
      )}

      <footer className="mt-16 border-t border-border pt-6 text-sm leading-relaxed text-muted-foreground">
        Hinweis: „Self-Service Sandbox“ bedeutet direkter API-Zugriff nach Selbstregistrierung. Produktions-
        bzw. Live-Zugang für PIS/AIS und Settlement erfordert überall eine Lizenz- oder Agentenprüfung sowie
        KYB/Compliance-Freigabe durch den Anbieter.
      </footer>
    </main>
  );
}
