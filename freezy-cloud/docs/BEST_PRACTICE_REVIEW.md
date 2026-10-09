# FreeZy Cloud — Best-Practice-Review (Auffrischung des Konzepts)

Stand 2026-09-23. Geführt als Vergleich: Original-Konzept bleibt
unverändert referenziert (Transkript SHA-256 `48db973f…9b1743`); diese
Liste dokumentiert, was ich verschönern/auffrischen würde — ohne das
Konzept zu verlassen. Beide Seiten bleiben up-to-date: Änderungen am
Transkript ändern den `index-proof.json`-Hash, Änderungen hier landen
in diesem Dokument.

| # | Konzept-Passage (Ist) | Best-Practice-Auffrischung (Soll) |
|---|---|---|
| 1 | „Ventoy für Repos" als loses Bild | Konkretisiert zu: Git-Forge + Universal-Artifact-Registry + OCI-Registry + ISO-Store + Provenance-Index (kein Einzeltool) |
| 2 | Recovery als generische Fallback-Idee | Formalisiert als Stufenmodell L0–L6 mit klarer Verantwortung je Stufe |
| 3 | „IPv6 im Bootloader" | Präzisiert: UEFI-Netzwerkstack liefert IPv6; DHCPv6 Option 59/60 (RFC 5970) liefert Boot-URL; HTTPS statt TFTP |
| 4 | Viele Begriffe nebeneinander (Segment, Projection, Variant, Router, …) | Auf neun kanonische Objekte reduziert; Rest wird Interface-Synonym |
| 5 | Verbindungen als Idee | Verbindungen als **nachweisbarer Edge-Typ**: Protokoll + Timestamp + Evidenz (Healthcheck/TLS/Hash) |
| 6 | Große Gesamtarchitektur | Erst ein vertikaler PoC-Pfad beweisen (`PeeringDB→…→Close Loop`), dann Projektoren erweitern |
| 7 | Tools-Sammlung ohne Ordnung | Schichtenmatrix mit Rolle/Contract (TOOLS_INTEGRATION.md) + datierte Link-Tabelle (LINKS.md) |
| 8 | Sicherheit implizit | Explizit: gepinnte Versionen, Quarantäne-Scans, Signaturen, .env-Secrets, ISO-Checksummen |
| 9 | „Alles orchestrieren" | Deterministisch: `manifest.json` → Planner erzeugt Build-Stages — auditierbar statt ad-hoc |
| 10 | Hypothetische Wirkung | Messbar: `index-proof.json` bindet Leitsätze an Zeilen; `registry graph` zeigt validierte Pfade |

## Vergleichs-Dokumentation

- Originalkonzept: Transkript-Attachment (read-only, sha256-gebunden).
- Aufgefrischtes Konzept: `CONCEPT_PAPER.md` + dieser Review.
- Sync-Mechanismus: `python -m freezy_cloud index <neues-transkript>`
  → Diff der `line_hashes` zeigt geänderte Passagen; neue Leitsätze
  werden in `index.py:LEITSATZ_PATTERNS` ergänzt.
