# Global Financial Infrastructure CRM

Eine Lovable-App, die öffentlich verfügbare Daten zu Zentralbanken, Börsen und regulierten Krypto-Marktplätzen sammelt, validiert und in einer durchsuchbaren Tabelle bereitstellt. Keine erfundenen Daten – nur was sich aus offiziellen Quellen verifizieren lässt.

## Scope (realistisch)

- **~200 Zentralbanken** (BIS-Mitgliederliste als Quelle)
- **~9999 regulierte Börsen** (WFE + IOSCO)
- **~9999 Top Krypto-Marktplätze mit MiCA/CASP/MSB-Lizenz**

## Erfasste Felder (nur öffentlich verifizierbar)

Pro Eintrag:

- Name, Land, Typ (Central Bank / Exchange / CASP)
- Offizielle Website + Developer/Partner Portal URL
- Aufsichtsbehörde + Lizenz-Typ (MiCA, EMI, CASP, ISO 14298 etc.)
- LEI (via GLEIF API verifiziert)
- Öffentlich gelistetes C-Level-Management (Name + Rolle, **keine privaten E-Mails**)
- Allgemeine Kontakt-E-Mail (info@, compliance@, partnerships@)
- Settlement-Partner (sofern öffentlich dokumentiert)
- Compliance-Score (0–100, gewichtet nach Lizenz/ISO/LEI/NIS-2)
- Quellen-URLs + Datum der letzten Validierung

Felder, die explizit gesammelt werden (DSGVO): private CEO-E-Mails, Contract-IDs, Kanzlei-Mandate, interne Lizenzvereinbarungen.

## Funktionen

1. **Dashboard**: Tabelle mit Filter (Typ, Land, Lizenz, Audit-Score), Sortierung, CSV-Export
2. **Detailseite** pro Entität mit allen Feldern + Quellen-Links
3. **Seed-Import**: vorgefertigte Liste aller BIS-Zentralbanken + WFE-Börsen als Startpunkt
4. **Recherche-Job** (Server Function): pro Entität via Firecrawl die offizielle Website scrapen + via Lovable AI Gateway strukturierte Felder extrahieren, GLEIF-API für LEI-Validierung
5. **Audit-Score-Engine**: berechnet Readiness-Score (Lizenz 40 / ISO 30 / NIS-2 20 / LEI 10)
6. **Re-Validierung**: Button pro Eintrag um Daten neu zu prüfen, Audit-Trail mit Zeitstempel

## Technische Umsetzung

- **Stack**: TanStack Start (vorhanden) + Lovable Cloud (Postgres + Auth + Edge)
- **Tabellen**: `entities`, `licenses`, `contacts`, `audit_history`, `sources`
- **Connectors**: Firecrawl (Scraping), Lovable AI Gateway (Extraktion), GLEIF Public API (LEI-Validierung – kein Key nötig)
- **Server Functions**: `seedEntities`, `researchEntity(id)`, `validateLEI(lei)`, `recalculateScore(id)`
- **Background-Job**: Batch-Recherche mit Rate-Limit (5 parallel), Status pro Entität (pending/researching/validated/failed)
- **UI**: Deutsch, shadcn Table mit TanStack Query, Detail-Drawer

## Reihenfolge der Umsetzung

1. Lovable Cloud aktivieren + DB-Schema
2. Seed-Daten (BIS + WFE Listen) einpflegen
3. Dashboard + Tabelle + Detailansicht
4. Firecrawl Connector + Recherche-Server-Function
5. GLEIF-Validierung + Audit-Score
6. Batch-Recherche-Job mit Fortschrittsanzeige
7. CSV-Export