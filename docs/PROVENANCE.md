# Provenance — Produktions-ID und Herkunftsnachweis

| Feld | Wert |
| --- | --- |
| Produktions-ID | `EUU-DP-20261010-71B818FA5BD6` |
| Produktions-UUID | `f930b9c4-28ed-51a9-b9cf-f1000514a2db` |
| Merkle-Root (SHA-256) | `71b818fa5bd68aed3c81758d368ffc31c50445766d43906b825a4c5d70719f1b` |
| Verfahren | `sha256/domain-separated-binary-merkle` |
| Dateien | 9909 |
| Bytes | 1045687542 |
| Erstellt am | 2026-10-10 |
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
