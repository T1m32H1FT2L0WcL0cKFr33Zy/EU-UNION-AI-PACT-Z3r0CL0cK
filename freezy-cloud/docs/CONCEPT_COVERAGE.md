# Konzept-Abdeckung — „Ventoy für Repos" (189-seitiges Transkript)

Vollständige Gegenüberstellung: jedes im Transkript gebrauchte Konzept
gegen den realisierten Stand auf PR #11.

## A. Kernkonzepte — realisiert

| Konzept im Transkript | Realisierung |
|---|---|
| „Ventoy für Repos" — Registry statt Boot-Medium | Zot v2.1.5 + artifact-keeper Source-Build (2 Registry-Ebenen, wie gewünscht) |
| Master-Registry über Source + Artifact Repos | `catalog` (111 Entitäten/214 Caps/468 Kanten, 17 Gruppen) |
| Recovery Registry „welches System braucht welche Ressourcen" | `preflight` (Boot-Contract-Matrix) + `provision` (Resource-Contract) |
| L0–L6 Fallback-Kaskade | `docs/RECOVERY_PLAYBOOK.md` (Kaskade + Diagnosetabelle) |
| UEFI → IPv4/IPv6 → HTTP Boot → iPXE → Registry → kexec | `boot/freezy.ipxe`, dnsmasq-/Kea-Snippets, BIOS-Tabellen DOCKING.md |
| UEFI HTTP Boot (RFC 5970 Opt 59/60, DHCPv6) | `boot/dhcpv6-kea.conf.snippet` |
| iPXE chainloading (HTTPS/Scripts/Menus/Signaturen) | `freezy.ipxe` Manifest-Pfad |
| Multi-Loader-Plattform mit persistentem Recovery-Modus | L0–L6 + Recovery-Registry + virt-preboot QEMU/OVMF |
| Persistente Bridge/Kernelbruder OS ↔ Pre-OS | `manifest.json` bios-connect Stage-1 + `connect`-Resolver |
| BMC/Redfish/IPMI Out-of-Band | `bootctl` + `apply-bios-connect.sh` (5 Vendors) |
| BIOS/UEFI Network Stack IPv4+IPv6+HTTP als Discovery-Schicht | BIOS-Tabelle DOCKING.md §B + bootctl-Attribute |
| Hardware-Identifizierung im Boot-Pfad | `registry.attest()` (UUID/MAC/DUID, strikter Vollabgleich) |
| „Magic Caddy" als kontrollierte Vermittlungsschicht | Caddy Dual-Stack-Ingress + Allowlist (nur interne Netze) |
| Externe Verbindung abgesichert (SLIM/nip.io) | Caddy-Gatekeeper + 443+SSH2222-Only-Extern-Regel |
| Browser als universelle Einstiegsschicht (alle OS) | Connect-Portal (TOTP, browserbasiert, OS-unabhängig) |
| Bare-Metal-Chat-/Self-Hosting-Server über iPXE | devhome-Layer (Forgejo/LiteLLM/MCPJungle/DBs) |
| TOTP-Ersthandshake im Connect-Pfad | auth-portal Multi-User-TOTP (SQLite, QR, Rate-Limit) |
| 9-Objekt-Meta-Graph (Identity…Loop) | `registry.py` + `catalog` (Loop = loop_event-Nachweis) |
| Dockstation-Mesh (DOCK→IDENTIFY→…→CLOSE) | `connect`-Resolver + `provision`-Stages + DOCKING.md |
| Undock-Station / Update-/Kapazitätszyklus | RECOVERY_PLAYBOOK + Catalog cross_enable-Kanten |
| „VPS/Instance Collector" (Dokpunkt) | catalog: `VPS / Instance Collector (Docking Point)` |
| API-Gateway-Assemblies (Kong, 9Router, MCP-Gateways) | catalog groups `api-portals`, `ingress-ai-gateways`, `mcp-servers-tools`, `mcp-registries` |
| MCP Gateway Clients/Server Tools | `mcp/infra_server.py` + `config/mcp-assembly.json` + MCPJungle :8088 |
| Tinkerbell Bare-Metal-Provisioning | catalog `virtual-bare-metal` group (tinkerbell/tink) |
| Ranking-/Score-Ebene für Tools | catalog `priority` in provenance + planner-State-Ordering |
| Daten-Engines (q/kdb+, ClickHouse, Timescale, Scylla) | data-engines layer (alle 4 im Stack) |
| Canary/Honeytokens, anonyme Telemetrie | `noknows` Modul (UUIDv4, JMAP-Segmentation, Decoys) |
| Provenance/Hashes/Signaturen über alle Artefakte | `provenance`-Feld je Entität + sha256 für Binär-Anhänge |
| Benchmarks/SDKs/Modelle im Registry-Modell | catalog (source-attachments, HF datasets-ZIP gepinnt) |

