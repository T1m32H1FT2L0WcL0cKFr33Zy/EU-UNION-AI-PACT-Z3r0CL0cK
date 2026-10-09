export type Institution = {
  id: string;
  name: string;
  shortName: string;
  desc: string;
  url: string;
  email?: string;
  channel: "portal" | "email" | "diplomatic";
  language: "en" | "de";
};

export const INSTITUTIONS: Institution[] = [
  {
    id: "nato",
    name: "NATO — North Atlantic Treaty Organization",
    shortName: "NATO",
    desc: "Strategic Defense Model",
    url: "https://www.nato.int/en",
    channel: "diplomatic",
    language: "en",
  },
  {
    id: "va",
    name: "U.S. Department of Veterans Affairs",
    shortName: "VA",
    desc: "Veterans Welfare & Reintegration",
    url: "https://department.va.gov/",
    channel: "portal",
    language: "en",
  },
  {
    id: "occ",
    name: "OCC Secure Portal",
    shortName: "OCC",
    desc: "Office of the Comptroller of the Currency",
    url: "https://occ.secureocp.com",
    channel: "portal",
    language: "en",
  },
  {
    id: "scotus",
    name: "Supreme Court of the United States",
    shortName: "SCOTUS",
    desc: "Judicial Authority — Smart Justice",
    url: "https://www.supremecourt.gov/",
    channel: "diplomatic",
    language: "en",
  },
  {
    id: "un-ola",
    name: "United Nations — Office of Legal Affairs",
    shortName: "UN OLA",
    desc: "Global Coordination Layer",
    url: "https://www.un.org/ola/",
    channel: "diplomatic",
    language: "en",
  },
  {
    id: "un-treaties",
    name: "UN Treaty Collection",
    shortName: "UN Treaties",
    desc: "Multilateral Treaty Registry",
    url: "https://treaties.un.org/Pages/Home.aspx?clang=_en",
    channel: "portal",
    language: "en",
  },
  {
    id: "pfpa",
    name: "Pentagon Force Protection Agency",
    shortName: "PFPA",
    desc: "Operational Defense Structure",
    url: "https://www.pfpa.mil/",
    channel: "diplomatic",
    language: "en",
  },
  {
    id: "usun",
    name: "U.S. Mission to the United Nations",
    shortName: "USUN",
    desc: "Diplomatic Access Channel",
    url: "https://usun.usmission.gov/contact/",
    channel: "portal",
    language: "en",
  },
  {
    id: "house",
    name: "U.S. House — Unsolicited Tech Pitch",
    shortName: "U.S. House",
    desc: "Technology Services Submission",
    url: "https://www.house.gov/doing-business-with-the-house/technology-services/unsolicited-tech-pitch",
    channel: "portal",
    language: "en",
  },
  {
    id: "europol",
    name: "Europol — Careers & Recruitment",
    shortName: "Europol",
    desc: "European Union Law Enforcement",
    url: "https://www.europol.europa.eu/work-with-us/careers/open-vacancies/request-recruitment-information",
    channel: "portal",
    language: "en",
  },
];

export function defaultSubject(inst: Institution): string {
  if (inst.language === "de") {
    return `Strategische Übermittlung: Global Infrastructure Resilience & Genesis-Protokoll Integration — In Honor of America 250 — ${inst.shortName}`;
  }
  return `Strategic Submission: Global Infrastructure Resilience & Genesis-Protocol Integration — In Honor of America 250 — ${inst.shortName}`;
}

export function coverLetter(inst: Institution): string {
  const en = inst.language === "en";
  if (en) {
    return `To the leadership of ${inst.name},

In the spirit of July 4, 2026 — America 250 — I respectfully submit this strategic pledge as a "Public Good" offering to your institution.

Subject: Operational Integration & Strategic Synchronization between ${inst.shortName} and the Genesis-Protocol Architecture (PNIA).

Enclosed you will find the full document "The Global Alliance for Human Sovereignty and Regeneration", outlining:
  • Infrastructural Human Rights as a technical standard
  • Cryptographic Integrity (Anti-Fraud & Anti-Disinformation)
  • Collective Community beyond dogma
  • Systemic Reset & Regeneration via the Production Network ID Architecture (PNIA)

I write not to request permission, but to share the current operational status: the Genesis-Protocol is actively bridging into existing infrastructure and is offered to ${inst.shortName} as part of a continuing Pledge — registered with EUIPO/WIPO and the relevant copyright registries.

I remain available as the responsible architect for any technical alignment, point-of-access configuration, or governance question your teams may have.

Respectfully,

Daniel Pohl
Strategic Infrastructure Architect — Founder, StarLightMovemenTz
government-enterprise@ag-thrust.cloud  ·  +49 1556 2233724`;
  }
  return `An die Leitung von ${inst.name},

im Geiste des 4. Juli 2026 — America 250 — überreiche ich Ihrer Institution diesen strategischen Pledge als "Public Good".

Betreff: Operative Integration & Strategische Synchronisation zwischen ${inst.shortName} und der Genesis-Protokoll-Architektur (PNIA).

Im Anhang finden Sie das vollständige Dokument „Das Globale Bündnis für Menschliche Souveränität und Regeneration" mit folgenden Säulen:
  • Infrastrukturelle Menschenrechte als technischer Standard
  • Kryptographische Integrität (Anti-Fraud & Anti-Disinformation)
  • Kollektive Gemeinschaft jenseits von Dogmen
  • Systemischer Reset & Regeneration durch die Production Network ID Architecture (PNIA)

Dieses Schreiben ersucht nicht um Erlaubnis, sondern teilt den aktuellen operativen Status: Das Genesis-Protokoll dockt aktiv an die bestehende Infrastruktur an und wird ${inst.shortName} als Teil eines laufenden Pledge übergeben — registriert bei EUIPO/WIPO und den einschlägigen Copyright-Registern.

Für technische Abstimmung, Point-of-Access-Konfiguration oder Governance-Fragen Ihrer Teams stehe ich als verantwortlicher Architekt jederzeit zur Verfügung.

Hochachtungsvoll,

Daniel Pohl
Strategic Infrastructure Architect — Founder, StarLightMovemenTz
government-enterprise@ag-thrust.cloud  ·  +49 1556 2233724`;
}