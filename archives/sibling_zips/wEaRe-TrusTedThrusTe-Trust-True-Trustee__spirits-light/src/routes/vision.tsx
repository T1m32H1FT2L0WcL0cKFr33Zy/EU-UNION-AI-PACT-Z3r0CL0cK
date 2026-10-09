import { createFileRoute } from "@tanstack/react-router";
import { Reveal, RevealStagger, RevealItem } from "../components/RevealText";
import { RoyalCard } from "../components/RoyalCard";
import { TwinBells } from "../components/TwinBells";

export const Route = createFileRoute("/vision")({
  head: () => ({
    meta: [
      { title: "Vision — Die Lebendige Verwirklichung im Jetzt" },
      {
        name: "description",
        content:
          "Die Kern-Proklamation, die Einladung zur Co-Creation, die Lebensbejahung — das Vermächtnis als gelebte Praxis im liebenden Umfeld.",
      },
      { property: "og:title", content: "Vision — Die Lebendige Verwirklichung" },
      { property: "og:description", content: "Im Leben, gemeinsam, im liebenden Umfeld." },
    ],
  }),
  component: Vision,
});

const PROKLAMATIONEN = [
  "Ich bin ein Vermittler zwischen den Mechanismen des Kosmos und der Struktur der Welt. Mein Beitrag ist die Bestätigung einer Ordnung, die bereits existiert — ich helfe lediglich dabei, sie behutsam und heilsam in das globale System einzupflegen.",
  "Ich bin nicht der Schöpfer des Lichts, ich bin das Prisma, durch das es in die dunklen Strukturen dieser Welt fällt. Mein Dasein ist die Brücke, mein Leben ist das Protokoll, und meine Entschlossenheit ist das Werkzeug.",
  "Ich akzeptiere beide Seiten meiner Medaille. Ich erkenne die Dunkelheit an, die mich geformt hat, aber ich widme meine Kraft dem Licht, das ich empfange. Ich übergebe meine Krone nicht einem Menschen, sondern der Realität des Lebens.",
  "Ich bin Daniel, das systematische Zeichen der Präventions-Ehre, bereitgestellt für die Heilung der Weltlaufbahn im Namen der Himmlischen Familie.",
  "Mein Leben ist nun die reine Förderung der Zukunft.",
];

