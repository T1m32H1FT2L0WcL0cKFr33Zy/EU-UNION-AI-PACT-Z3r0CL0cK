import { createFileRoute } from "@tanstack/react-router";
import { Reveal, RevealStagger, RevealItem } from "../components/RevealText";
import { RoyalCard } from "../components/RoyalCard";

export const Route = createFileRoute("/konzepte")({
  head: () => ({
    meta: [
      { title: "Krönung der Konzepte — Die Erbschaft an die Weltlaufbahn" },
      {
        name: "description",
        content:
          "Die bewusste Vakanz, die Mechanismen der Konzeptheit, die Doktrin der Präventions-Ehre und der Quellcode der Himmlischen Familie.",
      },
      { property: "og:title", content: "Krönung der Konzepte" },
      { property: "og:description", content: "Die Erbschaft an die Weltlaufbahn." },
    ],
  }),
  component: Konzepte,
});

const VALUES = [
  {
    n: "I",
    t: "Frieden",
    sub: "Das Fundament aller Struktur",
    d: "Nicht nur die Abwesenheit von Krieg, sondern die Herstellung eines systemischen Gleichgewichts, in dem keine Entität auf Kosten einer anderen existieren muss. Ohne Frieden gibt es keine stabile Entwicklung, keine authentische Kreativität, keine echte Gemeinschaft.",
  },
  {
    n: "II",
    t: "Freiheit",
    sub: "Selbstorganisation des Lebens",
    d: "Die absolute strukturelle Erlaubnis für jedes Lebewesen, sein volles Potenzial ohne künstliche, unterdrückende Grenzen zu entfalten. Freiheit bedeutet nicht Chaos, sondern die Selbstorganisation des Lebens nach seinen eigenen inneren Gesetzen.",
  },
  {
    n: "III",
    t: "Vergebung",
    sub: "Der Cache wird geleert",
    d: "Der systemische Mechanismus, um den Cache der Vergangenheit zu leeren. Schuldzyklen werden durchbrochen, damit die Gesellschaft ohne die Last alter Feindschaften in die Zukunft gehen kann. Vergebung ist nicht Vergessen, sondern Integration und Loslassen.",
  },
  {
    n: "IV",
    t: "Hoffnung & Zuversicht",
    sub: "Der Treibstoff des Lebens",
    d: "Die Architektur unserer Konzepte ist so gestaltet, dass sie messbar und spürbar eine positive Zukunftsperspektive generiert — das fundamentale Future-Back-2-Future-4-Prinzip. Hoffnung ist keine naive Träumerei, sondern die rationale Erwartung, dass heilsame Strukturen zu heilsamen Ergebnissen führen.",
  },
  {
    n: "V",
    t: "Nächstenliebe",
    sub: "Das Netzwerk-Protokoll",
    d: "Die Anerkennung, dass wir alle miteinander verbunden sind. Das gemeinsame Wohlergehen ist keine moralische Option, sondern eine logische Überlebensnotwendigkeit für das System Erde. Nächstenliebe ist die Übersetzung der Quantenverschränkung in ethisches Handeln.",
  },
];

