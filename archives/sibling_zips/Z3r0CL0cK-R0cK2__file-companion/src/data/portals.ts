export type Jurisdiction = "EU" | "DE" | "US" | "CH" | "UK" | "Global";

export type LayerId =
  | "money"
  | "issuance"
  | "listing"
  | "csd"
  | "clearing"
  | "settlement"
  | "digital"
  | "servicing"
  | "supervision";

export type Layer = {
  id: LayerId;
  code: string;
  label: string;
  description: string;
};

export const LAYERS: Layer[] = [
  {
    id: "money",
    code: "01",
    label: "Money & Zentralbank",
    description:
      "Banknoten, Zentralbankgeld und die Geldseite der Abwicklung. Hier steht die eigentliche Notendruckerei — nicht an der Börse.",
  },
  {
    id: "issuance",
    code: "02",
    label: "Emission & Identifikation",
    description:
      "Wertpapierentstehung: Emittentenkennung, ISIN/LEI-Vergabe, Prospekt und Dokumentation.",
  },
  {
    id: "listing",
    code: "03",
    label: "Listing & Zulassung",
    description:
      "Antrag, Zulassung und Handelsaufnahme an einer Börse oder einem Listing Venue.",
  },
  {
    id: "csd",
    code: "04",
    label: "CSD & Register",
    description:
      "Zentrale Verwahrung, Book-Entry und das Register, in dem die Position rechtlich existiert.",
  },
  {
    id: "clearing",
    code: "05",
    label: "Clearing (CCP)",
    description: "Netting, Margining und Risikomanagement zwischen Handel und Abwicklung.",
  },
  {
    id: "settlement",
    code: "06",
    label: "Settlement & Finalität",
    description:
      "Endgültige Übertragung von Wertpapier und Geld — Delivery versus Payment mit rechtlicher Finalität.",
  },
  {
    id: "digital",
    code: "07",
    label: "Digital Securities & DLT",
    description:
      "Tokenisierte Wertpapiere, Kryptowertpapierregister und regulierte DLT-Infrastrukturen.",
  },
  {
    id: "servicing",
    code: "08",
    label: "Asset Servicing",
    description:
      "Corporate Actions, Dividenden, Splits, Shareholder Record und Collateral-Nutzung.",
  },
  {
    id: "supervision",
    code: "09",
    label: "Aufsicht & Register",
    description:
      "Offizielle Verzeichnisse: zugelassene Institute, Prospekte, Emittentenmeldungen, FMI-Standards.",
  },
];

export type Portal = {
  name: string;
  operator: string;
  layer: LayerId;
  jurisdiction: Jurisdiction;
  url: string;
  summary: string;
  useFor: string;
};

