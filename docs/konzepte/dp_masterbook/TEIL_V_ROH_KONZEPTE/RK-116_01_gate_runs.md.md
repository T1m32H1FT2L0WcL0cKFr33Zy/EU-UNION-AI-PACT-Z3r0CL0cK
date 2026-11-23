# RK-116 — 01_gate_runs.md

**Typ:** .md · **Umfang:** 235 Wörter (~0.7 Seiten) · **Quelle:** EU-UNION-AI-PACT-Z3r0CL0cK-1.0.0(1)

---

# 01 — Gate-Läufe (Quality-Gates)

Tatsächliche Läufe der vier Quality-Gates, die in der CI
(`.github/workflows/quality-gate.yml`) pro PR ausgeführt werden.
Alle vier Gates **PASS**.

> **Reproduktion:** Alle Befehle aus dem Repo-Root. Die CI installiert
> `pip install -e ".[dev]"` (Python 3.12); lokal genügt `python3` mit
> `PYTHONPATH=src` für die Compliance-Module.

## 1. Anker-Check (`tools/anchor_check.py`)

Schützt die 13 geschützten Kern-Pfade (L0-Anker).

```
$ python3 tools/anchor_check.py
ANCHOR CHECK: PASS (anchor_version 1, 13 protected files, core root 88f61470c85b5dc7…)
```

**Ergebnis:** PASS — der Kern-Anker ist intakt.

## 2. EU-Akt-Souveränitäts-Check (`src/compliance/eu_act_check.py`)

Prüft die EU-AI-Act-Souveränitäts- und Grundrechts-Checks (verbotene
Muster, Pflicht-Dokumente).

```
$ PYTHONPATH=src python3 src/compliance/eu_act_check.py .
{
  "status": "GREEN",
  "checks": [
    "Dokument 'logs/decision_log.md' vorhanden.",
    "Dokument 'SYSTEM_CONSTITUTION.md' vorhanden.",
    "Dokument 'SOP_DEEP_RESEARCH.md' vorhanden.",
    "Projekt erfüllt Souveränitäts- und Grundrechts-Checks."
  ],
  "violations": []
}
```

**Ergebnis:** GREEN — keine Verletzungen.

## 3. Decoupling-Check (`tools/decouple_check.py`)

Stellt sicher, dass die Veredelungsmodule (Add-ons) nicht in den
geschützten Kern koppeln (S4b).

```
$ python3 tools/decouple_check.py
Decoupling check: PASS
```

**Ergebnis:** PASS (Exit-Code 0).

## 4. Provenienz-Verifikation (`tools/provenance.py --verify`)

Verifiziert den Vollbaum-Snapshot (L0-Originalitätsstatement).

```
$ python3 tools/provenance.py --root . --verify
provenance verified: EUU-DP-20261009-4750F6D0103E
merkle root: 4750f6d0103ea4c4711c26fb055efe03437c95794f8b08ba13962222fadb52cd
```

**Ergebnis:** verified — der Vollbaum-Snapshot ist intakt.

## Zusammenfassung

| Gate | Befehl | Ergebnis |
|------|--------|----------|
| Anker-Check | `python3 tools/anchor_check.py` | PASS |
| EU-Akt-Check | `PYTHONPATH=src python3 src/compliance/eu_act_check.py .` | GREEN |
| Decoupling-Check | `python3 tools/decouple_check.py` | PASS |
| Provenienz-Verifikation | `python3 tools/provenance.py --root . --verify` | verified |


---
*RK-116 · Teil V · Beginn S. 1416*
