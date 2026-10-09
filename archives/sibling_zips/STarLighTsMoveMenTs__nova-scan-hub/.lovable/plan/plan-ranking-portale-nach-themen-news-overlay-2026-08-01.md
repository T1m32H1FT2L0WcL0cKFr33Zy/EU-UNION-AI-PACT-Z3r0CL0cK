# Plan: Ranking-Portale nach Themen + News-Overlay

Ziel: pro Thema **33+ Top-Ranking-/Benchmark-Portale** kuratiert im Portal hinterlegen, thematisch navigierbar, plus News-Feed je Portal, lesbar als **Hover-Overlay direkt im Screen**.

## Themen-Achsen (je 33+ Quellen)

1. High-Scale / Elite Databases (ClickBench, DB-Engines, StarRocks, Tinybird, Gartner-Analysen, TPC, Benchmarks von ClickHouse/DuckDB/SingleStore/kdb+/TimeBase/HEAVY.AI …)
2. AI-Tools-Verzeichnisse & Rankings (There's An AI For That, Futurepedia, TopAI, AICPB, GoAI, Product Hunt AI …)
3. Agentic AI / KI-IDEs (SWE-bench, SWE-bench Pro/Scale, Terminal-Bench, Artificial Analysis, Cline/Cursor/Claude-Code Boards …)
4. AI Code Building (CodeSOTA, LLM-Stats, Frontend Code Arena, LMArena, Aider Leaderboard …)
5. Wissen & Coding-Frameworks (Vellum Leaderboard, OpenRouter Rankings, Onyx, HELM, LiveCodeBench …)
6. Technische Paper- & Architektur-Archive (arXiv cs.AI/cs.SE, PapersWithCode, HF Daily Papers, Semantic Scholar, Engineering-Blogs der Engines …)
7. Core-/Enterprise-Development-Hubs (Cisco DevNet, Telekom Developer, Nokia NSP, OpenText, Red Hat Developer Hub, CNCF Landscape, Backstage …)

Ist-Stand: aktuell 30 Quellen ohne Themen-Zuordnung, keine News-Tabelle. Beides wird ergänzt.

## Datenbank (Migration)

- `source_themes` — Slug, Name, Beschreibung, Icon, Sortierung
- `sources` erhält `theme_id`, `portal_type` (ranking | benchmark | leaderboard | archive | devhub), `news_url`
- `news_items` — Quelle, Titel, URL, Zusammenfassung, veröffentlicht-am, Tool-Bezug (optional), eindeutig pro URL
- Public-Read-Policies + GRANTs wie bei den bestehenden Tabellen, Admin-Write über `has_role`

## Seed

7 Themen und **231+ Quellen** (33+ je Thema) mit Autoritäts-Score, Slot-Nummern (Kapazität 1111 bleibt) und, wo vorhanden, RSS/News-URL.

## News-Aggregation

- Server-Function `refreshNews` lädt je Quelle die News-/RSS-URL (Firecrawl-Connector falls verfügbar, sonst direktes Fetch + Parsing), dedupliziert per URL und schreibt in `news_items`.
- Der bestehende Daily-Crawl-Hook (08:44 Berlin) ruft die News-Aktualisierung mit auf; "Crawl now" im Header ebenfalls.
- Ergebnis pro Lauf in `crawl_runs` protokolliert.

## UI

- Sidebar erhält eine **Themen-Ebene** über Groups/Categories: 7 Themen mit Portal-Zähler.
- Neuer Bereich "Ranking-Portale" als Tabelle/Grid: Portal, Typ, Autorität, letzter Crawl, News-Anzahl, Link.
- **Hover-Overlay:** Beim Überfahren einer Portal-Zeile öffnet ein Floating-Panel direkt am Cursor mit den letzten 5–8 News (Titel, Datum, Auszug, Link) — ohne Klick, ohne Seitenwechsel, per Tastatur/Fokus ebenfalls erreichbar.
- Zusätzlich ein kompakter globaler News-Ticker/Feed über allen Themen mit Filter nach Thema.

## Technische Details

- Neue Server-Functions in `src/lib/portal.functions.ts` (Themen, Portale mit News-Count) und `src/lib/news.functions.ts` (News je Quelle, global). Helfer/Parser in separaten `.server.ts`-Dateien, damit Server-Function-Module dünn bleiben.
- Overlay als eigene Komponente `src/components/portal/NewsHoverCard.tsx` (Radix HoverCard aus dem bestehenden UI-Set), Daten per lazy Query beim Hover.
- Bestehendes Design (Command-Center, Terminal-Ästhetik, Semantic Tokens) bleibt unverändert.
- Nebenbei: der Live-Countdown im Header wird hydration-sicher gemacht (Rendern erst nach Mount), das behebt die aktuelle Hydration-Warnung.