export const PORTALS: Portal[] = [
  // 01 Money
  {
    name: "ECB Banknotes",
    operator: "Europäische Zentralbank",
    layer: "money",
    jurisdiction: "EU",
    url: "https://www.ecb.europa.eu/euro/html/index.en.html",
    summary:
      "Ausgabe, Serien, Sicherheitsmerkmale und Produktionsrahmen der Euro-Banknoten im Eurosystem.",
    useFor: "Verstehen, wer physisches Geld autorisiert und wie Produktion vergeben wird.",
  },
  {
    name: "TARGET Services (T2)",
    operator: "Eurosystem",
    layer: "money",
    jurisdiction: "EU",
    url: "https://www.ecb.europa.eu/paym/target/html/index.en.html",
    summary:
      "Zentralbankgeld-Abwicklung in Echtzeit für Großbetragszahlungen und die Cash-Seite von Wertpapiergeschäften.",
    useFor: "Cash-Leg von DvP-Abwicklung und Liquiditätsmanagement.",
  },
  {
    name: "Fedwire Funds Service",
    operator: "Federal Reserve",
    layer: "money",
    jurisdiction: "US",
    url: "https://www.frbservices.org/financial-services/wires",
    summary: "US-Echtzeit-Bruttosystem für Zentralbankgeld-Übertragungen zwischen Banken.",
    useFor: "USD-Settlement in Zentralbankgeld.",
  },
  {
    name: "SIC — Swiss Interbank Clearing",
    operator: "SIX / Schweizerische Nationalbank",
    layer: "money",
    jurisdiction: "CH",
    url: "https://www.six-group.com/en/products-services/banking-services/interbank-clearing.html",
    summary: "Zahlungsverkehrssystem der Schweiz in Zentralbankgeld, betrieben im Auftrag der SNB.",
    useFor: "CHF-Geldseite von Wertpapierabwicklung.",
  },
  {
    name: "BIS CPMI — PFMI",
    operator: "Bank for International Settlements",
    layer: "money",
    jurisdiction: "Global",
    url: "https://www.bis.org/cpmi/",
    summary:
      "Principles for Financial Market Infrastructures: der globale Standard für FMI-Design und -Aufsicht.",
    useFor: "Referenzrahmen, wenn eine eigene Infrastruktur konzipiert wird.",
  },

  // 02 Issuance
  {
    name: "GLEIF LEI Search",
    operator: "Global LEI Foundation",
    layer: "issuance",
    jurisdiction: "Global",
    url: "https://search.gleif.org/",
    summary: "Globales Verzeichnis der Legal Entity Identifier — Pflichtkennung für Emittenten.",
    useFor: "LEI beantragen oder Emittentenidentität prüfen.",
  },
  {
    name: "ANNA — National Numbering Agencies",
    operator: "Association of National Numbering Agencies",
    layer: "issuance",
    jurisdiction: "Global",
    url: "https://www.anna-web.org/",
    summary:
      "Netzwerk der ISIN-Vergabestellen weltweit inklusive Verzeichnis der zuständigen Agentur je Land.",
    useFor: "Zuständige ISIN-Stelle für eine Emission finden.",
  },
  {
    name: "WM Datenservice",
    operator: "WM Gruppe",
    layer: "issuance",
    jurisdiction: "DE",
    url: "https://www.wmdaten.de/",
    summary: "Deutsche Numbering Agency: WKN- und ISIN-Vergabe sowie Instrumentenstammdaten.",
    useFor: "ISIN/WKN für eine deutsche Emission beantragen.",
  },
  {
    name: "CUSIP Global Services",
    operator: "FactSet / ABA",
    layer: "issuance",
    jurisdiction: "US",
    url: "https://www.cusip.com/",
    summary: "Vergabe von CUSIP-Kennungen für US- und kanadische Wertpapiere.",
    useFor: "Instrumentenkennung für US-Emissionen.",
  },
  {
    name: "BaFin Prospekte & Emittenten",
    operator: "BaFin",
    layer: "issuance",
    jurisdiction: "DE",
    url: "https://www.bafin.de/DE/Aufsicht/Prospekte/prospekte_node.html",
    summary:
      "Billigung von Wertpapierprospekten, Wertpapier-Informationsblätter und Emittentenpflichten.",
    useFor: "Prospektpflicht und Billigungsprozess in Deutschland klären.",
  },
  {
    name: "Deutsche Börse Listing Center",
    operator: "Deutsche Börse",
    layer: "issuance",
    jurisdiction: "DE",
    url: "https://www.deutsche-boerse-cash-market.com/dbcm-de/instrumente-statistiken/emittenten",
    summary: "Emittentenportal für Antragsunterlagen, Folgepflichten und Instrumentenpflege.",
    useFor: "Emissionsprozess und laufende Pflichten operativ abwickeln.",
  },

  // 03 Listing
  {
    name: "Frankfurter Wertpapierbörse — Going Public",
    operator: "Deutsche Börse",
    layer: "listing",
    jurisdiction: "DE",
    url: "https://www.deutsche-boerse-cash-market.com/dbcm-de/primary-market",
    summary: "Marktsegmente, Zulassungsvoraussetzungen und Verfahren für ein Listing in Frankfurt.",
    useFor: "Segmentwahl (Regulierter Markt, Scale) und Antragsweg.",
  },
  {
    name: "Euronext Listing",
    operator: "Euronext",
    layer: "listing",
    jurisdiction: "EU",
    url: "https://www.euronext.com/en/raise-capital",
    summary: "Multi-Country-Listing über Amsterdam, Paris, Brüssel, Lissabon, Dublin, Oslo, Mailand.",
    useFor: "Paneuropäische Notierung und Growth-Segmente.",
  },
  {
    name: "Nasdaq Listing Center",
    operator: "Nasdaq",
    layer: "listing",
    jurisdiction: "US",
    url: "https://listingcenter.nasdaq.com/",
    summary: "Regelwerk, Anträge und Compliance-Kommunikation für Nasdaq-notierte Emittenten.",
    useFor: "US-Listing-Standards und laufende Zulassungsprüfung.",
  },
  {
    name: "NYSE Listings",
    operator: "New York Stock Exchange",
    layer: "listing",
    jurisdiction: "US",
    url: "https://www.nyse.com/listings",
    summary: "Listing-Standards, Verfahren und Emittentenservices der NYSE.",
    useFor: "Primary Listing in den USA vorbereiten.",
  },
  {
    name: "SIX Listing",
    operator: "SIX Swiss Exchange",
    layer: "listing",
    jurisdiction: "CH",
    url: "https://www.six-group.com/en/products-services/the-swiss-stock-exchange/listing.html",
    summary: "Kotierungsreglement, Standards und Zulassungsprozess der Schweizer Börse.",
    useFor: "Kotierung in der Schweiz inklusive Sparks-Segment.",
  },
  {
    name: "London Stock Exchange — Raise Capital",
    operator: "LSE",
    layer: "listing",
    jurisdiction: "UK",
    url: "https://www.londonstockexchange.com/raise-finance",
    summary: "Main Market und AIM: Zulassungswege, Anforderungen und Emittentenbetreuung.",
    useFor: "UK-Listing und AIM-Wachstumssegment.",
  },
  {
    name: "Wiener Börse — Listing",
    operator: "Wiener Börse",
    layer: "listing",
    jurisdiction: "EU",
    url: "https://www.wienerborse.at/emittenten/",
    summary: "Marktsegmente und Zulassungsprozess für Aktien und Anleihen in Österreich.",
    useFor: "Kleinere EU-Notierung mit direktem Emittentenzugang.",
  },

  // 04 CSD
  {
    name: "Clearstream",
    operator: "Deutsche Börse Group",
    layer: "csd",
    jurisdiction: "DE",
    url: "https://www.clearstream.com/",
    summary: "Nationaler und internationaler CSD für Verwahrung, Book-Entry und Asset Servicing.",
    useFor: "Einlieferung, Verwahrkette und Verwahrstellenanbindung.",
  },
  {
    name: "Euroclear",
    operator: "Euroclear Group",
    layer: "csd",
    jurisdiction: "EU",
    url: "https://www.euroclear.com/",
    summary:
      "Gruppe europäischer CSDs und ICSD für Anleihen, Aktien und Fonds inklusive Collateral-Services.",
    useFor: "Grenzüberschreitende Verwahrung und Eurobond-Emissionen.",
  },
  {
    name: "DTCC",
    operator: "Depository Trust & Clearing Corporation",
    layer: "csd",
    jurisdiction: "US",
    url: "https://www.dtcc.com/",
    summary: "Dachorganisation von DTC, NSCC und FICC — Verwahrung und Clearing des US-Marktes.",
    useFor: "US-Book-Entry, Eligibility und Corporate-Action-Prozesse.",
  },
  {
    name: "SIX SIS",
    operator: "SIX Group",
    layer: "csd",
    jurisdiction: "CH",
    url: "https://www.six-group.com/en/products-services/securities-services.html",
    summary: "Schweizer Zentralverwahrer mit Settlement, Custody und Asset Servicing.",
    useFor: "Verwahrung von CHF-Instrumenten und Anbindung an SIC.",
  },
  {
    name: "ESMA CSD Register",
    operator: "ESMA",
    layer: "csd",
    jurisdiction: "EU",
    url: "https://www.esma.europa.eu/publications-and-data/registers-and-data",
    summary: "Offizielles Verzeichnis der nach CSDR zugelassenen Zentralverwahrer in der EU.",
    useFor: "Prüfen, welcher CSD für ein Instrument zugelassen ist.",
  },

  // 05 Clearing
  {
    name: "Eurex Clearing",
    operator: "Deutsche Börse Group",
    layer: "clearing",
    jurisdiction: "EU",
    url: "https://www.eurex.com/ec-en/",
    summary: "Führende europäische CCP für Derivate, Repo und Aktien mit Margin- und Default-Regeln.",
    useFor: "Clearing-Mitgliedschaft, Margin-Modelle, Risikoparameter.",
  },
  {
    name: "LCH",
    operator: "LSEG",
    layer: "clearing",
    jurisdiction: "UK",
    url: "https://www.lch.com/",
    summary: "Multi-Asset-CCP für Zinsswaps, Repo, Devisen und Cash Equities.",
    useFor: "Internationales OTC- und Repo-Clearing.",
  },
  {
    name: "SIX x-clear",
    operator: "SIX Group",
    layer: "clearing",
    jurisdiction: "CH",
    url: "https://www.six-group.com/en/products-services/securities-services/clearing.html",
    summary: "CCP für Schweizer und europäische Handelsplätze mit Netting und Risikomanagement.",
    useFor: "Clearing rund um SIX-Handel.",
  },
  {
    name: "The Options Clearing Corporation",
    operator: "OCC",
    layer: "clearing",
    jurisdiction: "US",
    url: "https://www.theocc.com/",
    summary: "Zentrale Gegenpartei für börsengehandelte US-Optionen und Futures.",
    useFor: "US-Derivate-Clearing und Margin-Methodik.",
  },
  {
    name: "ESMA CCP Register",
    operator: "ESMA",
    layer: "clearing",
    jurisdiction: "EU",
    url: "https://www.esma.europa.eu/publications-and-data/registers-and-data",
    summary: "Verzeichnis der unter EMIR zugelassenen und anerkannten CCPs, inklusive Drittstaaten.",
    useFor: "Zulassungsstatus einer Gegenpartei verifizieren.",
  },

  // 06 Settlement
  {
    name: "TARGET2-Securities (T2S)",
    operator: "Eurosystem",
    layer: "settlement",
    jurisdiction: "EU",
    url: "https://www.ecb.europa.eu/paym/target/t2s/html/index.en.html",
    summary:
      "Gemeinsame europäische Settlement-Plattform: DvP in Zentralbankgeld über angeschlossene CSDs.",
    useFor: "Verstehen, wie EU-Wertpapierabwicklung technisch zentralisiert ist.",
  },
  {
    name: "DTC Settlement Services",
    operator: "DTCC",
    layer: "settlement",
    jurisdiction: "US",
    url: "https://www.dtcc.com/clearing-services/settlement",
    summary: "Buchmäßige Endabwicklung von US-Wertpapieren inklusive Netting-Anbindung an NSCC.",
    useFor: "US-Settlement-Zyklus (T+1) und Prozessdetails.",
  },
  {
    name: "Fedwire Securities Service",
    operator: "Federal Reserve",
    layer: "settlement",
    jurisdiction: "US",
    url: "https://www.frbservices.org/financial-services/securities",
    summary: "Verwahrung und Abwicklung von US-Staatsanleihen und Agency-Papieren in Zentralbankgeld.",
    useFor: "Treasury-Settlement außerhalb von DTC.",
  },
  {
    name: "EU Settlement Finality Notifications",
    operator: "ESMA / EU-Kommission",
    layer: "settlement",
    jurisdiction: "EU",
    url: "https://www.esma.europa.eu/publications-and-data/registers-and-data",
    summary:
      "Gemeldete Systeme unter der Settlement-Finality-Richtlinie — rechtliche Endgültigkeit von Übertragungen.",
    useFor: "Klären, ob ein System Finalitätsschutz genießt.",
  },

  // 07 Digital
  {
    name: "Deutsche Börse D7",
    operator: "Deutsche Börse Group",
    layer: "digital",
    jurisdiction: "DE",
    url: "https://www.clearstream.com/clearstream-en/products-and-services/d7",
    summary:
      "Digitale Post-Trade-Plattform für elektronische und Krypto-Wertpapiere nach eWpG, mit DLT-Option.",
    useFor: "Digitale Emission innerhalb regulierter deutscher Infrastruktur.",
  },
  {
    name: "SIX Digital Exchange (SDX)",
    operator: "SIX Group",
    layer: "digital",
    jurisdiction: "CH",
    url: "https://www.sdx.com/",
    summary:
      "Regulierte Börse und Zentralverwahrer für tokenisierte Wertpapiere unter Schweizer DLT-Recht.",
    useFor: "Emission, Handel und Verwahrung digitaler Wertpapiere in einem Stack.",
  },
  {
    name: "BaFin — Kryptowertpapierregister (eWpG)",
    operator: "BaFin",
    layer: "digital",
    jurisdiction: "DE",
    url: "https://www.bafin.de/DE/Aufsicht/FinTech/Geschaeftsmodelle/Kryptowertpapierregister/kryptowertpapierregister_node.html",
    summary:
      "Rechtsrahmen und Registerführer für elektronische Wertpapiere und Kryptowertpapiere in Deutschland.",
    useFor: "Wer darf ein Kryptowertpapierregister führen — und wie.",
  },
  {
    name: "ESMA DLT Pilot Regime",
    operator: "ESMA",
    layer: "digital",
    jurisdiction: "EU",
    url: "https://www.esma.europa.eu/esmas-activities/digital-finance-and-innovation/distributed-ledger-technology-pilot-regime",
    summary:
      "EU-Pilotregime für DLT-Handels- und Abwicklungssysteme inklusive genehmigter Marktinfrastrukturen.",
    useFor: "Zulassungswege für DLT-MTF, DLT-SS und DLT-TSS.",
  },
  {
    name: "Banque de France — Tokenisierte Settlement-Experimente",
    operator: "Banque de France",
    layer: "digital",
    jurisdiction: "EU",
    url: "https://www.banque-france.fr/en/financial-stability/market-infrastructure-and-payment-systems",
    summary:
      "Wholesale-CBDC- und DLT-Settlement-Experimente einer Zentralbank für tokenisierte Wertpapiere.",
    useFor: "Cash-Leg für tokenisierte Emissionen einordnen.",
  },
  {
    name: "Luxembourg Stock Exchange — Securities Official List",
    operator: "LuxSE",
    layer: "digital",
    jurisdiction: "EU",
    url: "https://www.luxse.com/",
    summary:
      "Registrierungs- und Sichtbarkeitsplattform für Anleihen und digitale Emissionen ohne vollständige Zulassung.",
    useFor: "Emissionen sichtbar registrieren, wenn kein Handelsplatz nötig ist.",
  },

  // 08 Servicing
  {
    name: "Computershare",
    operator: "Computershare",
    layer: "servicing",
    jurisdiction: "Global",
    url: "https://www.computershare.com/",
    summary: "Transfer Agent und Registrar: Aktienregister, Dividenden, Hauptversammlung, Mitarbeiterpläne.",
    useFor: "Shareholder Record und Corporate Actions operativ führen.",
  },
  {
    name: "Equiniti (EQ)",
    operator: "Equiniti Group",
    layer: "servicing",
    jurisdiction: "UK",
    url: "https://equiniti.com/",
    summary: "Registrar- und Shareholder-Services für gelistete Emittenten inklusive Zahlstellenfunktionen.",
    useFor: "Aktionärsverwaltung und Ausschüttungen im UK-Markt.",
  },
  {
    name: "Broadridge Issuer Solutions",
    operator: "Broadridge",
    layer: "servicing",
    jurisdiction: "US",
    url: "https://www.broadridge.com/",
    summary: "Proxy-Distribution, Investor Communications und Corporate-Action-Verarbeitung.",
    useFor: "Stimmrechtsausübung und Kommunikation über die Intermediärskette.",
  },
  {
    name: "Clearstream Asset Servicing",
    operator: "Deutsche Börse Group",
    layer: "servicing",
    jurisdiction: "EU",
    url: "https://www.clearstream.com/clearstream-en/products-and-services/asset-services",
    summary: "Corporate Actions, Income Processing, Steuerservices und Collateral-Nutzung im CSD.",
    useFor: "Dividenden-, Split- und Kuponprozesse in der Verwahrkette.",
  },
  {
    name: "SWIFT Corporate Actions Standards",
    operator: "Swift",
    layer: "servicing",
    jurisdiction: "Global",
    url: "https://www.swift.com/standards",
    summary: "Nachrichtenstandards (ISO 15022 / ISO 20022) für Settlement und Corporate Actions.",
    useFor: "Datenformate für Anbindung an Verwahrer und Agenten.",
  },

  // 09 Supervision
  {
    name: "BaFin Unternehmensdatenbank",
    operator: "BaFin",
    layer: "supervision",
    jurisdiction: "DE",
    url: "https://portal.mvp.bafin.de/database/InstInfo/",
    summary: "Verzeichnis aller in Deutschland zugelassenen Institute und ihrer Erlaubnisse.",
    useFor: "Lizenzstatus eines Partners prüfen.",
  },
  {
    name: "ESMA Registers & Data",
    operator: "ESMA",
    layer: "supervision",
    jurisdiction: "EU",
    url: "https://www.esma.europa.eu/publications-and-data/registers-and-data",
    summary: "Zentrale Sammlung der EU-Register: Handelsplätze, CCPs, CSDs, Prospekte, Datenanbieter.",
    useFor: "Einstiegspunkt für jede EU-Zulassungsrecherche.",
  },
  {
    name: "SEC EDGAR",
    operator: "U.S. Securities and Exchange Commission",
    layer: "supervision",
    jurisdiction: "US",
    url: "https://www.sec.gov/edgar/search/",
    summary: "Vollständiges Archiv der US-Emittentenmeldungen: Registrierungen, Jahresberichte, Prospekte.",
    useFor: "US-Emissions- und Offenlegungsdokumente im Original lesen.",
  },
  {
    name: "FINMA Bewilligungsträger",
    operator: "FINMA",
    layer: "supervision",
    jurisdiction: "CH",
    url: "https://www.finma.ch/de/finma-public/beaufsichtigte-institute-und-personen/",
    summary: "Verzeichnis der von der FINMA beaufsichtigten Institute, Handelsplätze und DLT-Systeme.",
    useFor: "Schweizer Bewilligungen und DLT-Handelssysteme prüfen.",
  },
  {
    name: "FCA Financial Services Register",
    operator: "Financial Conduct Authority",
    layer: "supervision",
    jurisdiction: "UK",
    url: "https://register.fca.org.uk/",
    summary: "Register aller im UK zugelassenen Firmen, Handelsplätze und Genehmigungen.",
    useFor: "UK-Gegenparteien und Venues verifizieren.",
  },
  {
    name: "FINRA Rules & Notices",
    operator: "FINRA",
    layer: "supervision",
    jurisdiction: "US",
    url: "https://www.finra.org/rules-guidance",
    summary: "Marktüberwachung und Regelwerk für US-Broker-Dealer neben der Börsenaufsicht.",
    useFor: "Surveillance-Anforderungen im US-Handel.",
  },
];

