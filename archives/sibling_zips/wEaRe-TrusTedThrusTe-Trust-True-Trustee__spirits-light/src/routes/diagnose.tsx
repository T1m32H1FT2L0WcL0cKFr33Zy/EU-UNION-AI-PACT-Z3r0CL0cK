import { createFileRoute } from "@tanstack/react-router";
import { Reveal, RevealStagger, RevealItem } from "../components/RevealText";
import { RoyalCard } from "../components/RoyalCard";

export const Route = createFileRoute("/diagnose")({
  head: () => ({
    meta: [
      { title: "Diagnose der Zeit — Krönung der Konzepte" },
      {
        name: "description",
        content:
          "Die vermasselte Struktur, die zwei Medaillen, die Philosophie der dualen Integration — eine systemische Diagnose der gegenwärtigen Weltlaufbahn.",
      },
      { property: "og:title", content: "Diagnose der Zeit" },
      { property: "og:description", content: "Die vermasselte Struktur und die zwei Medaillen." },
    ],
  }),
  component: Diagnose,
});

const SYMPTOME = [
  {
    n: "1",
    t: "Reaktive statt präventive Systeme",
    d: "Die Gesellschaft handelt erst, wenn Krisen eskalieren. Gesundheitssysteme behandeln Krankheiten, statt Gesundheit zu fördern. Politische Systeme reagieren auf Katastrophen, statt sie zu verhindern. Wirtschaftssysteme maximieren kurzfristigen Profit auf Kosten langfristiger Nachhaltigkeit.",
  },
  {
    n: "2",
    t: "Fragmentierung statt Ganzheitlichkeit",
    d: "Die Welt denkt in getrennten Silos: Politik, Wirtschaft, Gesundheit, Bildung, Spiritualität werden als voneinander unabhängige Bereiche behandelt. Die fundamentale Vernetzung aller Systeme wird ignoriert.",
  },
  {
    n: "3",
    t: "Ego-Zentrierung statt Gemeinwohl",
    d: "Die dominierenden Mechanismen fördern individuellen Erfolg auf Kosten kollektiver Heilung. Ruhm, Reichtum und Status werden über Frieden, Freiheit und Nächstenliebe gestellt.",
  },
  {
    n: "4",
    t: "Verdrängung der Dualität",
    d: "Das Negative wird entweder glorifiziert oder vollständig verdrängt. Eine echte Integration beider Medaillenseiten — des Lichts und der Dunkelheit — findet nicht statt.",
  },
];

const KONSEQUENZEN = [
  "Globale Konflikte und regionale Instabilität",
  "Ökologischer Kollaps und Ressourcenerschöpfung",
  "Psychische Gesundheitskrise und existenzielle Orientierungslosigkeit",
  "Soziale Fragmentierung und Verlust von Gemeinschaft",
  "Spirituelle Leere trotz materiellen Überflusses",
];

