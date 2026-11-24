# RK-121 — PROVENANCE.md

**Typ:** .md · **Umfang:** 174 Wörter (~0.5 Seiten) · **Quelle:** EU-UNION-AI-PACT-Z3r0CL0cK-1.0.0(1)

---

# Provenance — Produktions-ID und Herkunftsnachweis

| Feld | Wert |
| --- | --- |
| Produktions-ID | `EUU-DP-20261010-39C23860E9F0` |
| Produktions-UUID | `2769e153-1b70-57fc-9982-ab54afb2be98` |
| Merkle-Root (SHA-256) | `39c23860e9f0bcc75cb8f20022e704b7821f8bfd1c7c716496289475a203cec8` |
| Verfahren | `sha256/domain-separated-binary-merkle` |
| Dateien | 9967 |
| Bytes | 1046063312 |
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


---
*RK-121 · Teil V · Beginn S. 1421*