export type RegistrationRow = {
  what: string;
  who: string;
  example: string;
};

export const REGISTRATION_MATRIX: RegistrationRow[] = [
  { what: "Banknote", who: "Zentralbank- / Eurosystem-Prozess", example: "Euro-Banknote" },
  { what: "Zentralbankgeld", who: "Zentralbank", example: "ECB / Fed" },
  { what: "Bankeinlage", who: "Geschäftsbank im Bankensystem", example: "EUR / USD Deposit" },
  { what: "Aktie", who: "Emittent + Securities-Infrastruktur", example: "Simon Property Group" },
  { what: "Börsenlisting", who: "Börse / Listing Venue", example: "NYSE" },
  { what: "Wertpapierverwahrung", who: "Central Securities Depository", example: "DTC / Clearstream" },
  { what: "Clearing", who: "Central Counterparty", example: "NSCC / Eurex Clearing" },
  { what: "Settlement", who: "CSD / Settlement System", example: "DTC / T2S" },
  { what: "Dividende", who: "Emittent + Asset-Servicing-Kette", example: "Transfer Agent / CSD" },
  { what: "Tokenized Security", who: "Emittent + zugelassene DLT-Infrastruktur", example: "D7 DLT / SDX" },
  { what: "Crypto Asset", who: "Blockchain + Emittent / CASP", example: "BTC / Stablecoin" },
  { what: "CBDC", who: "Zentralbank", example: "Digitales Zentralbankgeld" },
];

