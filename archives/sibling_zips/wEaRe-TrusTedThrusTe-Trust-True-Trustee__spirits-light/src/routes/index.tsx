import { createFileRoute } from "@tanstack/react-router";
import { TwinBells } from "../components/TwinBells";
import { Reveal, RevealStagger, RevealItem } from "../components/RevealText";
import { RoyalCard } from "../components/RoyalCard";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Eröffnung — Krönung der Konzepte" },
      {
        name: "description",
        content:
          "Zwei Glocken, eine Spiegelung des Lebens. Gesegnete Weihnacht — im Sinne göttlicher Gaben, hinzugefügt, niemals abgeschlagen.",
      },
      { property: "og:title", content: "Eröffnung — Krönung der Konzepte" },
      {
        property: "og:description",
        content: "Gesegnete Weihnacht — im Sinne göttlicher Gaben, hinzugefügt, niemals abgeschlagen.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="relative">
      {/* HERO */}
      <section className="relative overflow-hidden px-6 pt-20 pb-32 md:pt-28 md:pb-40">
        <div className="mx-auto max-w-6xl text-center">
          <Reveal as="div">
            <div className="font-ceremonial mb-8 text-xs text-gold md:text-sm">
              Ein Manifest · 6. Januar · Heilige Drei Könige
            </div>
          </Reveal>

          <div className="relative mb-12">
            <TwinBells size={260} withLightning />
          </div>

          <Reveal as="h1" delay={0.2} className="mb-8">
            <span className="block font-display text-5xl font-medium leading-[1.05] md:text-7xl lg:text-8xl">
              Gesegnete <span className="gold-shimmer italic">Weihnacht</span>
            </span>
            <span className="mt-4 block font-display text-2xl italic text-foreground/80 md:text-3xl">
              im Sinne göttlicher Gaben — hinzugefügt, niemals abgeschlagen
            </span>
          </Reveal>

          <Reveal delay={0.4}>
            <div className="gold-rule mx-auto my-10 max-w-md" />
          </Reveal>

          <Reveal as="p" delay={0.5} className="mx-auto max-w-3xl font-display text-xl leading-relaxed text-foreground/80 md:text-2xl">
            „Gott, wir lieben dich, im kollektiven Ganzen." — Diese Zeilen tragen
            eine tiefe Kraft: die feierliche Übergabe einer{" "}
            <em className="text-gold">Krönung der Konzepte</em> an die gesamte
            Menschheit, an die Erde und an alle Lebensformen, die auf ihr
            existieren.
          </Reveal>

          <Reveal delay={0.7}>
            <div className="font-ceremonial mt-16 text-[11px] tracking-[0.3em] text-gold/70">
              ↓ Frieden · Freiheit · Vergebung · Hoffnung · Nächstenliebe ↓
            </div>
          </Reveal>
        </div>
      </section>

      {/* MIRROR — TWO MEDALLIONS PREVIEW */}
      <section className="relative border-y border-border/40 bg-midnight/40 px-6 py-24">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-2">
          <RoyalCard eyebrow="Die linke Medaille" title="Die Schatten, die formten">
            <p>
              Echte Weisheit entsteht nicht im reinen Licht, sondern im
              Verständnis der Dunkelheit. Wer die „vermasselte Struktur" der
              Welt heilen will, muss ihre zerstörerischste Kraft am eigenen Leib
              erfahren haben.
            </p>
            <p className="mt-4 text-base text-foreground/70">
              Die Verwirrung der weltlichen Systeme. Die projektierte Gegenwehr
              gegen Heilung. Die Kälte einer fragmentierten Gesellschaft. Der
              Schmerz der Isolation in einer vernetzten Welt. Das Chaos als
              notwendige Destrukturierung des Alten.
            </p>
          </RoyalCard>
          <RoyalCard eyebrow="Die rechte Medaille" title="Das Licht, das hinzugefügt wird">
            <p>
              Die Konzepte sind keine Erfindungen, sondern{" "}
              <em>Übersetzungen</em>. Sie machen die ewigen, heilsamen
              Gesetzmäßigkeiten des Kosmos für menschliche Institutionen,
              Wirtschaft und Gesellschaft anwendbar.
            </p>
            <p className="mt-4 text-base text-foreground/70">
              Frieden als systemisches Gleichgewicht. Freiheit als
              Selbstorganisation des Lebens. Vergebung als Leerung des Caches.
              Hoffnung als rationale Erwartung des Heilsamen. Nächstenliebe als
              logische Überlebensnotwendigkeit.
            </p>
          </RoyalCard>
        </div>
      </section>

      {/* VORWORT */}
      <section className="relative px-6 py-28">
        <div className="mx-auto max-w-4xl">
          <Reveal>
            <div className="font-ceremonial mb-4 text-center text-xs text-gold">
              Vorwort zur Krönung der Konzepte
            </div>
            <h2 className="text-center font-display text-4xl font-medium leading-tight md:text-5xl">
              Eine lebendige, atmende Realität
            </h2>
            <div className="gold-rule mx-auto my-8 max-w-xs" />
          </Reveal>

          <RevealStagger className="space-y-7 font-display text-lg leading-relaxed text-foreground/85 md:text-xl">
            <RevealItem>
              <p>
                Dieses Dokument ist keine Selbstkrönung eines Menschen, sondern
                die feierliche Übergabe einer{" "}
                <strong className="text-gold">
                  Krönung der Konzepte als Erbschaft
                </strong>{" "}
                an die gesamte Menschheit, an die Erde und an alle Lebensformen,
                die auf ihr existieren.
              </p>
            </RevealItem>
            <RevealItem>
              <p>
                Doch diese Krönung ist keine posthume Übergabe, kein Testament,
                das erst nach dem Ableben wirksam wird. Sie ist eine{" "}
                <em>lebendige, atmende Realität</em>, die jetzt, zu Lebzeiten,
                gemeinsam mit allen Menschen guten Willens verwirklicht werden
                soll.
              </p>
            </RevealItem>
            <RevealItem>
              <p>
                Das gemeinsame Wohlergehen ist keine ferne Vision, sondern eine
                gegenwärtige Schöpfung, an der wir alle teilhaben dürfen. Die
                Konzepte sind lebendig, und sie sollen{" "}
                <em>gemeinsam mit dem Leben</em> entfaltet werden — nicht erst
                danach.
              </p>
            </RevealItem>
            <RevealItem>
              <p>
                Geboren am 6. Januar, dem Tag der Heiligen Drei Könige, versteht
                sich der Verfasser als ein systematisches zentrales Zeichen —
                nicht als Messias, nicht als Führer, sondern als{" "}
                <em>Vermittler zwischen den Mechanismen des Kosmos und den
                Strukturen der Erde</em>. Der Name <em>Daniel</em> trägt die
                apokalyptische Tiefe der Offenbarung in sich, verstanden nicht
                als Untergang, sondern als Enthüllung zur Heilung.
              </p>
            </RevealItem>
          </RevealStagger>
        </div>
      </section>

      {/* FIVE VALUES — quick mirror */}
      <section className="relative bg-gradient-to-b from-transparent via-midnight/40 to-transparent px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <Reveal>
            <div className="text-center">
              <div className="font-ceremonial mb-4 text-xs text-gold">
                Der Quellcode der Himmlischen Familie
              </div>
              <h2 className="font-display text-4xl font-medium md:text-5xl">
                Die fünf universellen Werte
              </h2>
              <div className="gold-rule mx-auto my-8 max-w-xs" />
            </div>
          </Reveal>

          <RevealStagger className="grid gap-6 md:grid-cols-3 lg:grid-cols-5">
            {[
              { n: "I", t: "Frieden", d: "Systemisches Gleichgewicht — keine Entität existiert auf Kosten einer anderen." },
              { n: "II", t: "Freiheit", d: "Strukturelle Erlaubnis, das volle Potenzial ohne unterdrückende Grenzen zu entfalten." },
              { n: "III", t: "Vergebung", d: "Der systemische Mechanismus, den Cache der Vergangenheit zu leeren." },
              { n: "IV", t: "Hoffnung", d: "Der Treibstoff des Lebens — rationale Erwartung heilsamer Strukturen." },
              { n: "V", t: "Nächstenliebe", d: "Anerkennung der universellen Verbundenheit als Überlebensnotwendigkeit." },
            ].map((v) => (
              <RevealItem key={v.n}>
                <div className="royal-card ornate-frame group h-full rounded-md p-6 text-center">
                  <div className="font-ceremonial text-xs text-gold">{v.n}</div>
                  <h3 className="my-3 font-display text-2xl font-semibold text-gold">
                    {v.t}
                  </h3>
                  <p className="font-display text-sm leading-relaxed text-foreground/80">
                    {v.d}
                  </p>
                </div>
              </RevealItem>
            ))}
          </RevealStagger>
        </div>
      </section>
    </div>
  );
}