## B. Realisiert — über das Transkript hinaus

- **Rate-Limiting + Multi-User-TOTP** (nicht im Transkript gefordert)
- **`/admin/stats`** anonyme View-Statistik hinter TOTP-Session
- **`bootctl` Vendor-Auto-Detect** für 5 BMC-Familien + Attribut-Aliase
- **QEMU+OVMF virt-preboot** (Boot-Kette vor Hardware testen)
- **Ein-Befehl-Installer** + 8 symbolische Aliase (Bart_Shorts/Knows/…)
- **Host-lose Kommandos** (`/usr/local/bin`-Registrierung)
- **Devin-Review-Reihe** (3 Runden, alle Findings gefixt)
- **`production-install.sh`** 6-Phasen-Finish-Installer
- **INSTALLATION_SCRIPTS.md** vollständige Skript-Übersicht

## C. Im Transkript angedacht, bewusst anders gelöst

| Transkript-Option | Entscheidung |
|---|---|
| Harbor als OCI-Registry | Zot v2.1.5 (leichter, OCI-nativ) — User-Wahl |
| Nexus/Artifactory | artifact-keeper (universell, 45+ Formate) |
| Kong/9Router als Gateway | Traefik + LiteLLM + MCPJungle (Cover derselben Ebene) |
| Icinga-Monitoring | Prometheus + Grafana |
| Tinkerbell-Provisioning | `provision`-Contract (Tinkerbell im Katalog referenziert) |

## D. Zuvor offene Punkte — jetzt realisiert

1. **kexec-Handover**: `scripts/kexec-handover.sh` — Kernel+Initrd
   direkt aus der Recovery-Registry laden (URL oder Pfad), `kexec
   --load` + Ausführung via `systemctl kexec`. Live-Jump braucht
   weiterhin echte Hardware.
2. **Loader-Signierung → Secure Boot**: `scripts/sign-loader.sh` —
   sbctl (Key-Enrollment + Signatur) oder sbsign+MOK-Pfad.
3. **Dockstation-Mesh als Laufzeit-Daemon**: `dockstation`-Modul —
   volle Sequenz DOCK→…→CLOSE plus Zyklus CLOSED→DELTA→VARIATION→
   VERIFY→UPDATE mit `dockstation daemon` (persistente Sync-Loop,
   dock_events-Audit-Tabelle).
4. **Echter JMAP-Client**: `jmap`-Modul — RFC 8620 Session-Discovery
   + `Email/query` gegen jeden JMAP-Server (env JMAP_BASE/TOKEN),
   Ergebnis durch No-Knows-Segmentierung.
5. **IXP/Data-Center-Peering**: `config/ixp-peering.conf.snippet` —
   BIRD2 Dual-Stack-Beispiel (Route-Server v4+v6, DEV-Präfix-Export).

**Fazit:** von ~30 Kernkonzepten des Transkripts sind jetzt **alle direkt
realisiert oder äquivalent gelöst** — die zuvor offenen 5 Punkte
sind umgesetzt (Dockstation-Daemon, JMAP-Client, Secure-Boot-Signatur,
kexec-Handover, IXP-Peering). 8 Elemente gehen über das Transkript
hinaus.
