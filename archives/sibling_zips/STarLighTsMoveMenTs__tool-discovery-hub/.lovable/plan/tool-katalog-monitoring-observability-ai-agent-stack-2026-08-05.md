# Tool-Katalog: Monitoring, Observability & AI-Agent-Stack

Aus der hochgeladenen Liste (2428 Zeilen, ca. 300+ Tools/URLs) entsteht ein vollständig validierter Katalog — einmal als durchsuchbare Web-App, einmal als Download-Dateien (XLSX + CSV + Markdown).

## Was gebaut wird

### 1. Datenextraktion und Anreicherung (Pipeline im Sandbox)

Aus der TXT-Datei werden alle Tool-Namen und URLs extrahiert, dedupliziert und pro Tool angereichert:

- **Homepage-Check** — HTTP-Status, Redirects, tote Links markiert
- **GitHub/GitLab** — offizielles Repo, Stars, Lizenz, letzter Commit, letztes Release
- **AppImage / Binaries** — Release-Assets werden gescannt; direkte Download-URLs für `.AppImage`, `.deb`, `.rpm`, `.tar.gz`, Windows/macOS-Builds
- **Install-Befehle** — `curl | sh`-Skript, Helm-Chart, Docker-Compose, Snap/Flatpak/brew, sofern vorhanden
- **Docker** — verifizierter `docker pull …` (Docker Hub, GHCR, Quay)
- **Lizenz & Open-Source-Status** — SPDX-Kennung, dazu Kennzeichnung OSS / Source-available / Proprietär
- **Preis** — Pricing-Seite wird gescannt, konkreter Einstiegspreis erfasst (z. B. „$0 self-hosted / ab $19 pro Monat Cloud")
- **Self-Hosting** — Ja / Nein / Nur Enterprise
- **Ähnliche Tools 2026** — pro Kategorie neue Alternativen ergänzt, die nicht in der Liste stehen

Jedes Feld bekommt ein Verifizierungs-Flag (geprüft / nicht auffindbar), damit nichts erfunden wirkt.

### 2. Kategorien

Monitoring & Metrics · Logging · Tracing/APM · Error Tracking · Uptime/Status · OpenTelemetry-Core · AI-SRE-Agenten · Agent-Frameworks · MCP-Server & Registries · Chat-Assistenten/UIs · Research-Agenten · RAG & Memory · LLM-Runtimes · No-Code Agent Builder · AI-IDEs & Coding-Agenten · API-Gateways/Portale

### 3. Web-App (Katalog)

- Startseite `/` mit Katalog: Suche, Kategoriefilter, Toggle für Open Source, Self-Hosting, kostenlos, AppImage vorhanden, Docker vorhanden
- Tabellen- und Kartenansicht, Sortierung nach Stars/Name/Preis
- Detailseite pro Tool `/tool/$slug` mit allen Links, Copy-Button für Install-Befehl und `docker pull`, Download-Buttons für AppImage/Binaries
- Kategorie-Übersichtsseite mit Zählern
- Deutsche Oberfläche, englische Tool-Beschreibungen
- Statisches JSON-Dataset im Repo — keine Datenbank nötig, schnell und offline lauffähig
- Dunkles Terminal-/Ops-Design (Mono-Akzente, klare Statusfarben), kein generischer Purple-Gradient

### 4. Download-Artefakte

Unter `/mnt/documents`:
- `tools-katalog.xlsx` — ein Blatt pro Kategorie plus Gesamtblatt, farbcodierte Lizenz-/Preis-Spalten
- `tools-katalog.csv` — flache Vollversion
- `tools-katalog.md` — lesbare Fassung mit allen Install-Befehlen
- In der App als Download-Buttons verlinkt

## Technische Umsetzung

- Parsing und Anreicherung mit Python im Sandbox (parallelisierte HTTP-Requests, GitHub/GitLab-REST-API, Docker-Hub-API, Registry-Checks); Pricing-Seiten über den Web-Fetch-Dienst
- Ergebnis wird als `src/data/tools.json` plus TypeScript-Typen ins Projekt geschrieben
- TanStack-Start-Routen: `src/routes/index.tsx` (Katalog), `src/routes/tool.$slug.tsx`, `src/routes/kategorien.tsx`; Filterlogik clientseitig
- shadcn-Komponenten für Tabelle, Badges, Filter; Design-Tokens in `src/styles.css`
- SEO-Head pro Route (Titel, Description, OG/Twitter)
- XLSX-Erzeugung mit openpyxl, jede Seite vor Auslieferung visuell geprüft

## Umfang und Grenzen

- Automatisierte Validierung über alle Einträge; wo ein Anbieter Preise nur „auf Anfrage" nennt, steht das explizit so drin statt einer Schätzung
- Rein werbliche Tracking-URLs aus der Liste werden auf die Kanonical-Domain normalisiert
- Erwartete Laufzeit: mehrere Durchläufe für Scan und Anreicherung, danach App-Bau
