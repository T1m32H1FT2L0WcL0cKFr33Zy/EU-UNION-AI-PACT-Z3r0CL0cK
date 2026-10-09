# Proof Tool

Prüft die MONEYFLUSS-/Fahrradfinanzierung-Konzeptdokumente auf:

- **URL-Extraktion und Duplikate** – alle URLs in Reihenfolge des ersten
  Auftretens, mit Quelle, Zeile und Kontext; exakte und normalisierte
  Duplikate (www./Schema/abschließender Slash) werden getrennt gemeldet.
- **Erreichbarkeit** – parallele HTTP-Prüfung (HEAD mit GET-Fallback),
  Klassifizierung: ok, redirect, client_error, server_error, unreachable,
  mock (interne TLDs/private IPs) und placeholder (example.com, MOCK, ...).
- **Finanzszenarien** – verifiziert die Tabelle in Abschnitt
  „4. Finanzszenarien": Netto = Monats-Cashflow − Jahreserträge,
  konstante Quoten (6 % bzw. 20 % des Kreditvolumens) und warnt vor der
  Vermischung von Monats- und Jahreswerten.

## Installation

```bash
pip install -r requirements.txt   # requests (Pflicht), reportlab (optional für PDF)
```

Python 3.10+, sonst nur Standardbibliothek.

## Verwendung

```bash
python proof_tool.py extract input/*.md
python proof_tool.py check input/*.md [--offline]
python proof_tool.py verify-scenarios "input/MONEYFLUSS*.md"
python proof_tool.py report input/*.md --out output [--pdf] [--offline]
```

`report` schreibt `report.md`, `report.json` und `urls.csv` in das
Ausgabeverzeichnis; mit `--pdf` zusätzlich `report.pdf` (nur wenn
reportlab installiert ist).

## Exit-Codes

- `0` – keine Befunde (keine unerreichbaren URLs, keine Platzhalter,
  keine Duplikate, keine fehlgeschlagenen Szenario-Prüfungen)
- `1` – mindestens ein Befund; `--no-fail` erzwingt `0`.

## Tests

```bash
pytest tests/
```
