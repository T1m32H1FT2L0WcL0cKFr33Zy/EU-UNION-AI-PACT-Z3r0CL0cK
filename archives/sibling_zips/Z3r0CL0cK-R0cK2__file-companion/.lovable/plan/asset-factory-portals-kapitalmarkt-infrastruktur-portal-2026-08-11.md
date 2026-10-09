# Asset Factory Portals — Kapitalmarkt-Infrastruktur-Portal

Aus Datei 1 (Börsen-Registrierung / "Asset-Notendruckerei") wird die Struktur, aus Datei 2 wird das Format: ein kuratiertes Portal-Verzeichnis mit Kategorien, Karten, Links und Filterung — aber mit anderen, thematisch passenden Anbietern und Registern (keine Wiederholung der Compliance-/DAO-/RWA-Liste aus Datei 2).

## Was gebaut wird

Eine Single-Page-App (Startseite `/`) mit:

1. **Hero** — "Die Emissions- und Registrierungsfabrik des Kapitalmarktes", Kurzerklärung: Notendruckerei ≠ Börse.
2. **Wertschöpfungskette als visuelle Leiste** — Issuer → Issuance → Registration (Listing / CSD / DLT-Registry) → Trading → Clearing → Settlement → Custody → Asset Servicing → Investor. Klick auf eine Stufe filtert die Portale darunter.
3. **Portal-Verzeichnis** — Karten mit Name, Betreiber, Jurisdiktion (EU / US / CH / Global), Ebene der Kette, Kurzbeschreibung, externer Link. Suche über Freitext + Filter nach Ebene und Jurisdiktion.
4. **Registrierungs-Matrix** — Tabelle "Was wird registriert / Wer macht es / Beispiel" (aus Datei 1), responsiv.
5. **Exchange & Listing Matrix** — Tabelle EU/DE, USA, Schweiz je Ebene (Listing Admission, Surveillance, Clearing, Settlement, CSD, Cash Settlement, Custody, Corporate Actions, Tokenized, Regulator).
6. **Glossar / Suchbegriffe** — CSD, SSS, FMI, Issuance Infrastructure, Digital Asset Registry, Settlement Finality.

## Portal-Kategorien (Inhalt)

Kuratierte, öffentlich erreichbare Portale je Ebene, u. a.:

- **Money / Central Bank Infrastructure**: ECB Banknoten- & TARGET-Services, T2/T2S, Fedwire, SNB SIC, BIS CPMI/FMI-Standards
- **Securities Issuance / Emission**: ISIN-Vergabestellen (ANNA/WM Datenservice, national numbering agencies), Emittenten-Portale der Börsen, LEI-Vergabe (GLEIF)
- **Listing Venues & Zulassung**: Frankfurt/Xetra Listing, Euronext, Nasdaq/NYSE Listing Center, SIX Listing, LSE, Wiener Börse
- **CSD / Verwahrung & Register**: Clearstream, Euroclear, DTCC, SIX SIS, ESMA CSD-Register
- **Clearing (CCP)**: Eurex Clearing, LCH, SIX x-clear, OCC/FICC-Übersichten, ESMA CCP-Register
- **Settlement & Finality**: T2S, DTC Settlement, SIC, Settlement-Finality-Verzeichnisse
- **Digital Securities / DLT-Register**: Deutsche Börse D7, SDX, eWpG-Kryptowertpapierregister-Übersicht (BaFin), DLT-Pilotregime-Register (ESMA)
- **Asset Servicing / Corporate Actions**: Transfer-Agent- und Corporate-Actions-Portale, Proxy-/Shareholder-Record-Services
- **Aufsicht & offizielle Register**: BaFin-Unternehmensdatenbank, ESMA-Register, SEC EDGAR, FINMA-Bewilligungsträger, Prospektregister

Für jedes Portal: Zweck in einem Satz, Ebene, Jurisdiktion, "Wofür nutzen".

## Design

Institutionelle Finanzmarkt-Ästhetik: dunkles Anthrazit/Petrol-Fundament, präzise Mono-Akzente für Codes/Ebenen, Serif-Headlines, dünne Linien und Ketten-Diagramme statt Verläufe. Alle Farben als semantische Tokens in `src/styles.css`.

## Technisches

- `src/routes/index.tsx` ersetzt den Platzhalter; eigenes `head()` mit Titel/Description/OG.
- Daten als typisierte Konstanten in `src/data/portals.ts` (Portal[], MatrixRow[], ChainStep[]) — kein Backend, kein Login.
- Komponenten: `ChainDiagram`, `PortalFilters`, `PortalCard`, `MatrixTable`, `Glossary` in `src/components/`.
- Filter-/Suchstate lokal per `useState`/`useMemo`; alle externen Links `target="_blank" rel="noopener noreferrer"`.
- Sprache: Deutsch.