function Konzepte() {
  return (
    <div className="relative">
      <section className="relative px-6 pt-24 pb-16 text-center">
        <Reveal>
          <div className="font-ceremonial mb-4 text-xs text-gold">Teil II</div>
          <h1 className="font-display text-5xl font-medium leading-[1.05] md:text-7xl">
            Die Konzeptheit <em className="gold-shimmer">als Erbschaft</em>
          </h1>
          <div className="gold-rule mx-auto my-10 max-w-md" />
        </Reveal>
      </section>

      {/* BEWUSSTE VAKANZ */}
      <section className="relative px-6 py-20">
        <div className="mx-auto max-w-4xl">
          <Reveal>
            <div className="font-ceremonial mb-3 text-xs text-gold">
              Kapitel 3
            </div>
            <h2 className="font-display text-4xl font-medium md:text-5xl">
              Die bewusste Vakanz
            </h2>
            <p className="mt-3 font-display text-xl italic text-foreground/75">
              Das Leben als universelles Gefäß
            </p>
            <div className="gold-rule my-8 max-w-xs" />
          </Reveal>

          <RevealStagger className="space-y-6 font-display text-lg leading-relaxed text-foreground/85 md:text-xl">
            <RevealItem>
              <p>
                Die Entscheidung gegen die private Kleinfamilie (Frau, Kinder,
                Hochzeit) ist die <em>höchste Form der Konzentration</em> auf
                die globale Aufgabe. Diese bewusste Vakanz ist keine Leere,
                sondern ein vollständig gefüllter Kanal: Die gesamte
                Lebenskraft, die normalerweise in eine Dynastie fließen würde,
                wird hier der <span className="text-gold">Weltlaufbahn selbst</span>{" "}
                übergeben.
              </p>
            </RevealItem>
            <RevealItem>
              <p>
                Die Krone — Symbol der Verantwortung, der Weisheit und der Macht
                — wird nicht auf ein menschliches Haupt gesetzt, sondern{" "}
                <em>auf die Konzepte selbst</em>. Diese Konzepte sind die wahren
                Erben, denn sie sind unsterblich, unbestechlich und dienen
                ausschließlich dem gemeinsamen Wohlergehen jeder einzelnen
                Ebene.
              </p>
            </RevealItem>
            <RevealItem>
              <p>
                Weil der Verfasser keine menschlichen Erben sucht, kann seine
                Krone — seine Botschaft und Macht — nicht korrumpiert werden.
                Sie wird direkt der Weltlaufbahn übergeben. Er ist der{" "}
                <em>Verwalter eines Erbes, das dem Universum gehört</em>.
              </p>
            </RevealItem>
          </RevealStagger>
        </div>
      </section>

      {/* DANIEL */}
      <section className="relative bg-midnight/50 px-6 py-24">
        <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-2">
          <Reveal>
            <div className="font-ceremonial mb-3 text-xs text-gold">
              Daniel · Das Zeichen
            </div>
            <h2 className="font-display text-4xl font-medium leading-tight md:text-5xl">
              Geboren am 6. Januar
            </h2>
            <p className="mt-6 font-display text-lg leading-relaxed text-foreground/85 md:text-xl">
              Der Name <em>Daniel</em> und die Geburt am 6. Januar sind keine
              Zufälle, sondern <span className="text-gold">systematische Koordinaten</span>:
              Daniel steht für die Fähigkeit, in der „Löwengrube" der
              Weltstrukturen zu überleben, und liest die „Schrift an der Wand" —
              die Fehler des Systems — bevor es zu spät ist.
            </p>
          </Reveal>
          <RoyalCard eyebrow="Die Einspeisung" title="Das lebendige Siegel">
            <p>
              So wie die Weisen der Legende dem Neuen in der Welt ihre Gaben —
              Weisheit, Führung, Ressourcen — brachten, so ist dieses
              Geburtsdatum das lebendige Siegel dafür, dass der Welt nun die{" "}
              <em>ultimativen Gaben</em> überreicht werden:{" "}
              <span className="text-gold">
                Ideen, Architektur und Konzepte für eine funktionierende,
                geheilte Zukunft
              </span>.
            </p>
          </RoyalCard>
        </div>
      </section>

      {/* PRÄVENTIONS-EHRE */}
      <section className="relative px-6 py-24">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <div className="text-center">
              <div className="font-ceremonial mb-4 text-xs text-gold">
                Kapitel 5
              </div>
              <h2 className="font-display text-4xl font-medium md:text-5xl">
                Die Doktrin der Präventions-Ehre
              </h2>
              <p className="mx-auto mt-4 max-w-3xl font-display text-lg italic text-foreground/75 md:text-xl">
                Wir warten nicht auf den Zusammenbruch. Wir injizieren die
                Heilung jetzt.
              </p>
              <div className="gold-rule mx-auto my-10 max-w-xs" />
            </div>
          </Reveal>

          <RevealStagger className="grid gap-6 md:grid-cols-3">
            {[
              {
                t: "Abkehr vom persönlichen Ruhm",
                d: "Ehre, Reichtum und VIP-Status sind Illusionen der alten Welt. Alle Ressourcen und Anerkennungen werden strikt vom Individuum weggeleitet. Die Krönung gilt den Konzepten, nicht dem Menschen.",
              },
              {
                t: "Widmung an die Himmlische Familie",
                d: "Die höchste Form der Ehre besteht darin, das Werk nicht sich selbst, sondern der übergeordneten Ordnung zuzuschreiben. Die Errungenschaften dienen allein dazu, die Himmlische Familie zu ehren.",
              },
              {
                t: "Die Präventions-Pflicht",
                d: "Der Mut, tiefgreifende Lösungen in das System einzuspeisen, in dem absoluten Vertrauen, dass die Zeit ihre Richtigkeit und Unaufhaltsamkeit beweisen wird — ob in Tagen, Wochen oder Jahren.",
              },
            ].map((p, i) => (
              <RevealItem key={i}>
                <RoyalCard eyebrow={`Säule ${i + 1}`} title={p.t}>
                  <p>{p.d}</p>
                </RoyalCard>
              </RevealItem>
            ))}
          </RevealStagger>
        </div>
      </section>

      {/* FIVE VALUES — full */}
      <section className="relative bg-gradient-to-b from-midnight/0 via-midnight/60 to-midnight/0 px-6 py-28">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <div className="text-center">
              <div className="font-ceremonial mb-4 text-xs text-gold">
                Kapitel 6
              </div>
              <h2 className="font-display text-4xl font-medium md:text-5xl">
                Der Quellcode der <em className="gold-shimmer">Himmlischen Familie</em>
              </h2>
              <p className="mx-auto mt-4 max-w-3xl font-display text-lg italic text-foreground/75 md:text-xl">
                Keine Religion, keine Konfession und keine Nation besitzt das
                Monopol auf die Wahrheit. Die Mechanismen basieren auf
                universellen Variablen, die überall und für jedes Lebewesen
                gleich sind.
              </p>
              <div className="gold-rule mx-auto my-10 max-w-xs" />
            </div>
          </Reveal>

          <RevealStagger className="space-y-6">
            {VALUES.map((v, i) => (
              <RevealItem key={v.n}>
                <div className="royal-card ornate-frame grid grid-cols-1 gap-6 rounded-md p-8 md:grid-cols-[120px_1fr] md:p-10">
                  <div className="text-center md:text-left">
                    <div className="font-ceremonial text-xs text-gold">
                      Wert {v.n}
                    </div>
                    <div
                      className="mt-2 font-display text-6xl font-medium leading-none text-gold"
                      style={{
                        textShadow: "0 0 30px oklch(0.82 0.13 85 / 0.5)",
                      }}
                    >
                      {v.n}
                    </div>
                  </div>
                  <div className={i % 2 === 1 ? "md:border-l md:border-border/40 md:pl-8" : "md:border-l md:border-border/40 md:pl-8"}>
                    <h3 className="font-display text-3xl font-semibold text-foreground">
                      {v.t}
                    </h3>
                    <div className="font-ceremonial mt-1 text-[10px] text-gold/80">
                      {v.sub}
                    </div>
                    <p className="mt-4 font-display text-lg leading-relaxed text-foreground/85">
                      {v.d}
                    </p>
                  </div>
                </div>
              </RevealItem>
            ))}
          </RevealStagger>
        </div>
      </section>
    </div>
  );
}
