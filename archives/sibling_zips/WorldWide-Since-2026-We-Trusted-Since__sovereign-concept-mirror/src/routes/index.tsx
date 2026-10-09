import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  component: Index,
});

const COMPLIANCE_BADGES = [
  "GDPR / DSGVO",
  "EU AI Act",
  "Digital Services Act",
  "Digital Markets Act",
  "Ethics Guidelines for Trustworthy AI",
  "Data Governance Act",
  "Data Act",
];

function Index() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-950 via-neutral-900 to-neutral-950 text-neutral-100">
      <div className="mx-auto max-w-4xl px-6 py-20">
        <p className="text-xs uppercase tracking-[0.3em] text-yellow-400/80">
          Wissenschaftliches Forms Arrangement
        </p>
        <h1 className="mt-4 text-4xl font-semibold leading-tight md:text-5xl">
          Souveränitäts-Portal für validierte Daten-Integration
        </h1>
        <p className="mt-6 max-w-2xl text-neutral-300">
          Universelle Anfrage-Instanz für jede Daten-Integration ins System. Jede Entität, die
          eine Daten-Kohalität anfragt, durchläuft die Jog-Funktion — den Spiegel der
          Souveränität — und weist nach, dass sie die Ansichtspunkte des Konzepts in der eigenen
          Struktur spiegelt.
        </p>

        <div className="mt-10 flex flex-wrap gap-3">
          {COMPLIANCE_BADGES.map((b) => (
            <span
              key={b}
              className="rounded-full border border-neutral-700 bg-neutral-900/60 px-3 py-1 text-xs text-neutral-300"
            >
              {b}
            </span>
          ))}
        </div>

        <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            {
              t: "1 · Jokling",
              d: "Ein wissenschaftlicher Witz des Tages öffnet den String-Kanal. Methodische Lockerung, keine Trollerei.",
            },
            {
              t: "2 · Kohalitäts-Spiegelung",
              d: "Konzept-Spiegelung, Jog-Funktionalität, EU-Compliance-Matrix und Pipeline-Deklaration werden nachvollziehbar geprüft.",
            },
            {
              t: "3 · Klingel-Compline",
              d: "Ringle Dingel Dong Dong Dong — die Klingel signalisiert, dass das Compline-Fundament verstanden wurde. Persistenter Nachweis pro Unternehmen.",
            },
          ].map((c) => (
            <div
              key={c.t}
              className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-5"
            >
              <p className="text-sm font-semibold text-yellow-300">{c.t}</p>
              <p className="mt-2 text-sm text-neutral-400">{c.d}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap items-center gap-4">
          <Link
            to="/invite"
            className="rounded-md bg-yellow-400 px-5 py-3 text-sm font-medium text-neutral-950 transition hover:bg-yellow-300"
          >
            Einladung anfordern
          </Link>
          <Link
            to="/portal-login"
            className="rounded-md border border-neutral-700 px-5 py-3 text-sm font-medium text-neutral-200 transition hover:bg-neutral-800"
          >
            Portal-Login
          </Link>
          <Link
            to="/admin"
            className="rounded-md border border-neutral-700 px-5 py-3 text-sm font-medium text-neutral-200 transition hover:bg-neutral-800"
          >
            Admin-Panel
          </Link>
          <p className="text-xs text-neutral-500">
            Persistenter Nachweis · KOH-Nachweis-ID pro Anfrage · JSON-Export
          </p>
        </div>
      </div>
    </div>
  );
}
