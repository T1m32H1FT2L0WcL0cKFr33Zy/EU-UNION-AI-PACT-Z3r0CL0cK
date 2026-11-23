# Contributing — EU-UNION-AI-PACT-Z3r0CL0cK

Vielen Dank für dein Interesse an diesem Repository. Bitte beachte die folgenden verbindlichen Regeln, damit alle automatisierten Sicherheits-, Compliance- und Qualitäts-Gates grün bleiben:

## 1. Branch- & Pull-Request-Regeln
- Arbeite immer auf einem dedizierten Feature- oder Fix-Branch (niemals direkt auf `main`).
- Eröffne einen Pull Request gegen `main` für Code-, Security- und Architektur-Review.

## 2. Geschützter Kern (L0 Reference Anchor)
- Die 13 Kern-Dateien aus `docs/veredelung/core_anchor.json` werden durch `python3 tools/anchor_check.py` mittels SHA-256 Merkle-Root geschützt.
- Ändere diese Dateien nicht ohne explizite Genehmigung und zugehöriges Anchor-Update im selben PR.

## 3. Pflicht-Header für neue Quelldateien
Jede neu hinzugefügte `.py`-, `.ts`- oder `.js`-Datei muss innerhalb der ersten 15 Zeilen den Lizenz- und IP-Header enthalten (`PROPRIETARY & PATENTED TECHNOLOGY`, EUPL-1.2).

## 4. Verpflichtende lokale Qualitäts- & Sicherheits-Gates
Führe vor jedem Push folgende Prüfungen aus:

```bash
python3 tools/anchor_check.py
python3 src/compliance/eu_act_check.py .
python3 tools/decouple_check.py .
python3 -m ruff check src tests tools
python3 -m ruff format --check src tests tools
python3 -m mypy src
PYTHONPATH=src python3 -m pytest -q
python3 tools/generate_visual_trust.py --verify
```

## 5. Sicherheits- & Datenschutzgrundsätze
- Niemals echte Credentials, API-Tokens, Private Keys oder Produktionsdaten committen.
- Tests verwenden ausschließlich synthetische Testdaten und isolierte temporäre Verzeichnisse (`tmp_path`).
- Sicherheitslücken bitte gemäß `SECURITY.md` vertraulich melden.
