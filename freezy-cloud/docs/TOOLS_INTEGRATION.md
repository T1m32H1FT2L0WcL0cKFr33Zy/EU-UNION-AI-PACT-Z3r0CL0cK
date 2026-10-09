# FreeZy Cloud — Tools-Integrations-Paper

Stand 2026-09-23. Rollen entsprechen dem kanonischen Kern
(Identity/Resource/Capability/Interface/Assembly/Function/Path/Dock/Loop).

## 1. Integrationsmodell

Jedes Tool wird nicht als Silo, sondern als **Resource mit Capabilities**
in den Meta-Graphen eingehängt:

| Schicht | Tool (primär) | Rolle im Graphen | Interface/Contract |
|---|---|---|---|
| Registry L1 | Zot v2.1.5 | Resource (OCI-Artifacts) | OCI Distribution API :5000 |
| Registry L2 | Artifact Keeper v1.2.5 (Source-Build, Profil `registry`) | Resource (Artifacts), Capability (proxy/scan) | REST + natives Format-Protokoll (Maven, PyPI, OCI, Helm, HuggingFace, Generic) |
| Git Forge | Forgejo 12 | Resource (Source), Dock (git push/pull) | Git/HTTPS/SSH, REST API |
| Boot | iPXE + UEFI HTTP Boot | Path-Realisierung | `ipxe.efi`, Skripte, Menüs, Signaturen |
| Netzwerk-Boot | Kea DHCPv6 | Dock (Bootfile-URL) | RFC 5970 Optionen 59/60 |
| Bare Metal | Tinkerbell / Ironic | Assembly (Re-Provisioning) | Workflow-API, Redfish/IPMI |
| API-Gateway | Kong oder Traefik | Dock extern | OpenAPI, Rate-Limit, Auth |
| AI-Router | LiteLLM | Capability (model-route) | OpenAI-kompatible API, MCP-fähig |
| MCP | mcp_server.py (repo-eigen) | Interface | JSON-RPC über stdio/SSE |
| Telemetry | Prometheus + OTel | Loop | Metrics/Traces, Alerting |
| Auth | OIDC (Keycloak/Authentik) | Identity-Verankerung | OIDC/JWT |

## 2. Verbindungsnachweise (Connect-Provenance)

Jede Verbindung zwischen zwei Nodes erhält einen Nachweis-Eintrag:

```
{ "edge": "forgejo -> artifact-keeper",
  "protocol": "oci+https",
  "verified_at": "<RFC3339 timestamp>",
  "evidence": ["healthcheck 200", "tls handshake", "signed artifact sha256"] }
```

Umsetzung: `freezy_cloud.registry` speichert `loop_event`-Einträge mit
Timestamp; der Compose-Stack nutzt Healthchecks als Verbindungsprobe.

## 3. Ports & Endpunkte (Default)

| Dienst | Port | Zweck |
|---|---|---|
| Zot | 5000 | OCI push/pull (Registry L1) |
| Artifact Keeper Web | 30080 | Web UI + API (Registry L2, Profil `registry`) |
| PostgreSQL | 30432 | Metadaten |
| Forgejo | 3300 / 2222 | Web / Git-SSH |
| Netboot (Caddy file-server) | 8081 | iPXE-Skripte, Manifeste |
| LiteLLM | 4000 | AI-Routing (Connect-Ebene) |
| MCP-Bridge | stdio | JSON-RPC (kein TCP; via `docker compose exec`) |
| Prometheus | 9090 | Loop-Metriken |
| Grafana | 3001 | Dashboards |
| Keycloak | 8080 | OIDC (Security-Close-Ebene) |
| Traefik | 443/80, 8888 | TLS-Frontdoor / Dashboard |

## 4. Close Single Sign Connect (interne DEV-Familie)

Der Stack ist als **interne Anwendung** gedacht — nicht als offenes
Internet-Gateway:

- Der UEFI/BIOS-Netzwerkstack adressiert Boot-Clients über IPv4 **und**
  IPv6 intern (RFC-5970-Kette bleibt ein interner Pfad — kein externer
  Port nötig).
- **Pre-OS-Ebene (Hardware-Attestation):** Bereits im BIOS/UEFI-
  Netzwerkstack authentifiziert sich ein Knoten ohne Passwort — über
  Firmware-Merkmale (System-UUID, MAC, IPv6-DUID, TPM-DevID). Der
  Boot-Dock (`boot/dnsmasq-closed-connect.conf.snippet`) antwortet nur
  registrierten Identitäten (`dhcp-ignore=tag:!known`); der Meta-Graph
  hält den `hw`-Block pro Identity und `Registry.attest()` protokolliert
  jeden granted/denied-Versuch als `loop_event`. IPv4 via statischem
  DHCP, IPv6 via ULA `fd00:77::/64` + SLAAC/DHCPv6 auf dem isolierten
  DEV-Segment; die ausgehandelte Session wird per kexec/OS-Handover
  nahtlos an das laufende System übergeben — kein zweiter Login.
- Browserseitig gibt es **genau eine** Anmeldeverbindung: Keycloak
  (OIDC, Realm `freezy`). Traefik hängt `forwardAuth` vor alle
  nutzerseitigen Routen (`git.`, `grafana.`, `llm.`, `netboot.`); der
  Login fließt über einen einzigen Dock, die Identität über
  `X-Auth-User`-Header in die interne Familie.
- Dienst-zu-Dienst-Verkehr bleibt im Compose-Netz (`127.0.0.1`-Bindings
  nach außen); externe Erreichbarkeit ist bewusst geschlossen, bis sie
  über die Secure-Ebene (TLS + OIDC) explizit geöffnet wird.

## 5. Build-Reihenfolge

`manifest.json` → `python -m freezy_cloud planner manifest.json` erzeugt
die Stages: 1) artifact-keeper, 2) forgejo, 3) ipxe-boot-artifacts,
4) mcp-gateway, 5) telemetry, 6) ai-router, 7) datasets, 8) docs.
