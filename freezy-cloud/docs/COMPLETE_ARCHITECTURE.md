# FreeZy Cloud — Canonical Complete Architecture

Stand 2026-09-23. Kondensierte Gesamtarchitektur aus dem vierten
Konzept-Dokument (pasted-1790129342532.txt), ohne Wiederholungen —
abgebildet auf die implementierten Connect-Ebenen.

## Schichten (top → bottom)

```
USER / EXPERIENCE        Browser · Mobile · Desktop · Chat · Agent · MCP · API
        │
UNIVERSAL SELF-HOSTING   Chat/AI/Agents · API Gateway · Identity/AuthZ ·
        │                Service Discovery          →  Keycloak + oauth2-proxy + Traefik
        ▼
RUNTIME                  Linux/VM/Container/K8s · Apps · DBs · AI Runtime
                         →  docker-compose Layer-Stack (connect/observe/secure/devhome)

═════════════ PERSISTENT CONTROL PLANE ═════════════
        │
   ┌────┴────────┐──────────┐
   ▼             ▼          ▼
HARDWARE      NETWORK     SOFTWARE
PLANE         PLANE       PLANE
BMC/Redfish   iPXE/PXE    Matchbox/dnsmasq
TPM/DevID     IPv4+IPv6   Registry/Manifeste
   │             │          │
   └─────────────┼──────────┘
                 ▼
        BOOT MENU (system detect → boot select → manifest → trust verify)
        ┌────────┼────────┐
        ▼        ▼        ▼
     LOCAL    NETWORK   REMOTE
     NVMe/USB  PXE/iPXE  HTTP(S) Registry
        │
        ▼
BOOT BROKER   Endpoint · Hardware matching · Arch matching ·
              System/Recovery selection · Policy enforcement
              →  boot/freezy.ipxe + dnsmasq-closed-connect + attest()
        ▼
RECOVERY REGISTRY   machine-identity · hw/system/boot/recovery profile ·
              version · config · deps · hashes · signatures · SBOM · provenance
              →  src/freezy_cloud/registry.py + catalog.json
        ▼
MASTER REGISTRY   Source (Git/Forgejo/LFS) · Artifact (ISO/OCI/APT/Helm)
              · Knowledge (Docs/SDKs/Benchmarks/Tech-Intelligence)
              →  zot + artifact-keeper + forgejo + docs/
        ▼
AGENTS & CONTROL   MCP tools · agent frameworks · planner · audit loop
              →  infra-mcp + mcpjungle + planner.py + ClickHouse audit
```

## Iron Router (Funktionsebene über 160+ Gateways)

Das „Iron Router"-Prinzip aus dem dritten Dokument: statt einzelner
Gateways eine Orchestrierungsschicht, die viele spezialisierte Router als
standardisierte Funktionsmodule behandelt — Gateway + Adapter +
Tool-Anbindung + Routing-Logik als ein installierbares Modul.

Umsetzung im Stack:

| Konzept | Implementierung |
|---|---|
| Gateway-Katalog (160+) | `awesome-ai-gateway`-Index im Catalog (`mcp-registries`/`ingress-ai-gateways` Gruppen) |
| Scope-Segmentierung | `config/mcp-assembly.json` (baremetal_control / database_telemetry / devsecops_compliance) |
| Smart Routing + Fallback | LiteLLM (primär) + OmniRoute (Katalog, optional) mit `routing_policy` im Assembly-Manifest |
| Dynamisches Mounting | MCP-Hub (MCPJungle) lädt je Scope nur die definierten MCP-Server |
| Ein Sign-On-Dock | Traefik → oauth2-proxy → Keycloak (`freezy-sso` Realm-Client) |
| Auditierbare Variation | ClickHouse-Audit + `loop_event` im Meta-Graph |

## Zero-Trust Connect Pipeline (Eingangsdock)

Internet → Firewall/Security-Group (nur 443 + SSH offen) → Connect Portal
(TOTP-Ersthandshake, `auth-portal/`) → Policy/Session → Connect Router
(Traefik/oauth2-proxy/Keycloak) → internes Netz → Services/MCP/DB/Collector.

Verbindungs-Lebenszyklus pro Leitsatz: Connect → Authenticate → Authorize →
Route → Observe → Validate → Close → Reconcile. Der Verbindungspfad darf sich
pro Zyklus ändern; die kanonische Funktion bleibt.

Korrektur aus der Analyse: nip.io ist ein Namensmechanismus, kein
Sicherheitsfundament — echte Isolation = Firewall + internes Netz + mTLS +
Auth-Gate. TOTP bestätigt Identität; die Policy entscheidet pro Route/Funktion.

Multi-Working-Bus (PWA-Control-Surface): Internal Route, Tailscale-Exit-Node,
Privacy-VPN, Cloud-Egress, Offline/Local, Recovery-Netzwerk — als adressierbare
`connectivity-resource`-Entitäten im Katalog (`connectivity-paths`).

## PWA Instance Layer — Non-Rollout / Capability Projection

„Ausgeräumt statt ausgefächert": die PWA installiert kein neues System —
sie projiziert benötigte Fähigkeiten aus dem bestehenden Funktionsraum.
Abstraktionsleiter: PWA (Was?) → Capability (Welche?) → Connect Core
(Welche autorisierten Ressourcen?) → Multi-Working-Bus (Über welchen
validierten Pfad?) → Dockstation (Wo dockt?) → Function → Close Loop.

Implementiert als `freezy_cloud connect <capability>`: der Resolver
(`src/freezy_cloud/connect.py`) beantwortet „Ich brauche Capability X"
mit geordneten Realisierungspfaden (validated > enabled > external),
transportagnostisch — Tailscale-Exit, Privacy-VPN, Local, Offline sind
austauschbare Connectivity-Assemblies, nicht Bestandteile der App.

## Pre-Boot Validation Pipeline — "No-Boot-Until-Validated"

Vor jedem echten BIOS/UEFI-Start läuft ein Boot-Contract durch die
Validation-Matrix: EXPECTED → OBSERVED → COMPARE → PASS/FAIL. IPv4 und
IPv6 werden getrennt als eigene Network-Contracts geprüft
(Link/DHCP|SLAAC|DHCPv6/Gateway/DNS/HTTP[S]) — ein Contract, zwei
Execution-Targets (virtuell QEMU+OVMF und echte Hardware laufen dieselbe
Pipeline).

Implementiert als `src/freezy_cloud/preflight.py`:
`python -m freezy_cloud preflight config/boot-contract.example.json` —
Beispiel-Contract `config/boot-contract.example.json`.

## Environment Provisioning & Validation Pipeline

Zweite Preflight-Ebene: „kann ich diese Umgebung bereitstellen?" statt nur
„kann ich booten?". ENVIRONMENT REQUEST → RESOURCE CONTRACT (vCPU, vRAM,
vGPU-Modi dedicated/passthrough/partitioned/vgpu/shared, Storage-Klasse
TB/IOPS/Protocol, Database, MCP, Access-Pfad) → RESOURCE RESOLVER gegen
Pool → stage-weise VALIDATION (compute/memory/gpu/storage/network/
database/mcp/identity/policy/health) → COMMIT oder NOT_COMMITTED mit
Remediation (retry/alternative_resource/smaller_profile/rollback) — kein
halbfertiges Environment wird registriert.

Implementiert als `src/freezy_cloud/provision.py` —
`python -m freezy_cloud provision config/environment-contract.example.json
--pool config/resource-pool.example.json` → Verdict COMMIT.
Grundregel: Variiere den Realisierungspfad – nicht die Funktion.
