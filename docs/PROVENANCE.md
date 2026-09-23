# Provenance — Produktions-ID und Herkunftsnachweis

| Feld | Wert |
| --- | --- |
| Produktions-ID | `EUU-DP-20260923-843B30A18DCB` |
| Produktions-UUID | `7263d42c-4b31-50b8-a40a-d49de9b196ef` |
| Merkle-Root (SHA-256) | `843b30a18dcbe8d2e1b955f749b0f2251dd486c27ae51d28d078fc5b734e8d2c` |
| Verfahren | `sha256/domain-separated-binary-merkle` |
| Dateien | 392 |
| Bytes | 11039625 |
| Erstellt am | 2026-09-23 |
| Autor | Daniel Pohl |
| Rolle | Author and originator, part of the EU-Union Commission context |
| Organisation | EU-UNION-AI-PACT |
| Repository | `T1m32H1FT2L0WcL0cKFr33Zy/EU-UNION-AI-PACT-Z3r0CL0cK` |
| Regulatorischer Rahmen | EU AI Act, EU Digital Services Act, GDPR |

## Erklärung zur Originalität

This tree is the original work of Daniel Pohl. The Merkle root below binds every indexed file to this production identifier; any later modification produces a different identifier.

## Partnerunabhängigkeit

Partner-neutral: no single market-infrastructure partner is required to operate this system. Decoupled partners are listed in src/finance/partners.py.

## Prüfung

```bash
python tools/provenance.py --verify
```

Die Prüfung berechnet alle Datei-Hashes neu, baut den Merkle-Root erneut auf und vergleicht ihn mit `PRODUCTION_ID.json`. Die Einzelhashes stehen in `docs/provenance_manifest.json`.
