# RK-085 — MASTERPLAN.md

**Typ:** .md · **Umfang:** 559 Wörter (~1.6 Seiten) · **Quelle:** EU-UNION-AI-PACT-Z3r0CL0cK-1.0.0(1)

---

# MASTERPLAN — EU-UNION-AI-PACT-Z3r0CL0cK (konsolidiert, partnerneutral)

Stand: 2026-08-24 · Autor der Herkunft: Daniel Pohl (EU-Union-Kommission-Kontext)
Nachweis: `PRODUCTION_ID.json`, `docs/PROVENANCE.md`, `docs/INDEX.md`

---

## 0. Leitsätze

1. **Partnerneutralität zuerst.** Kein Vendor darf strukturell erzwungen sein. Ein
   Partner fällt weg → Registry-Eintrag auf `DECOUPLED`, System bleibt grün.
2. **Ein Repository, ein Gate.** Alles, was in den 14 Sessions entstanden ist, lebt
   in einem Baum mit einem gemeinsamen Quality-Gate.
3. **Nachweisbarkeit.** Jede Datei ist gehasht und indexiert; die Produktions-ID
   ändert sich genau dann, wenn sich der Inhalt ändert.
4. **Keine Geheimnisse im Baum.** Tokens kommen aus der Umgebung, werden nie
   serialisiert, abgekoppelte Partner-Einträge werden gar nicht materialisiert.

---

## 1. Zielarchitektur (Ist-Stand nach dieser Konsolidierung)

| Schicht | Inhalt | Ort |
| --- | --- | --- |
| Skill Fabric | Skill-Registry, Fabric-Orchestrierung | `src/ai_skill_fabric/` |
| Agent Mesh | Agenten-Mesh, Routing | `src/mesh/` |
| Research | Deep-Research-Orchestrierung, Konzepte | `src/research/`, `research/concepts/` |
| Finance | Universe, Gateway, **Partner-Registry**, Connectors, MA-TIS, Zeptar | `src/finance/` |
| Compliance | EU-AI-Act-Checker, Audit, Ledger | `src/compliance/` |
| Tools | Build, Health, Index, Provenance, Decouple-Check, Redaction | `tools/` |
| Deploy | EU-Trading-Dashboard, Complete-Seiten | `deploy/`, `deploy_complete/` |
| Docs | Index, Provenance, Masterplan, Session-Analyse, Audit, Manifeste | `docs/` |
| Archive | Session-Archive, Sibling-ZIPs | `archives/` |

## 2. Quality-Gate (verbindlich, in dieser Reihenfolge)

```bash
python -m pytest -q
python -m ruff check src tests tools
python -m ruff format --check src tests tools
python -m mypy src
python src/compliance/eu_act_check.py .
python tools/decouple_check.py          # Partnerneutralität
python tools/health_check.py --json
python tools/index_builder.py --check   # Index aktuell?
python tools/provenance.py --verify     # Produktions-ID gültig?
python tools/build_complete.py          # regeneriert Reports/Seiten
```

Regel: Ein roter Schritt bricht ab; `build_complete.py` läuft erst, wenn alles
davor grün ist, und regeneriert `docs/build_complete_report.json`,
`docs/complete.html`, `docs/audit.html`, `docs/source_manifest.md`,
`logs/decision_log.md`, `logs/explainability_ledger.jsonl`,
`deploy_complete/index.html`.

## 3. Indexierung (Zeile / Block / Wort)

`tools/index_builder.py` erzeugt `docs/index.json` (maschinenlesbar) und
`docs/INDEX.md` (lesbar) mit: Dateien, Zeilen, Code-/Leerzeilen, Blöcken
(leerzeilengetrennt, mit Start-/Endzeile und Überschrift), Wörtern, Unique-Wörtern,
Zeichen, Bytes, SHA-256 je Datei, Rollups je Kategorie und Endung sowie
Top-Wortfrequenzen. `--check` erkennt einen veralteten Index.

## 4. Produktions-Identität

`tools/provenance.py` hasht jede Datei, bildet einen domänenseparierten
Merkle-Root und leitet daraus ab:

* `production_id = EUU-DP-<YYYYMMDD>-<merkle[:12]>`
* `production_uuid = uuid5(namespace, merkle_root)`

Artefakte: `PRODUCTION_ID.json`, `docs/provenance_manifest.json`,
`docs/PROVENANCE.md`. Prüfung: `python tools/provenance.py --verify` — nennt bei
Abweichung genau die geänderten Dateien.

## 5. Roadmap

### Phase 1 — abgeschlossen mit dieser Änderung
* Zusammenführung beider Repositories, Kollisionen aufgelöst.
* Deutsche-Börse-Daten deaktiviert, API abgekoppelt, Rückfall-Check verdrahtet.
* Partner-Registry, Index, Produktions-ID/Provenance, Masterplan, Session-Analyse.

### Phase 2 — als Nächstes empfohlen
* Secrets bereinigen/rotieren (nur von Daniel durchführbar, siehe
  `docs/PARTNER_DECOUPLING.md`, Abschnitt 4).
* Ersatz-Marktinfrastruktur-Adapter gegen die generische, venue-neutrale
  Settlement-/Trading-Schnittstelle implementieren (ein Kandidat pro Kategorie).
* Index- und Provenance-Prüfung in CI erzwingen, damit veraltete Artefakte den
  Merge blockieren.

### Phase 3 — Ausbau
* MA-TIS/Zeptar-Scan auf den gesamten konsolidierten Baum ausweiten und die
  Kategorien in den Compliance-Report übernehmen.
* EU-Trading-Dashboard an die Registry binden, damit nur aktive Partner erscheinen.
* Nextcloud-Spiegel partnerneutral neu aufbauen.

## 6. Risiken

| Risiko | Gegenmaßnahme |
| --- | --- |
| Partnerbezug kehrt über generierte Artefakte zurück | `tools/decouple_check.py` im Gate, Allowlist nur für Audit-Dokumente |
| Index/Provenance veralten | `--check` bzw. `--verify` im Gate und in CI |
| Alte Tokens bleiben im Secret-Store | Bundle-Filter im Code + Rotation durch Daniel |
| Historie enthält weiterhin Partnerbezüge | bewusst nicht umgeschrieben; aktueller Baum ist sauber |


---
*RK-085 · Teil V · Beginn S. 1382*
