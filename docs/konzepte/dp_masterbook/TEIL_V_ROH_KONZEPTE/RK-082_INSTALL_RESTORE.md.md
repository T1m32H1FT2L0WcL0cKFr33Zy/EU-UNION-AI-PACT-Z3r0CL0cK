# RK-082 — INSTALL_RESTORE.md

**Typ:** .md · **Umfang:** 574 Wörter (~1.6 Seiten) · **Quelle:** EU-UNION-AI-PACT-Z3r0CL0cK-1.0.0(1)

---

# Installation & Wiederherstellung (S10 — HCR-IR)

Dieses Dokument beschreibt, wie das Projekt **installiert** und aus einem
**git bundle + Provenanz-Manifest-Snapshot wiederhergestellt** wird. Die
Wiederherstellung ist der zentrale Mechanismus, um die Originalität und
Integrität des Werks zu jedem Zeitpunkt nachzuweisen (Leitprinzip:
*Veredeln, ergänzen, bewahren*).

> **Zwei Ebenen der Integrität:**
> 1. **Kern-Anker** (`docs/veredelung/core_anchor.json`) — schützt die 13
>    geschützten Kern-Pfade; bleibt bei gewöhnlicher Veredelung stabil.
> 2. **Vollbaum-Snapshot** (`PRODUCTION_ID.json` + `docs/provenance_manifest.json`)
>    — Originalitätsstatement über den gesamten Baum; wird am Ende jedes
>    Schritts neu erzeugt und mit dem Commit fixiert.

## 1. Voraussetzungen

- **Python** ≥ 3.10 (CI verwendet 3.12)
- **git**
- Optional für die volle Quality-Gate: `pip install -e ".[dev]"`
  (installiert `pytest`, `ruff`, `mypy`, `tomli`)

## 2. Installation (aus dem Git-Repository)

```bash
# 1. Repository klonen
git clone <repo-url> iholylac
cd iholylac

# 2. Abhängigkeiten installieren
pip install -e ".[dev]"

# 3. Integrität verifizieren (die vier Quality-Gates)
python3 tools/anchor_check.py                      # Kern-Anker
PYTHONPATH=src python3 src/compliance/eu_act_check.py .   # EU-Akt
python3 tools/decouple_check.py                     # Decoupling
python3 tools/provenance.py --root . --verify       # Vollbaum-Snapshot
```

Alle vier Gates müssen **PASS / GREEN / verified** melden.

## 3. Wiederherstellung (aus git bundle + Provenanz-Snapshot)

Ein **git bundle** ist ein portabler, selbstenthaltener Archiv des
Git-Repositories (komplette Historie + alle Refs). Zusammen mit dem
Provenanz-Manifest-Snapshot (der im Repo committed ist) ermöglicht er eine
vollständige, integritätsgesicherte Wiederherstellung.

### 3.1 Bundle erstellen (Backup / Archiv)

```bash
git bundle create iholylac.bundle --all
git bundle verify iholylac.bundle     # "The bundle records a complete history."
```

### 3.2 Aus dem Bundle wiederherstellen

```bash
# 1. Bundle klonen (erstellt ein frisches Repository)
git clone iholylac.bundle iholylac-restored
cd iholylac-restored

# 2. Abhängigkeiten installieren
pip install -e ".[dev]"

# 3. Integrität verifizieren
python3 tools/anchor_check.py                 # muss PASS melden
python3 tools/provenance.py --root . --verify # muss "provenance verified" melden
```

**Erwartetes Ergebnis** (tatsächlich ausgeführt, s. [Restore-Test](#4-restore-test)):

```
$ python3 tools/anchor_check.py
ANCHOR CHECK: PASS (anchor_version 1, 13 protected files, core root 88f61470c85b5dc7…)

$ python3 tools/provenance.py --root . --verify
provenance verified: EUU-DP-20261009-7FFFC892F408
merkle root: 7fffc892f4082d81f8ba3f680157136d00143bbf45281d19d6d66823e6cc015d
```

### 3.3 Warum das funktioniert

- Das **git bundle** enthält die komplette Historie und alle Refs; ein
  `git clone` des Bundles stellt den exakten, committeden Baum wieder her.
- Der **Provenanz-Snapshot** ist committed und bindet jede Datei an die
  `production_id`. Da der Snapshot am Ende jedes Schritts aus dem
  committeden Baum erzeugt wird, stimmt der wiederhergestellte Baum mit dem
  Snapshot überein → `provenance --verify` meldet `verified`.
- Der **Kern-Anker** schützt die 13 geschützten Pfade; da diese committed
  sind, meldet `anchor_check` `PASS`.

## 4. Restore-Test

Der Restore-Test ist automatisiert und liegt im Repo:
[`tests/test_restore.py`](../../tests/test_restore.py).

Er führt den kompletten Pfad aus — Bundle erstellen → Bundle verifizieren →
klonen → Kern-Anker verifizieren → Provenanz verifizieren — und schlägt
fehl, wenn eine Stufe nicht wie erwartet verifiziert.

```bash
# Standalone (ohne pytest)
python3 tests/test_restore.py
# Erwartet: Restore-Test: PASS (bundle -> clone -> anchor PASS + provenance verified)

# Oder über pytest (CI)
pytest tests/test_restore.py -v
```

**Tatsächlicher Lauf** (S10):

```
$ python3 tests/test_restore.py
Restore-Test: PASS (bundle -> clone -> anchor PASS + provenance verified)
```

## 5. Zusammenfassung

| Schritt | Befehl | Erwartet |
|---------|--------|----------|
| Bundle erstellen | `git bundle create iholylac.bundle --all` | Bundle-Datei |
| Bundle verifizieren | `git bundle verify iholylac.bundle` | "complete history" |
| Wiederherstellen | `git clone iholylac.bundle iholylac-restored` | frisches Repo |
| Kern-Anker | `python3 tools/anchor_check.py` | PASS |
| Provenanz | `python3 tools/provenance.py --root . --verify` | verified |
| Restore-Test | `python3 tests/test_restore.py` | PASS |


---
*RK-082 · Teil V · Beginn S. 1376*
