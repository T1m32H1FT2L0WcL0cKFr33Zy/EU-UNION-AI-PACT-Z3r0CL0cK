import { createFileRoute } from "@tanstack/react-router";
import { StellarIdentityPortal } from "@/components/stellar-identity-portal";
import { DispatchConsole } from "@/components/dispatch-console";
import pledgeAsset from "@/assets/pledge.pdf.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "StarLightMovemenTz — Globales Bündnis für Menschliche Souveränität & Regeneration" },
      {
        name: "description",
        content:
          "Pledge zum 4. Juli 2026 von Daniel Pohl, Strategic Infrastructure Architect: PNIA, Genesis-Protokoll und das System der Zweiten Chance als globale Daseinsvorsorge.",
      },
      { property: "og:title", content: "Globales Bündnis für Menschliche Souveränität & Regeneration" },
      {
        property: "og:description",
        content:
          "Ein Vertrag für die Zukunft — dem 4. Juli 2026 gewidmet. Operative Integration des Genesis-Protokolls in die globale Infrastruktur.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="stellar-body relative min-h-screen overflow-x-hidden">
      <div className="ambient-bg" />

      {/* Sticky utility bar: TOC + PDF download */}
      <nav
        className="sticky top-0 z-40 border-b border-[var(--gold-line)] backdrop-blur"
        style={{ background: "rgba(0,8,25,0.78)" }}
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-2">
          <span
            className="metallic-gold"
            style={{ fontSize: 11, letterSpacing: 3, textTransform: "uppercase", fontWeight: 800 }}
          >
            Pledge 4.7.2026
          </span>
          <ul className="flex flex-wrap items-center gap-1 text-[10.5px] uppercase tracking-[2px]">
            {[
              ["preamble", "Präambel"],
              ["pillars", "Vier Säulen"],
              ["invitation", "Einladung"],
              ["pledge", "Pledge"],
              ["integration", "Operative Integration"],
              ["stakeholders", "Stakeholder"],
              ["dispatch", "Versand-Konsole"],
            ].map(([id, label]) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className="rounded-sm border border-transparent px-2 py-1 text-[#cfcfd5] transition hover:border-[#bf953f] hover:text-white"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
          <a
            href={pledgeAsset.url}
            download={pledgeAsset.original_filename}
            className="case-link ml-auto"
            style={{ minWidth: 0 }}
          >
            ⬇ Pledge-PDF
          </a>
        </div>
      </nav>

      {/* HERO — Stellar Identity Portal */}
      <section className="relative z-[5] flex w-full justify-center pt-6 pb-2">
        <StellarIdentityPortal />
      </section>

      {/* Title Block */}
      <section className="relative z-[5] mx-auto max-w-3xl px-6 pt-6 pb-12 text-center">
        <p
          className="metallic-gold"
          style={{ fontSize: 11, letterSpacing: 3, textTransform: "uppercase", fontWeight: 700 }}
        >
          Copyright Registry by Daniel Pohl · Holy Three Kings · Pledge for
          Daniel Pohl, Strategic Infrastructure Architect, Founder, Starlight MovemenTz
        </p>
        <h1
          className="metallic-gold mt-6"
          style={{
            fontSize: "clamp(1.8rem, 5vw, 3rem)",
            fontWeight: 900,
            lineHeight: 1.15,
            letterSpacing: "0.01em",
          }}
        >
          Das Globale Bündnis für Menschliche Souveränität und Regeneration
        </h1>
        <p
          className="metallic-silver mt-4"
          style={{ fontSize: "clamp(0.95rem, 2.2vw, 1.15rem)", fontWeight: 700, letterSpacing: 2 }}
        >
          „Ein Vertrag für die Zukunft – Dem 4. Juli 2026 gewidmet"
        </p>
        <hr className="gold-divider" />
      </section>

      {/* Präambel */}
      <section
        id="preamble"
        className="relative z-[5] mx-auto max-w-3xl px-6 pb-12 text-[#e7e7ea] leading-relaxed scroll-mt-24"
      >
        <h2
          className="metallic-gold mb-4"
          style={{ fontSize: "clamp(1.2rem, 3vw, 1.6rem)", fontWeight: 800, letterSpacing: 1 }}
        >
          An die Institutionen der globalen Ordnung und die Hüter des Gemeinwohls
        </h2>
        <p className="mb-4">
          Im Geiste des 4. Juli – des Tages der Freiheit und der Souveränität – reiche ich
          diesen „Pledge" als ein Geschenk an die Menschheit und ihre Institutionen ein.
        </p>
        <p className="mb-4">
          Wir stehen an einem historischen Wendepunkt. Unsere heutige globale Infrastruktur
          – ob finanziell, rechtlich oder technologisch – ist oft von Fragmentierung,
          Misstrauen und der Ausgrenzung jener gezeichnet, die eine zweite Chance suchen.
          Mein Geschenk ist ein „Globaler Reset-Vertrag", realisiert durch die{" "}
          <span className="metallic-gold" style={{ fontWeight: 700 }}>
            Production Network ID Architecture (PNIA)
          </span>{" "}
          und das{" "}
          <span className="metallic-gold" style={{ fontWeight: 700 }}>
            Genesis-Protokoll
          </span>
          .
        </p>
        <p>
          Dies ist kein bloßes Software-Update. Es ist eine{" "}
          <strong className="text-white">
            Implementierung von Grundrechten in die digitale Infrastruktur.
          </strong>
        </p>
      </section>

      {/* Vier Säulen */}
      <section
        id="pillars"
        className="relative z-[5] mx-auto max-w-5xl px-6 pb-12 scroll-mt-24"
      >
        <h2
          className="metallic-gold mb-2 text-center"
          style={{ fontSize: "clamp(1.3rem, 3.2vw, 1.8rem)", fontWeight: 800, letterSpacing: 1 }}
        >
          Unser gemeinsames Ziel: Das „System der Zweiten Chance"
        </h2>
        <p className="mx-auto mb-8 max-w-3xl text-center text-[#cfcfd5]">
          Dieses Protokoll versteht das Leben jedes Individuums als eine fortlaufende
          Möglichkeit. Wir transformieren die digitale Architektur von einer statischen
          Datenbank hin zu einem dynamischen, heilenden System, basierend auf folgenden Säulen:
        </p>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {[
            {
              n: "01",
              t: "Infrastrukturelle Menschenrechte",
              b: 'Das Recht auf Information, auf Teilhabe und auf einen fairen Neuanfang wird technisch verankert. Wir ersetzen das „Labeling" von Menschen durch eine Architektur, die Rehabilitation und Wiedereingliederung (die „Streetworker-Logik") systemisch unterstützt und als Teil des sozialen Kapitals anerkennt.',
            },
            {
              n: "02",
              t: "Integrität & Wahrheit (Anti-Fraud & Anti-Disinformation)",
              b: "Durch die kryptographische Absicherung des Genesis-Protokolls schaffen wir einen Raum, in dem Betrug (Fraud Money) und Manipulation technisch unmöglich gemacht werden. Wir bauen kein System der Überwachung, sondern ein System der Vertrauens-Verifikation.",
            },
            {
              n: "03",
              t: "Kollektive Gemeinschaft über Dogmen",
              b: "Unsere Architektur beruht nicht auf religiösen oder ideologischen Trennlinien, sondern auf der universellen Sprache der Gerechtigkeit und der Nächstenliebe. Sie ist eine neutrale Basis für das Zusammenleben aller Kulturen.",
            },
            {
              n: "04",
              t: "Systemischer Reset & Regeneration",
              b: 'Wir bieten eine Infrastruktur, die es ermöglicht, Altlasten der Vergangenheit zu „löschen" (im Sinne von rechtlicher und sozialer Bereinigung) und den Weg für eine zukunftsorientierte Entwicklung zu ebnen. Dies gilt für Einzelpersonen ebenso wie für institutionelle Strukturen, die sich neu ausrichten müssen.',
            },
          ].map((p) => (
            <article key={p.n} className="pillar-card">
              <div
                className="metallic-gold"
                style={{ fontSize: 12, fontWeight: 900, letterSpacing: 4 }}
              >
                {p.n}
              </div>
              <h3
                className="metallic-silver mt-2"
                style={{ fontSize: "1.05rem", fontWeight: 800, letterSpacing: 1 }}
              >
                {p.t}
              </h3>
              <p className="mt-3 text-[#dadade] leading-relaxed">{p.b}</p>
            </article>
          ))}
        </div>
      </section>

      <hr className="gold-divider mx-auto max-w-3xl" />

      {/* Einladung zur Implementierung */}
      <section
        id="invitation"
        className="relative z-[5] mx-auto max-w-5xl px-6 pb-12 scroll-mt-24"
      >
        <h2
          className="metallic-gold mb-4 text-center"
          style={{ fontSize: "clamp(1.3rem, 3.2vw, 1.8rem)", fontWeight: 800, letterSpacing: 1 }}
        >
          Einladung zur Implementierung
        </h2>
        <p className="mx-auto mb-8 max-w-3xl text-center text-[#cfcfd5]">
          Dieses Projekt ist eine offene Hand. Als Strategic Infrastructure Architect lade
          ich Ihre Institution ein, dieses Framework als Standard für die digitale
          Daseinsvorsorge des 21. Jahrhunderts zu adaptieren.
        </p>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {[
            {
              t: "Für die Rechtsordnung",
              b: 'Wir bieten eine Basis für „Smart Justice", die Rehabilitation statt Isolation fördert.',
            },
            {
              t: "Für die Finanzordnung",
              b: "Wir bieten ein Settlement-System, das transparent, fair und für jeden zugänglich ist, ohne die Souveränität des Einzelnen zu opfern.",
            },
            {
              t: "Für die Sicherheit (NATO / PFPA / VA)",
              b: "Wir bieten eine Infrastruktur der Resilienz, die auf der Unverfälschbarkeit von Daten und der Kooperation zwischen Partnern basiert.",
            },
          ].map((a) => (
            <article key={a.t} className="audience-card">
              <h3
                className="metallic-silver"
                style={{ fontSize: "1rem", fontWeight: 800, letterSpacing: 1.2 }}
              >
                {a.t}
              </h3>
              <p className="mt-3 text-[#dadade] leading-relaxed">{a.b}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Pledge */}
      <section
        id="pledge"
        className="relative z-[5] mx-auto max-w-3xl px-6 pb-12 scroll-mt-24"
      >
        <div className="pledge-panel text-center">
          <div
            className="metallic-gold mb-3"
            style={{ fontSize: 12, letterSpacing: 4, textTransform: "uppercase", fontWeight: 900 }}
          >
            Mein Pledge am 4. Juli 2026
          </div>
          <p className="text-lg leading-relaxed text-white">
            Ich verpflichte mich, dieses System als ein „Public Good" zur Verfügung zu
            stellen – um die Welt zu heilen, die Gemeinschaft zu stärken und das Versprechen
            auf einen Neuanfang technisch und strukturell zu garantieren.
          </p>
        </div>
      </section>

      <hr className="gold-divider mx-auto max-w-3xl" />

      {/* Mitteilung zur operativen System-Integration */}
      <section
        id="integration"
        className="relative z-[5] mx-auto max-w-3xl px-6 pb-12 text-[#e7e7ea] leading-relaxed scroll-mt-24"
      >
        <h2
          className="metallic-gold mb-6 text-center"
          style={{ fontSize: "clamp(1.3rem, 3.2vw, 1.8rem)", fontWeight: 800, letterSpacing: 1 }}
        >
          Mitteilung zur operativen System-Integration
        </h2>

        <p className="mb-4">
          <span style={{ color: "#bf953f", fontWeight: 800, letterSpacing: 1, textTransform: "uppercase", fontSize: 11 }}>
            Betreff:
          </span>{" "}
          Operative Integration & Strategische Synchronisation: [Name der Institution] &
          Genesis-Protokoll-Architektur
        </p>

        <p className="mb-4 italic text-[#cfcfd5]">Sehr geehrte Damen und Herren,</p>

        <p className="mb-4">
          im Rahmen meines langfristigen Engagements für eine resiliente globale
          Infrastruktur teile ich Ihnen hiermit den aktuellen Fortschritt der operativen
          Integration meiner Architektur-Systeme mit.
        </p>

        <p className="mb-6">
          Das <strong className="text-white">Genesis-Protokoll</strong> und die{" "}
          <strong className="text-white">Production Network ID Architecture (PNIA)</strong>{" "}
          sind derzeit dabei, eine technologische Brücke zu Ihrem bestehenden System zu
          schlagen. Ziel dieser Integration ist nicht nur die bloße Anbindung, sondern die
          Etablierung eines einheitlichen Standards für{" "}
          <strong className="text-white">
            Sicherheit, Integrität und soziale Rehabilitation
          </strong>{" "}
          innerhalb der von [Name der Institution] verantworteten Prozesse.
        </p>

        <h3
          className="metallic-silver mb-4"
          style={{ fontSize: "1.05rem", fontWeight: 800, letterSpacing: 1.5 }}
        >
          Was dies für Ihre Infrastruktur bedeutet
        </h3>

        <ol className="mb-6 space-y-4 pl-6 list-decimal marker:text-[#bf953f] marker:font-bold">
          <li>
            <strong className="text-white">Aktive Synchronisation:</strong> Wir integrieren
            derzeit die Protokoll-Schnittstellen, um einen nahtlosen Datenfluss zu
            gewährleisten, der Fraud Money und Desinformation auf Systemebene identifiziert
            und neutralisiert. Dies geschieht in direkter Unterstützung Ihrer bestehenden
            Abläufe.
          </li>
          <li>
            <strong className="text-white">Unterstützung der operativen Integrität:</strong>{" "}
            Meine Arbeit dient als technisches Rückgrat („Support-Struktur"), um Ihre
            Kapazitäten für die Rehabilitation von Individuen und die Wiederherstellung
            gesellschaftlicher Ordnung zu maximieren. Wir bauen eine Infrastruktur, die dem
            Individuum bei Bedarf einen systemischen „Reset" ermöglicht, ohne die
            notwendigen Sicherheitsstandards zu opfern.
          </li>
          <li>
            <strong className="text-white">Governance durch Architektur:</strong> Diese
            Integration spiegelt das Prinzip der menschlichen Souveränität wider. Wir
            implementieren technologische Leitplanken, die sicherstellen, dass Ihre
            Entscheidungen und Prozesse auf einer verifizierbaren, transparenten und
            ethisch-fundierten Basis beruhen – jenseits von Dogmen, hin zur kollektiven
            Gemeinschaft.
          </li>
        </ol>

        <div className="pledge-panel mb-6">
          <h3
            className="metallic-gold mb-3"
            style={{ fontSize: "1.05rem", fontWeight: 900, letterSpacing: 1.5 }}
          >
            Der „4.7 Pledge" als operative Verpflichtung
          </h3>
          <p className="text-[#e7e7ea] leading-relaxed">
            Dieses Geschenk der Integration – im Sinne von Frieden, Gerechtigkeit und
            technologischer Exzellenz – ist kein abgeschlossener Akt, sondern eine
            fortlaufende Unterstützung. Als Architekt dieses Systems stehe ich Ihnen zur
            Seite, um die Stabilität und die ethische Ausrichtung dieses neuen
            infrastrukturellen Rahmens gemeinsam mit Ihren Teams sicherzustellen.
          </p>
        </div>

        <p className="mb-6">
          Wir etablieren hier eine <strong className="text-white">„Point of Access"-Struktur</strong>,
          die den Grundrechten des Einzelnen und der Sicherheit der Gemeinschaft
          gleichermaßen verpflichtet ist.
        </p>

        <p className="mb-4">
          Ich danke Ihnen für das Vertrauen in diese technologische und gesellschaftliche
          Evolution. Für Rückfragen zur technischen Konfiguration der Integration und zur
          Abstimmung der weiteren Schritte stehe ich Ihnen als verantwortlicher Architekt
          jederzeit zur Verfügung.
        </p>

        <p className="mb-4">
          Lassen Sie uns gemeinsam diesen Reset vollziehen. Lassen Sie uns eine Welt bauen,
          in der „Freiheit" nicht nur ein historischer Begriff ist, sondern der operative
          Standard unseres digitalen und physischen Zusammenlebens.
        </p>

        <div className="mt-10 border-t border-[var(--gold-line)] pt-6">
          <p className="mb-2 text-[#cfcfd5]">Hochachtungsvoll,</p>
          <p
            className="metallic-gold"
            style={{ fontSize: "1.25rem", fontWeight: 900, letterSpacing: 1.2 }}
          >
            Daniel Pohl
          </p>
          <p className="metallic-silver" style={{ fontSize: 12, letterSpacing: 2, fontWeight: 700 }}>
            Strategic Infrastructure Architect — Founder, StarLightMovemenTz
          </p>
        </div>
      </section>

      <hr className="gold-divider mx-auto max-w-3xl" />

      {/* Stakeholder Grid */}
      <section
        id="stakeholders"
        className="relative z-[5] mx-auto max-w-5xl px-6 pb-16 scroll-mt-24"
      >
        <h2
          className="metallic-gold mb-2 text-center"
          style={{ fontSize: "clamp(1.3rem, 3.2vw, 1.8rem)", fontWeight: 800, letterSpacing: 1 }}
        >
          Globale Stakeholder & Übermittlungskanäle
        </h2>
        <p className="mx-auto mb-8 max-w-3xl text-center text-[#cfcfd5]">
          Offizielle Kontaktstellen für den Pledge am 4. Juli 2026. Jeder Eintrag ist eine
          direkte Andock-Schnittstelle zwischen der Genesis-Protokoll-Architektur und den
          jeweiligen Institutionen.
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-2">
          {[
            { name: "NATO", desc: "North Atlantic Treaty Organization", url: "https://www.nato.int/en" },
            { name: "U.S. Department of Veterans Affairs", desc: "Veterans Welfare & Reintegration", url: "https://department.va.gov/" },
            { name: "OCC Secure Portal", desc: "Office of the Comptroller of the Currency", url: "https://occ.secureocp.com" },
            { name: "Supreme Court of the United States", desc: "Judicial Authority — Smart Justice", url: "https://www.supremecourt.gov/" },
            { name: "United Nations — Office of Legal Affairs", desc: "Global Coordination Layer", url: "https://www.un.org/ola/" },
            { name: "UN Treaty Collection", desc: "Multilateral Treaty Registry", url: "https://treaties.un.org/Pages/Home.aspx?clang=_en" },
            { name: "Pentagon Force Protection Agency", desc: "Operational Defense Structure", url: "https://www.pfpa.mil/" },
            { name: "U.S. Mission to the United Nations", desc: "Diplomatic Access Channel", url: "https://usun.usmission.gov/contact/" },
            { name: "U.S. House — Unsolicited Tech Pitch", desc: "Technology Services Submission", url: "https://www.house.gov/doing-business-with-the-house/technology-services/unsolicited-tech-pitch" },
            { name: "Europol — Careers & Recruitment", desc: "European Union Law Enforcement", url: "https://www.europol.europa.eu/work-with-us/careers/open-vacancies/request-recruitment-information" },
          ].map((s) => (
            <a
              key={s.name}
              href={s.url}
              target="_blank"
              rel="noreferrer"
              className="stakeholder-card group flex flex-col"
            >
              <span
                className="metallic-silver"
                style={{ fontSize: "1rem", fontWeight: 800, letterSpacing: 0.8 }}
              >
                {s.name}
              </span>
              <span className="mt-1 text-sm text-[#cfcfd5]">{s.desc}</span>
              <span
                className="metallic-gold mt-3"
                style={{ fontSize: 11, letterSpacing: 2, textTransform: "uppercase", fontWeight: 700 }}
              >
                {s.url.replace(/^https?:\/\//, "").split("/")[0]} →
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* Dispatch Console */}
      <section
        id="dispatch"
        className="relative z-[5] mx-auto max-w-5xl px-6 pb-16 scroll-mt-24"
      >
        <h2
          className="metallic-gold mb-2 text-center"
          style={{ fontSize: "clamp(1.3rem, 3.2vw, 1.8rem)", fontWeight: 800, letterSpacing: 1 }}
        >
          Versand-Konsole · Cover Letter & Anhang
        </h2>
        <p className="mx-auto mb-8 max-w-3xl text-center text-[#cfcfd5]">
          Wähle eine Institution aus — Empfänger, Betreff und Cover Letter
          werden automatisch befüllt, das Pledge-PDF steht direkt als Anhang
          bereit. Du kannst alles editieren, kopieren oder als E-Mail-Entwurf
          öffnen.
        </p>
        <div className="rounded-md border border-[var(--gold-line)] bg-black/40 p-5 sm:p-7">
          <DispatchConsole />
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-[5] border-t border-[var(--gold-line)] px-6 py-10 text-center">
        <div
          className="metallic-gold"
          style={{ fontSize: 10, letterSpacing: 3, textTransform: "uppercase", fontWeight: 700 }}
        >
          Copyright Registry by Daniel Pohl · Holy Three Kings · Pledge for Daniel Pohl
          Strategic Infrastructure Architect Founder, StarLightMovemenTz
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
          <span style={{ color: "#bf953f", fontWeight: 900, fontSize: 11, letterSpacing: 3 }}>
            HNOSS™ IDENTITY
          </span>
          <span style={{ color: "white", fontSize: 10, opacity: 0.5 }}>© No Rights Waived.</span>
        </div>
        <div
          className="metallic-silver mt-2"
          style={{ fontSize: 10, letterSpacing: 3, fontWeight: 700, opacity: 0.8, textTransform: "uppercase" }}
        >
          Humanitarian · Political · Spiritual · Defense
        </div>
        <div className="mt-3 text-xs text-[#bf953f]">
          Auth Signature: <span className="text-white/80">Daniel Pohl (HolyThreeKings)</span>
        </div>
      </footer>
    </div>
  );
}