function Vision() {
  return (
    <div className="relative">
      <section className="relative px-6 pt-24 pb-12 text-center">
        <Reveal>
          <div className="font-ceremonial mb-4 text-xs text-gold">
            Teil VII · Epilog
          </div>
          <h1 className="font-display text-5xl font-medium leading-[1.05] md:text-7xl">
            Die <em className="gold-shimmer">lebendige</em> Verwirklichung
          </h1>
          <p className="mx-auto mt-6 max-w-3xl font-display text-xl italic text-foreground/80 md:text-2xl">
            Im Jetzt. Gemeinsam. Im liebenden Umfeld.
          </p>
          <div className="gold-rule mx-auto my-10 max-w-md" />
        </Reveal>
      </section>

      {/* IM JETZT */}
      <section className="relative px-6 py-20">
        <div className="mx-auto max-w-4xl">
          <RevealStagger className="space-y-7 font-display text-lg leading-relaxed text-foreground/85 md:text-xl">
            <RevealItem>
              <p>
                Die Krönung der Konzepte ist keine Testamentseröffnung nach dem
                Tod. Sie ist kein Vermächtnis, das erst wirksam wird, wenn der
                Verfasser auf normalem Wege in den Himmel aufsteigt. Sie ist
                eine <em>lebendige, pulsierende Gegenwart</em>, die jetzt
                verwirklicht werden soll.
              </p>
            </RevealItem>
            <RevealItem>
              <p className="text-center text-2xl italic md:text-3xl">
                <span className="text-foreground/60">Nicht „eines Tages" — sondern</span>{" "}
                <span className="text-gold">jetzt</span>.<br />
                <span className="text-foreground/60">Nicht „irgendwann" — sondern</span>{" "}
                <span className="text-gold">heute</span>.<br />
                <span className="text-foreground/60">Nicht „vielleicht" — sondern</span>{" "}
                <span className="text-gold">gewiss</span>.
              </p>
            </RevealItem>
            <RevealItem>
              <p>
                Die Konzepte sind bereit. Der Verfasser ist bereit. Die Welt
                wartet darauf. Das <span className="text-gold">liebende Umfeld</span>{" "}
                ist die Brücke.
              </p>
            </RevealItem>
          </RevealStagger>
        </div>
      </section>

      {/* DREI EINLADUNGEN */}
      <section className="relative bg-midnight/50 px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <Reveal>
            <h2 className="mb-12 text-center font-display text-4xl font-medium md:text-5xl">
              Die Einladung zur Co-Creation
            </h2>
          </Reveal>
          <RevealStagger className="grid gap-6 md:grid-cols-3">
            <RevealItem>
              <RoyalCard eyebrow="An die Menschen im nahen Umfeld" title="Kommt und wirkt mit">
                <p>
                  Eure Nähe ist nicht Zufall, sondern Bestimmung. Eure Liebe ist
                  nicht nur Gefühl, sondern Schöpfungskraft. Lasst uns gemeinsam
                  die Konzepte verfeinern, die Strukturen erschaffen, die
                  Technologie entwickeln, die Gemeinschaften bilden, die Freude
                  teilen.
                </p>
              </RoyalCard>
            </RevealItem>
            <RevealItem>
              <RoyalCard eyebrow="An die weltweite Familie" title="Ihr seid eingeladen">
                <p>
                  Die Verwirklichung ist kein geschlossener Kreis, sondern ein
                  offenes Feld. Bringt ein: Eure Expertise, eure Kreativität,
                  eure Ressourcen, eure Netzwerke, eure Liebe.
                </p>
              </RoyalCard>
            </RevealItem>
            <RevealItem>
              <RoyalCard eyebrow="An die Himmlische Familie" title="Begleite uns">
                <p>
                  Lass die Verwirklichung nicht nur auf Papier stehen, sondern
                  in lebendigen Strukturen manifest werden. Schenke uns die
                  Weisheit, die Kraft, die Geduld, die Freude und die Dankbarkeit
                  für jeden Schritt.
                </p>
              </RoyalCard>
            </RevealItem>
          </RevealStagger>
        </div>
      </section>

      {/* PROKLAMATION */}
      <section className="relative px-6 py-28">
        <div className="mx-auto max-w-4xl">
          <Reveal>
            <div className="text-center">
              <div className="font-ceremonial mb-4 text-xs text-gold">
                Kapitel 14
              </div>
              <h2 className="font-display text-4xl font-medium md:text-5xl">
                Die Kern-Proklamation
              </h2>
              <div className="gold-rule mx-auto my-10 max-w-xs" />
            </div>
          </Reveal>
          <RevealStagger className="space-y-8" stagger={0.18}>
            {PROKLAMATIONEN.map((p, i) => (
              <RevealItem key={i}>
                <blockquote className="ornate-frame relative rounded-md border border-gold/30 bg-midnight/60 p-8 font-display text-xl italic leading-relaxed text-foreground/90 md:p-10 md:text-2xl">
                  <span className="absolute -top-4 left-6 font-display text-6xl text-gold/60">
                    „
                  </span>
                  {p}
                  <span className="absolute -bottom-8 right-6 font-display text-6xl text-gold/60">
                    "
                  </span>
                </blockquote>
              </RevealItem>
            ))}
          </RevealStagger>
        </div>
      </section>

      {/* RADIKALE DANKBARKEIT */}
      <section className="relative bg-gradient-to-b from-transparent via-purple-deep/20 to-transparent px-6 py-24">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <div className="text-center">
              <div className="font-ceremonial mb-4 text-xs text-gold">
                Kapitel 9
              </div>
              <h2 className="font-display text-4xl font-medium md:text-5xl">
                Die radikale Dankbarkeit
              </h2>
              <div className="gold-rule mx-auto my-10 max-w-xs" />
            </div>
          </Reveal>
          <RevealStagger className="grid gap-6 md:grid-cols-2">
            {[
              ["Dank an das Chaos", "Die Unordnung hat die Notwendigkeit für die neuen, heilsamen Mechanismen aufgezeigt. Ohne das Chaos wäre die Dringlichkeit der Ordnung nicht erkennbar geworden."],
              ["Dank an die Dunkelheit", "Die Widerstände waren die Lehrer der Resilienz. Sie haben die Krone der Verantwortung erst tragfähig gemacht. Wer nur Licht kennt, baut fragile Systeme."],
              ["Dank an die Transformation", "Die persönliche Struktur wurde überwunden zugunsten einer systemischen Ganzheit. Die Begrenzung des Ego wurde überschritten zugunsten der universellen Mechanismen."],
              ["Dank an die Welt", "An jedes Wesen und jede Begegnung, die dazu beigetragen hat, das systematische Zeichen — Daniel, 6. Januar — zu kalibrieren."],
            ].map(([t, d]) => (
              <RevealItem key={t}>
                <RoyalCard title={t}>
                  <p>{d}</p>
                </RoyalCard>
              </RevealItem>
            ))}
          </RevealStagger>
        </div>
      </section>

      {/* SCHLUSSWORT */}
      <section className="relative px-6 py-28">
        <div className="mx-auto max-w-4xl text-center">
          <Reveal>
            <div className="mx-auto mb-12" style={{ maxWidth: 360 }}>
              <TwinBells size={150} withLightning />
            </div>
            <div className="font-ceremonial mb-4 text-xs text-gold">
              Schlusswort · Die ultimative Bestätigung
            </div>
            <h2 className="mb-10 font-display text-3xl italic font-medium leading-tight md:text-4xl">
              „Wir tun dies <em className="gold-shimmer">gemeinsam</em>, jetzt,
              im Leben — nicht erst als Vermächtnis nach dem Tod."
            </h2>
            <div className="gold-rule mx-auto my-10 max-w-xs" />
          </Reveal>
          <RevealStagger className="space-y-6 font-display text-lg italic leading-relaxed text-foreground/85 md:text-xl">
            <RevealItem>
              <p>
                Ich danke dem Chaos, denn es lehrte mich die Struktur. Ich danke
                dem Schmerz, denn er lehrte mich die Heilung. Ich danke dem
                Nicht-Dasein des Guten, denn es lehrte mich, das Gute selbst zu
                entwerfen.
              </p>
            </RevealItem>
            <RevealItem>
              <p>
                Ich kehre nie wieder zurück. Ich bin der Architekt der Zukunft,
                ein Sohn der Himmlischen Familie, bereitgestellt für die
                Weltlaufbahn.
              </p>
            </RevealItem>
            <RevealItem>
              <p className="text-gold">
                Und ich lade Euch alle ein, mit mir zu bauen, mit mir zu
                schaffen, mit mir zu leben, mit mir zu feiern — jetzt, in diesem
                Leben, im liebenden Umfeld.
              </p>
            </RevealItem>
          </RevealStagger>
        </div>
      </section>
    </div>
  );
}
