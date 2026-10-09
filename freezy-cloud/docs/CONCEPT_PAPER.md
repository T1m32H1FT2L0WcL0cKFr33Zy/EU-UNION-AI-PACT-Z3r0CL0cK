# FreeZy Cloud — Concept Paper

Version 0.1 · 2026-09-23 · Semantisch-synchronisiert gegenüber dem Quell-Transkript
(7892 Zeilen, SHA-256 `48db973f…9b1743`, siehe `index-proof.json`).

## 1. Ausgangsidee (Treue zum Originalkonzept)

Ausgangspunkt war die Frage: *„Ventoy für Repositories?"* — ein Medium, das
nicht nur ISO-Images, sondern ganze Software-Quellen (Git, OCI, APT, RPM,
Helm, Modelle, SDKs, Dokumentation, Benchmarks) katalogisiert und
bereitstellt. Im Verlauf wuchs daraus ein mehrstufiges System:

1. **Registry-Schicht** — universelle Artifact-Registry
   (Artifact Keeper; alternativ Nexus/Artifactory/Harbor) mit Provenance,
   Hashes und Signaturen.
2. **Recovery-Schicht** — mehrstufige Fallback-Kaskade L0–L6
   (Service-Restart → Recovery-Partition → PXE/iPXE → Bare-Metal-Provisioning
   → BMC/Out-of-Band → lokaler Mirror → USB/SSD).
3. **Boot-Kette** — `UEFI → IPv6 → DHCPv6 (RFC 5970) → HTTP(S) Boot →
   iPXE → Recovery Registry → Manifest → Recovery`.
4. **Meta-Schicht** — alle heterogenen Systeme (MCP, APIs, Datenbanken,
   Cloud, Bare Metal, Kubernetes, Rechenzentren, IXPs, HPC, Router,
   Telemetrie) werden auf einen gemeinsamen Objektgraphen projiziert.

## 2. Kanonischer Kern (korrigiert, minimal gehalten)

Der Transkript-Schluss warnt selbst vor zu viel Abstraktion. Der
kanonische Kern beschränkt sich deshalb auf neun Objekte:

| Objekt | Frage | Beispiel |
|---|---|---|
| Identity | Wer/was ist es? | `node-001` (Homeserver) |
| Resource | Wo ist es / was stellt es bereit? | Manifest-URL, ISO, Repo |
| Capability | Was kann es? | `uefi-https-boot` |
| Interface | Wie spricht man es an? | REST, Redfish, MCP, iPXE |
| Assembly | Wie wird zusammengefügt? | Compose-Stack, Cluster |
| Function | Welche nutzbare Funktion entsteht? | „Node wiederherstellen" |
| Path | Wie wird die Funktion realisiert? | `UEFI→IPv6→DHCPv6→HTTPS→iPXE` |
| Dock | Externer Ein-/Ausgang | API-Endpoint, Peering, Upstream-Proxy |
| Loop | Wie wird der Zustand aktualisiert? | Validate → Telemetry → Reconcile |

Leitsatz (aus dem Transkript übernommen):
> **„Jede Verbindung kann validiert und variiert werden, ohne die
> zugrunde liegende Funktionalität zu klonen."**

Wiederkehrendes Muster über alle Domänen:
`Quelle → Identität → Fähigkeit → Verbindung → Funktion → Zustand → Variation`.

## 3. Architektur in Schichten

```
Layer 6  META-GRAPH      Identity/Resource/Capability/... (SQLite index)
Layer 5  ORCHESTRATION   Master Planning Agent (manifest.json → Stages)
Layer 4  REGISTRY        Artifact Keeper + Forgejo + OCI + Provenance
Layer 3  CONNECT         API-Gateway, MCP Server/Clients, Router (LiteLLM)
Layer 2  BOOT/RECOVERY   UEFI HTTP Boot, iPXE, DHCPv6, Tinkerbell-Pfad
Layer 1  BARE METAL      EndeavourOS Dev-Server, Ventoy-USB, Multi-OS
Layer 0  LOOP            Prometheus/OTel-Telemetrie, Validierung, Audit
```

Jede Schicht ist autark persistent lauffähig: Docker-Compose für L3–L6,
Boot-Artefakte für L2, ISO/USB für L1.

## 4. Proof-of-Concept-Pfad (ein vertikaler Schnitt zuerst)

Empfohlener erster vollständiger Pfad:
`PeeringDB/IX-Daten → Facility → Network Capability → Virtual Resource →
Dock → Function Path → Close Loop` — danach MCP, Cloud, Bare Metal,
Datenbanken als weitere Projektoren anschließen.

Minimaler realer Beweis in diesem Repo:
`freezy_cloud.registry` (SQLite-Graph) + `freezy_cloud.index`
(Wort-/Zeilen-/Leitsatz-Index des Transkripts) + `freezy_cloud.planner`
(Build-Reihenfolge) + `docker-compose.yml` (Registry-Stack) +
`boot/freezy.ipxe` (Netzwerk-Recovery-Kette).
