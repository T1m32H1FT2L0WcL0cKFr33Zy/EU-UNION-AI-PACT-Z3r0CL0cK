# Provenance — Produktions-ID und Herkunftsnachweis

| Feld | Wert |
| --- | --- |
| Produktions-ID | `EUU-DP-20260924-5EAFC628DB47` |
| Produktions-UUID | `2737350a-c257-52c0-bba8-7bcc880f7da6` |
| Merkle-Root (SHA-256) | `5eafc628db4737c1cebf755295cd57cad3ad91ccfe2f9fabf8d0aa2ffd4138df` |
| Verfahren | `sha256/domain-separated-binary-merkle` |
| Dateien | 369 |
| Bytes | 10932933 |
| Erstellt am | 2026-09-24 |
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
