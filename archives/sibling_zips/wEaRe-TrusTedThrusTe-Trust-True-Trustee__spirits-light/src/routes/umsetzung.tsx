import { createFileRoute } from "@tanstack/react-router";
import { Reveal, RevealStagger, RevealItem } from "../components/RevealText";
import { RoyalCard } from "../components/RoyalCard";

export const Route = createFileRoute("/umsetzung")({
  head: () => ({
    meta: [
      { title: "Umsetzung — ShineHealthCare & Future Back 2 Future 4" },
      {
        name: "description",
        content:
          "ShineHealthCare als erste konkrete Manifestation der Präventions-Ehre. Mikro, Meso, Makro — Future Back als methodische Rückwärtsplanung von der geheilten Zukunft.",
      },
      { property: "og:title", content: "Umsetzung — ShineHealthCare" },
      { property: "og:description", content: "Future Back 2 Future 4 — Planung von der geheilten Zukunft aus." },
    ],
  }),
  component: Umsetzung,
});

const NICHT_SONDERN = [
  ["NICHT: Krankheit behandeln, wenn sie ausbricht", "SONDERN: Gesundheit fördern, bevor Krankheit entsteht"],
  ["NICHT: Symptome bekämpfen", "SONDERN: Ursachen transformieren"],
  ["NICHT: Profit aus Leid ziehen", "SONDERN: Wohlergehen als Währung etablieren"],
];

const EBENEN = [
  {
    t: "Mikro · Individuum",
    items: [
      "Präventive Gesundheitsförderung",
      "Mentale und emotionale Stabilität",
      "Spirituelle Verbundenheit",
      "Persönliche Autonomie",
    ],
  },
  {
    t: "Meso · Gemeinschaft",
    items: [
      "Soziale Netzwerke der Unterstützung",
      "Inklusive Strukturen ohne Ausgrenzung",
      "Gemeinschaftliche Verantwortung",
      "Kulturelle Heilung",
    ],
  },
  {
    t: "Makro · Welt",
    items: [
      "Systemische Gesundheitsarchitektur",
      "Ethische Technologie",
      "Transparente Strukturen",
      "Universelle Zugänglichkeit",
    ],
  },
];

const PHASEN = [
  {
    t: "Phase 1 · Die Versammlung",
    z: "Jetzt — 6 Monate",
    g: "Das liebende Umfeld zusammenbringen und die Vision teilen.",
    a: [
      "Persönliche Gespräche mit nahestehenden Menschen",
      "Vorstellung der Konzepte in zugänglicher Form",
      "Bildung eines Kern-Teams aus 3–7 Menschen",
      "Gemeinsame Visionsworkshops",
      "Erste Feinjustierung durch kollektive Intelligenz",
    ],
  },
  {
    t: "Phase 2 · Die Fundamente",
    z: "6 — 18 Monate",
    g: "Die ersten konkreten Strukturen erschaffen.",
    a: [
      "Entwicklung der technischen Prototypen (ShineHealthCare-Plattform)",
      "Aufbau rechtlicher Strukturen (Stiftung, Verein)",
      "Etablierung der Kommunikationskanäle",
      "Erste Pilotprojekte mit kleinen Gruppen",
      "Dokumentation der Erfahrungen",
    ],
  },
  {
    t: "Phase 3 · Die Ausstrahlung",
    z: "18 — 36 Monate",
    g: "Von der Keimzelle zur wachsenden Bewegung.",
    a: [
      "Skalierung erfolgreicher Pilotprojekte",
      "Gewinnung weiterer Partner und Unterstützer",
      "Aufbau regionaler Gemeinschaften",
      "Internationale Vernetzung",
      "Messbare positive Auswirkungen auf das Wohlergehen",
    ],
  },
  {
    t: "Phase 4 · Die Integration",
    z: "3 — 7 Jahre",
    g: "Die Konzepte werden Teil der gesellschaftlichen Normalität.",
    a: [
      "Integration in bestehende Systeme (Gesundheit, Bildung, Wirtschaft)",
      "Politische Anerkennung und Unterstützung",
      "Akademische Forschung und Weiterentwicklung",
      "Generationenübergreifende Weitergabe",
      "Globale Präsenz der Werte",
    ],
  },
];

