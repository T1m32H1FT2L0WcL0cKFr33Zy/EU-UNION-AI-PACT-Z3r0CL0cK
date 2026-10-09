# Index Proof of Concept

Generiert 2026-09-23 aus dem Quell-Transkript
(`pasted-1790121149723.txt`, SHA-256 `48db973f…9b1743`).

Vollständiger maschinenlesbarer Index: `index-proof.json`
(woerter, buchstaben, zeilen-hashes, leitsatz-zeilenpositionen).

## Statistik

| Metrik | Wert |
|---|---|
| Zeilen | 7.892 |
| Wörter | 24.822 |
| Unique Wörter | 4.293 |
| Buchstaben | 158.453 |
| Häufigste Buchstaben | e, n, i, t, r, s |

## Leitsatz-Index (Zeilenpositionen)

`index-proof.json → leitsaetze` enthält pro Leitsatz die Zeilennummern,
z. B. „Quelle → Identität" (Muster `Quelle→Identität→Fähigkeit→
Verbindung→Funktion→Zustand→Variation`), „Meta-Architektur",
„Recovery Registry", „jede Verbindung kann validieren",
„kanonischen Kern", „Function- und Resource-Graph".

## Wort-Index

Top-100-Wortfrequenzen in `index-proof.json → top_words`;
dominante Begriffe: MCP (288×), SSE (346×), PXE (192×), iPXE (126×),
UEFI (120×), Ventoy (59×), BMC (59×), DHCPv6 (57×), Redfish (54×),
Kubernetes (45×) — spiegelt die Schwerpunkte Registry/Boot/Connect.

## Reproduktion

```bash
PYTHONPATH=src python3 -m freezy_cloud index <transkript> --out index-proof.json
```

Der `source_sha256` + `line_hashes` machen jede spätere Änderung des
Quelldokuments beweisbar (Index-Proof).
