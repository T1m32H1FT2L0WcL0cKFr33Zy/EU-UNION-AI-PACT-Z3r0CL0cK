# FreeZy Cloud — Whitepaper

*Eine Meta-Architektur für die Projektion heterogener Infrastruktur in
einen gemeinsamen, dynamisch reconcilierten Function- und Resource-Graph.*

2026-09-23 · Daniel Pohl / FreeZy Cloude System · dokumentiert von Devin

## Abstract

FreeZy Cloud ist ein „Ventoy für Repositories und Recovery": eine
universelle, autark persistente Registry- und Wiederherstellungs-
Architektur, die Software-Artefakte (Git, OCI, APT, RPM, Helm, HF-Modelle,
SDKs, ISOs), Netzwerk- und Bare-Metal-Bootpfade sowie API-/MCP-Verbindungen
auf einen kanonischen Objektgraphen projiziert. Verbindungen sind
erste-Klasse-Bürger: validierbar, variierbar, mit Provenance und
Zeitstempeln — ohne die zugrunde liegende Funktionalität zu klonen.

## 1. Problem

Organisationen betreiben Dutzende heterogener Quellen: Git-Forges,
Paket-Repositories, Container-Registries, ISO-/Firmware-Stores, AI-Router,
MCP-Server, Monitoring-Stacks. Keine einzelne Lösung beantwortet die Frage:
*Welche vertrauenswürdigen Ressourcen habe ich, welche Version ist gültig,
und womit stelle ich ein System im Fehlerfall wieder her?*

## 2. Lösung

Drei konzentrische Mechanismen:

1. **Universelle Registry** (Artifact Keeper): 45+ Paketformate,
   Upstream-Proxying mit lokalem Cache, eingebaute Trivy/Grype-Scans,
   Quarantäne, Signaturen, Borg-Peer-Mesh für Offline/Edge.
2. **Netzwerk-zu-Registry-Recovery**: `UEFI → IPv6 → DHCPv6 (RFC 5970,
   Option 59/60) → HTTP(S) Boot → iPXE → Registry-Manifest → Recovery`.
   Funktioniert unterhalb eines kaputten OS; Fallback-Kaskade L0–L6.
3. **Meta-Graph**: neun kanonische Objekte (Identity, Resource,
   Capability, Interface, Assembly, Function, Path, Dock, Loop).
   Implementiert als SQLite-Index (`freezy_cloud.registry`) mit
   Loop-Events als Verbindungsnachweisen.

## 3. Excellence of Connect

Jede Kante im Graphen trägt Protokoll, Zeitstempel und Nachweis
(Healthcheck, TLS, Hash, Signatur). Docks sind definierte Ein-/Ausgänge:
Git-Endpoints, OCI-Pull, MCP-JSON-RPC, OpenAPI-Contracts, Redfish für
Out-of-Band. So wird aus einer Linkliste eine **überprüfbare
Verbindungstopologie** — siehe `LINKS.md` und `index-proof.json`.

## 4. Sicherheitsmodell

- gepinnte Image-Versionen, keine `latest`-Tags in Produktion
- HTTPS/TLS für Boot-Downloads (RFC 5970 empfiehlt dies explizit);
  alternativ signierte Boot-Images
- Artifact Keeper: SHA-256-Dedup, Score A–F, Policy-Quarantäne
- Secret-Management via `.env`/Org-Secrets — nie im Repo
- Lieferketten-Provenance: SLSA/in-toto-kompatible Metadaten pro Artefakt

## 5. Roadmap

| Stage | Inhalt | Status |
|---|---|---|
| 1 | Registry-Stack (Compose), Index-PoC, Link-Tabelle | lauffähig |
| 2 | MCP-Gateway, LiteLLM-Router, Telemetrie | geplant |
| 3 | Tinkerbell/Ironic Bare-Metal-Reconcile | geplant |
| 4 | Borg-Peer-Mesh, Offline-Mirror, Multi-Site | geplant |

## 6. Referenzen

Vollständige, datierte Link-Tabelle: `LINKS.md` (A1–A11 Original-Links,
B-Katalog aktualisierte Quellen). Installationsnachweise: `INSTALLATION.md`.
