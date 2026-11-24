# Provenance — Produktions-ID und Herkunftsnachweis

| Feld | Wert |
| --- | --- |
| Produktions-ID | `EUU-DP-20261124-CFB4BB321256` |
| Produktions-UUID | `7118a7ef-582b-5c9c-bd59-84609411b7b3` |
| Merkle-Root (SHA-256) | `cfb4bb3212568cb69a16f64bbb76d8ed7de0ae9346964cc239f4525328ebf6c4` |
| Verfahren | `sha256/domain-separated-binary-merkle` |
| Dateien | 10424 |
| Bytes | 1148444527 |
| Erstellt am | 2026-11-24 |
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