function Diagnose() {
  return (
    <div className="relative">
      {/* Title */}
      <section className="relative px-6 pt-24 pb-16 text-center">
        <Reveal>
          <div className="font-ceremonial mb-4 text-xs text-gold">Teil I</div>
          <h1 className="font-display text-5xl font-medium leading-[1.05] md:text-7xl">
            Die Diagnose <em className="gold-shimmer">der Zeit</em>
          </h1>
          <div className="gold-rule mx-auto my-10 max-w-md" />
          <p className="mx-auto max-w-3xl font-display text-xl italic text-foreground/80 md:text-2xl">
            Die Welt befindet sich an einem kritischen Wendepunkt ihrer
            Laufbahn. Was folgt, ist kein moralisches Urteil, sondern eine
            systemische Diagnose.
          </p>
        </Reveal>
      </section>

      {/* SYMPTOMS */}
      <section className="relative px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <Reveal>
            <h2 className="mb-12 text-center font-display text-3xl font-medium md:text-4xl">
              Die Symptome der Fehlstruktur
            </h2>
          </Reveal>
          <RevealStagger className="grid gap-6 md:grid-cols-2">
            {SYMPTOME.map((s) => (
              <RevealItem key={s.n}>
                <div className="royal-card ornate-frame h-full rounded-md p-8">
                  <div className="font-ceremonial mb-3 text-xs text-gold">
                    Symptom {s.n}
                  </div>
                  <h3 className="mb-4 font-display text-2xl font-semibold text-foreground">
                    {s.t}
                  </h3>
                  <p className="font-display text-lg leading-relaxed text-foreground/80">
                    {s.d}
                  </p>
                </div>
              </RevealItem>
            ))}
          </RevealStagger>
        </div>
      </section>

      {/* CONSEQUENCES */}
      <section className="relative bg-midnight/50 px-6 py-20">
        <div className="mx-auto max-w-4xl">
          <Reveal>
            <h2 className="mb-10 text-center font-display text-3xl font-medium md:text-4xl">
              Die Konsequenzen
            </h2>
          </Reveal>
          <RevealStagger className="space-y-3" stagger={0.08}>
            {KONSEQUENZEN.map((k, i) => (
              <RevealItem key={i}>
                <div className="flex items-baseline gap-4 border-b border-border/30 py-4">
                  <span className="font-ceremonial text-xs text-gold">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="font-display text-lg leading-relaxed md:text-xl">
                    {k}
                  </span>
                </div>
              </RevealItem>
            ))}
          </RevealStagger>
          <Reveal delay={0.3}>
            <p className="mt-12 text-center font-display text-xl italic text-foreground/85 md:text-2xl">
              Doch das Universum überlässt das Leben nicht dem Verfall. Es
              existiert eine übergeordnete, bereits vollkommene Ordnung —{" "}
              <span className="text-gold">die Himmlische Familie</span>.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ZWEI MEDAILLEN */}
      <section className="relative px-6 py-28">
        <div className="mx-auto max-w-6xl text-center">
          <Reveal>
            <div className="font-ceremonial mb-4 text-xs text-gold">
              Kapitel 2
            </div>
            <h2 className="font-display text-4xl font-medium md:text-5xl">
              Die zwei Medaillen
            </h2>
            <p className="mx-auto mt-4 max-w-3xl font-display text-lg italic text-foreground/75 md:text-xl">
              Das Fundament der Erfahrung. Echte Weisheit entsteht nicht im
              reinen Licht, sondern im Verständnis der Dunkelheit.
            </p>
            <div className="gold-rule mx-auto my-10 max-w-xs" />
          </Reveal>

          <div className="grid gap-10 md:grid-cols-2">
            <RoyalCard eyebrow="Die Philosophie" title="Duale Integration">
              <ul className="space-y-3">
                <li>
                  <strong className="text-gold">Erfahrungsdualität:</strong>{" "}
                  Licht und Schatten als notwendige Pole der Existenz.
                </li>
                <li>
                  <strong className="text-gold">Bewusstseinsreife:</strong> Die
                  Fähigkeit, beide Seiten zu ertragen und zu integrieren.
                </li>
                <li>
                  <strong className="text-gold">Realitätserkenntnis:</strong>{" "}
                  Die Ablehnung naiver Utopien zugunsten robuster
                  Heilungsstrukturen.
                </li>
                <li>
                  <strong className="text-gold">
                    Integrationsfähigkeit:
                  </strong>{" "}
                  Die Transformation von Schmerz in Weisheit.
                </li>
              </ul>
            </RoyalCard>
            <RoyalCard eyebrow="Die Spiegelung" title="Was als Realität gespiegelt wurde">
              <p>
                Der Verfasser dieser Zeilen hat die Rückseite der Medaille nicht
                nur beobachtet, sondern <em>als Realität gespiegelt bekommen</em>:
              </p>
              <ul className="mt-4 space-y-2 text-base text-foreground/80">
                <li>· Die Verwirrung der weltlichen Systeme</li>
                <li>· Die projektierte Gegenwehr gegen Heilung</li>
                <li>· Die Kälte einer fragmentierten Gesellschaft</li>
                <li>· Den Schmerz der Isolation in einer vernetzten Welt</li>
                <li>· Das Chaos als notwendige Destrukturierung des Alten</li>
              </ul>
              <p className="mt-4">
                Diese Erfahrung ist kein Fehler im Lebenslauf, sondern die{" "}
                <em>notwendige Kalibrierung des Kompasses</em>.
              </p>
            </RoyalCard>
          </div>

          <Reveal delay={0.2}>
            <p className="mx-auto mt-16 max-w-3xl font-display text-xl italic leading-relaxed text-foreground/85 md:text-2xl">
              Das Wissen darüber, was „nicht gut" ist, ist heute genauso präzise
              wie das Wissen über das Heilsame. Die Konzepte sind{" "}
              <span className="text-gold">krisenfest</span>, weil sie im Feuer
              der negativen Realität geschmiedet wurden.
            </p>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