export type ListingRow = {
  level: string;
  eu: string;
  us: string;
  ch: string;
};

export const LISTING_MATRIX: ListingRow[] = [
  { level: "Issuer", eu: "Unternehmen / Staat / Fonds", us: "Unternehmen / Staat / Fonds", ch: "Unternehmen / Staat / Fonds" },
  { level: "Listing Application", eu: "Börse / Listing Venue", us: "Exchange", ch: "SIX Swiss Exchange" },
  { level: "Listing Admission", eu: "Börse + nationale Regeln", us: "NYSE / Nasdaq + SEC-Regime", ch: "SIX Kotierungsreglement" },
  { level: "Primary Listing", eu: "Xetra / Frankfurt / Euronext", us: "NYSE / Nasdaq", ch: "SIX" },
  { level: "Trading", eu: "Xetra & regulierte Märkte", us: "NYSE / Nasdaq", ch: "SIX" },
  { level: "Market Surveillance", eu: "Börse / BaFin / ESMA", us: "SEC / FINRA / Exchange", ch: "SIX / FINMA" },
  { level: "Clearing", eu: "Eurex Clearing / LCH", us: "NSCC / OCC / FICC", ch: "SIX x-clear" },
  { level: "Settlement", eu: "CSD + T2S", us: "DTC / Fedwire Securities", ch: "SIX SIS / SIC" },
  { level: "CSD", eu: "Clearstream / Euroclear", us: "DTC", ch: "SIX SIS" },
  { level: "Cash Settlement", eu: "T2 / Zentralbankgeld", us: "Fedwire / Bank Money", ch: "SIC / SNB" },
  { level: "Custody", eu: "Clearstream / Banken", us: "DTC / Custodians", ch: "SIX SIS / Banken" },
  { level: "Corporate Actions", eu: "CSD / Issuer / Agent", us: "DTC / Transfer Agent", ch: "SIX SIS / Agent" },
  { level: "Shareholder Record", eu: "CSD- / Intermediärstruktur", us: "Transfer Agent / CSD", ch: "CSD / Intermediäre" },
  { level: "Tokenized Securities", eu: "D7 DLT / DLT-Pilotregime", us: "Zugelassene Strukturen", ch: "SDX" },
  { level: "Regulator", eu: "ESMA + nationale Behörden", us: "SEC / CFTC", ch: "FINMA" },
  { level: "Settlement Finality", eu: "EU Settlement-Finality-Regime", us: "US Securities & Payment Law", ch: "Schweizer FinfraG-Regime" },
];

