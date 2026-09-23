# FreeZy Cloud

„Ventoy für Repositories" — universelle Artifact-Registry +
Netzwerk-Recovery-Kette + Meta-Graph für heterogene Infrastruktur.

## Schnellstart

```bash
cp .env.example .env          # Secrets setzen
docker compose up -d          # Artifact Keeper + Forgejo + Postgres + Netboot

PYTHONPATH=src python3 -m freezy_cloud index <quelltext.txt> --out docs/index-proof.json
PYTHONPATH=src python3 -m freezy_cloud registry --db freezy.db seed
PYTHONPATH=src python3 -m freezy_cloud planner manifest.json
python3 tests/test_freezy_cloud.py
```

## Dokumente (`docs/`)

| Datei | Inhalt |
|---|---|
| LINKS.md | Link-Tabelle: im Text vorhandene Links + aktualisierte Fachlinks, mit Zeitstempeln |
| CONCEPT_PAPER.md | Konzept, kanonischer Kern, Schichtenarchitektur |
| TOOLS_INTEGRATION.md | Tool-Rollen, Verbindungsnachweise, Ports |
| INSTALLATION.md | Git-/Docker-Installation, autark persistent |
| WHITEPAPER.md | Whitepaper (Architektur, Sicherheit, Roadmap) |
| ONE_PAGER.md | Einseiter |
| BEST_PRACTICE_REVIEW.md | Auffrischungs-/Vergleichsdokument |
| BARE_METAL_SELF_ENVIRONMENT.md | EndeavourOS Multi-OS Bare-Metal-Umgebung |
| RESEARCH_DATASETS.md | Installskripte & Datensätze (GitHub/Docker/HF), Sicherheitscheck |
| INDEX_PROOF_OF_CONCEPT.md | Wort-/Zeilen-/Buchstaben-/Leitsatz-Index |
| CATALOG.md | Unified Catalog: 87 Entitäten, Cross-Enable-Kanten, Prioritäten |
| COMPLETE_ARCHITECTURE.md | Kanonische Gesamtarchitektur (Planes, Boot-Broker, Iron Router) |