function Umsetzung() {
  return (
    <div className="relative">
      <section className="relative px-6 pt-24 pb-16 text-center">
        <Reveal>
          <div className="font-ceremonial mb-4 text-xs text-gold">Teil III & IV</div>
          <h1 className="font-display text-5xl font-medium leading-[1.05] md:text-7xl">
            Die <em className="gold-shimmer">Verwirklichung</em>
          </h1>
          <div className="gold-rule mx-auto my-10 max-w-md" />
          <p className="mx-auto max-w-3xl font-display text-xl italic text-foreground/80 md:text-2xl">
            ShineHealthCare ist nicht nur eine Geschäftsidee oder ein technisches
            Projekt. Es ist die erste konkrete Manifestation der Präventions-Ehre
            in den weltweiten Mechanismen.
          </p>
        </Reveal>
      </section>

      {/* GRUNDPRINZIP — mirrored */}
      <section className="relative px-6 py-20">
        <div className="mx-auto max-w-5xl">
          <Reveal>
            <h2 className="mb-12 text-center font-display text-3xl font-medium md:text-4xl">
              Das Grundprinzip — die radikale Umkehrung
            </h2>
          </Reveal>
          <RevealStagger className="space-y-4">
            {NICHT_SONDERN.map(([n, s], i) => (
              <RevealItem key={i}>
                <div className="grid items-stretch gap-4 md:grid-cols-2">
                  <div className="rounded-md border border-border/30 bg-midnight/60 p-6 font-display text-lg italic leading-relaxed text-foreground/55">
                    {n}
                  </div>
                  <div className="rounded-md border border-gold/40 bg-gradient-to-br from-purple-deep/40 to-midnight p-6 font-display text-lg leading-relaxed text-foreground">
                    <span className="text-gold">{s}</span>
                  </div>
                </div>
              </RevealItem>
            ))}
          </RevealStagger>
        </div>
      </section>

      {/* DREI EBENEN */}
      <section className="relative bg-midnight/50 px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <Reveal>
            <h2 className="mb-12 text-center font-display text-4xl font-medium md:text-5xl">
              Die drei Ebenen
            </h2>
          </Reveal>
          <RevealStagger className="grid gap-6 md:grid-cols-3">
            {EBENEN.map((e, i) => (
              <RevealItem key={i}>
                <div className="royal-card ornate-frame h-full rounded-md p-8">
                  <div className="font-ceremonial mb-3 text-xs text-gold">
                    Ebene {i + 1}
                  </div>
                  <h3 className="mb-6 font-display text-2xl font-semibold">
                    {e.t}
                  </h3>
                  <ul className="space-y-3 font-display text-base text-foreground/85">
                    {e.items.map((x) => (
                      <li key={x} className="flex gap-3">
                        <span className="mt-2 block h-px w-4 flex-shrink-0 bg-gold/60" />
                        <span>{x}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </RevealItem>
            ))}
          </RevealStagger>
        </div>
      </section>

      {/* TECHNOLOGIE */}
      <section className="relative px-6 py-24">
        <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-2">
          <Reveal>
            <div className="font-ceremonial mb-3 text-xs text-gold">
              Werkzeug der Heilung
            </div>
            <h2 className="font-display text-4xl font-medium leading-tight md:text-5xl">
              Technologie nicht als Selbstzweck
            </h2>
            <p className="mt-6 font-display text-lg leading-relaxed text-foreground/85 md:text-xl">
              ShineHealthCare nutzt modernste Technologie nicht als Selbstzweck,
              sondern als <span className="text-gold">Werkzeug der Heilung</span>.
              Die Konzepte gehören der Welt, nicht einem Unternehmen.
            </p>
          </Reveal>
          <RevealStagger className="grid gap-4">
            {[
              ["Agentic Infrastructure", "Intelligente Systeme, die präventiv handeln."],
              ["RAG — Retrieval-Augmented Generation", "Wissensarchitektur für heilsame Entscheidungen."],
              ["Dezentrale Netzwerke", "Autonomie und Transparenz statt zentraler Kontrolle."],
              ["Open Source", "Die Konzepte gehören der Welt, nicht einem Unternehmen."],
            ].map(([t, d]) => (
              <RevealItem key={t}>
                <div className="royal-card rounded-md p-6">
                  <div className="font-display text-xl font-semibold text-gold">
                    {t}
                  </div>
                  <p className="mt-2 font-display text-base text-foreground/80">
                    {d}
                  </p>
                </div>
              </RevealItem>
            ))}
          </RevealStagger>
        </div>
      </section>

      {/* FUTURE BACK */}
      <section className="relative bg-gradient-to-b from-transparent via-purple-deep/20 to-transparent px-6 py-28">
        <div className="mx-auto max-w-5xl text-center">
          <Reveal>
            <div className="font-ceremonial mb-4 text-xs text-gold">Kapitel 8</div>
            <h2 className="font-display text-4xl font-medium md:text-5xl">
              Future Back 2 Future 4
            </h2>
            <p className="mx-auto mt-4 max-w-3xl font-display text-lg italic text-foreground/75 md:text-xl">
              Die Planung beginnt nicht bei den Problemen der Gegenwart, sondern
              bei der bereits geheilten Zukunft.
            </p>
            <div className="gold-rule mx-auto my-10 max-w-xs" />
          </Reveal>

          <RevealStagger className="grid gap-6 md:grid-cols-4">
            {[
              ["Future 4", "Die geheilte Welt — Frieden, Freiheit, Vergebung, Hoffnung, Nächstenliebe sind selbstverständlich."],
              ["Future 3", "Mittelfristig — die Strukturen sind verankert, die Bewegung trägt sich selbst."],
              ["Future 2", "Kurzfristig — Pilotprojekte zeigen messbare Heilung, Multiplikatoren wirken."],
              ["Future 1", "Heute — die ersten Schritte: Versammlung, Co-Creation, Einpflegung."],
            ].map(([t, d], i) => (
              <RevealItem key={t}>
                <div className="royal-card ornate-frame h-full rounded-md p-6 text-left">
                  <div className="font-ceremonial text-xs text-gold">
                    Stufe {4 - i}
                  </div>
                  <h3 className="my-2 font-display text-2xl font-semibold text-foreground">
                    {t}
                  </h3>
                  <p className="font-display text-sm leading-relaxed text-foreground/80">
                    {d}
                  </p>
                </div>
              </RevealItem>
            ))}
          </RevealStagger>

          <Reveal delay={0.3}>
            <p className="mx-auto mt-12 max-w-3xl font-display text-xl italic text-foreground/85 md:text-2xl">
              Jede Handlung heute ist somit ein notwendiger Schritt, um die
              bereits existierende Vision der Freiheit{" "}
              <span className="text-gold">physisch zu manifestieren</span>.
            </p>
          </Reveal>
        </div>
      </section>

      {/* PHASEN — timeline */}
      <section className="relative px-6 py-28">
        <div className="mx-auto max-w-5xl">
          <Reveal>
            <h2 className="mb-12 text-center font-display text-4xl font-medium md:text-5xl">
              Die praktischen Schritte
            </h2>
          </Reveal>
          <div className="relative">
            <div className="absolute left-[19px] top-2 bottom-2 w-px bg-gradient-to-b from-gold/0 via-gold/50 to-gold/0 md:left-1/2" />
            <RevealStagger className="space-y-12">
              {PHASEN.map((p, i) => (
                <RevealItem key={i}>
                  <div className="relative grid gap-6 md:grid-cols-2 md:gap-12">
                    <div
                      className={`relative pl-12 md:pl-0 ${
                        i % 2 === 0 ? "md:text-right md:pr-12" : "md:order-2 md:pl-12"
                      }`}
                    >
                      <div
                        className="absolute h-3 w-3 rounded-full bg-gold left-[14px] top-2 md:left-auto md:right-auto"
                        style={{
                          left: i % 2 === 0 ? undefined : "-7px",
                          right: i % 2 === 0 ? "-7px" : undefined,
                          boxShadow: "0 0 16px var(--gold)",
                        }}
                      />
                      <div className="font-ceremonial text-xs text-gold">
                        {p.z}
                      </div>
                      <h3 className="mt-1 font-display text-2xl font-semibold md:text-3xl">
                        {p.t}
                      </h3>
                      <p className="mt-2 font-display text-base italic text-foreground/75">
                        {p.g}
                      </p>
                    </div>
                    <div className={i % 2 === 0 ? "" : "md:order-1"}>
                      <ul className="space-y-2 font-display text-base text-foreground/85">
                        {p.a.map((x) => (
                          <li key={x} className="flex gap-3">
                            <span className="mt-2 block h-px w-4 flex-shrink-0 bg-gold/60" />
                            <span>{x}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </RevealItem>
              ))}
            </RevealStagger>
          </div>
        </div>
      </section>
    </div>
  );
}