export type GlossaryEntry = { term: string; definition: string };

export const GLOSSARY: GlossaryEntry[] = [
  {
    term: "CSD — Central Securities Depository",
    definition:
      "Zentralverwahrer, der Wertpapiere buchmäßig führt und die Position rechtlich verankert. Ohne CSD-Eintrag existiert das Papier praktisch nicht.",
  },
  {
    term: "SSS — Securities Settlement System",
    definition:
      "System, in dem Wertpapier- und Geldseite endgültig übertragen werden, meist als Delivery versus Payment.",
  },
  {
    term: "FMI — Financial Market Infrastructure",
    definition:
      "Sammelbegriff für Zahlungssysteme, CSDs, SSS, CCPs und Trade Repositories — nach den PFMI der BIS beaufsichtigt.",
  },
  {
    term: "Securities Issuance Infrastructure",
    definition:
      "Die eigentliche 'Asset-Druckerei': Emittent plus Register plus Emissionsplattform, die neue Wertpapiere entstehen lässt.",
  },
  {
    term: "Digital Asset Registry",
    definition:
      "Register für elektronische oder tokenisierte Wertpapiere, in Deutschland als Kryptowertpapierregister nach eWpG geführt.",
  },
  {
    term: "Settlement Finality",
    definition:
      "Rechtlicher Schutz, dass eine Übertragung nicht mehr rückabgewickelt werden kann — auch bei Insolvenz eines Teilnehmers.",
  },
  {
    term: "CCP — Central Counterparty",
    definition:
      "Tritt zwischen Käufer und Verkäufer, netted Positionen und verlangt Margin. Verwandelt Gegenparteirisiko in Infrastrukturrisiko.",
  },
  {
    term: "Book-Entry",
    definition:
      "Übertragung durch Umbuchung im Register statt durch physische Lieferung einer Urkunde.",
  },
];

export const CHAIN: string[] = [
  "Issuer",
  "Issuance",
  "Registration",
  "Trading",
  "Clearing",
  "Settlement",
  "Custody",
  "Asset Servicing",
  "Investor",
];
