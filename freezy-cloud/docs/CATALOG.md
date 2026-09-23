# FreeZy Cloud — Unified Catalog (Cross-Enable Ingestion)

Stand 2026-09-23. Gemeinsames Einpflegen aller Quellen aus dem Konzept-Text
plus kuratierter Ergänzungen in den Meta-Graphen.

## Gruppen (`src/freezy_cloud/data/catalog.json`, 111 Entitäten, 17 Gruppen)

| Gruppe | Inhalt | Beispiele |
|---|---|---|
| `github-repos-from-text` | Repos/Portale, die im Transkript genannt sind | artifact-keeper, ipxe, netboot.xyz, tinkerbell, forgejo, kea, ventoy, zot, litellm, 9router |
| `mcp-servers-tools` | MCP-Server + deren Tools | offizielle `modelcontextprotocol/servers` (github, postgres, filesystem, fetch) + repo-eigener `mcp_server.py` (`create_skill`, `generate_masterplans`) |
| `api-portals` | APIs/Datenquellen aus dem Text | PeeringDB, RIPE Atlas, IX-F IXPDB, CAIDA, Hugging Face |
| `self-hosting-home-server` | Home-Hosting/DevServer | EndeavourOS-ISO, Proxmox, TrueNAS, Portainer, NetBird |
| `devsecops` | Security-Layer-Werkzeuge | Trivy, Grype, cosign, OPA, Keycloak, Falco |
| `databases` | Datenspeicher/Datenbanken | PostgreSQL, SQLite (Meta-Graph), DuckDB, Valkey, Qdrant, OpenSearch |
| `virtual-bare-metal` | Virtuelle + physische Ressourcen mit Priorität | Bare-Metal-Pool (hw-attested), matchbox, Ironic, MAAS, Talos, k3s, Incus, KVM/QEMU |
| `boot-network` | Boot-/Netzwerk-Docks | dnsmasq closed-connect, Kea, netboot, Traefik, Prometheus, Grafana |
| `oob-management` | Out-of-Band/BMC aus dem neuen Text | Redfish API, ipmitool, libvirt, ZFS, Kopia |
| `data-engines` | High-Throughput-Datenbanken | ClickHouse (MCP-Audit-Log), TimescaleDB, ScyllaDB, q/kdb+, Ollama |
| `agent-frameworks` | KI-Agenten-Orchestrierung | Agent Zero, Dify, FlowiseAI, Langflow, CrewAI, DSPy |
| `ingress-ai-gateways` | Zero-Trust-Ingress + AI-Gateways | Caddy (Auto-TLS/HTTP3), OmniRoute |
| `mcp-registries` | MCP-Registries & Hubs | modelcontextprotocol/registry, awesome-mcp-servers, mcp-servers-hub, mcp-hub-gateway, infra-mcp-server |

## Nachvollziehbarkeit

- Jede Entität: `Identity` (kind, provenance=`group;priority`) +
  `Resource` (uri, format) + `Capability` je Fähigkeit.
- `cross_enable`-Listen werden zu `Path`-Kanten
  (`<source>:<capability> -> <target>`); interne Ziele werden
  `validated`, externe als `external` markiert.
- Seeding: `PYTHONPATH=src python3 -m freezy_cloud catalog --db freezy.db`
  → 111 Identitäten, 214 Capabilities, 468 Cross-Enable-Kanten.

## Bare-Metal-Priorisierung

`priority` 1 = kritisch (Boot-Dock, Registry, HW-Attestation, TLS-Dock),
2 = wichtig (Forgejo, Proxmox, Talos, DuckDB), 3 = optional/ergänzend.
Der Planner (`manifest.json` → Stages) respektiert dieselbe Ordnung.

| `architecture-planes` | Kanonische Planes aus Doc 4 | User/Experience-, Hardware-, Network-, Software-Plane, Boot-Broker, Recovery/Master-Registry |
| `data-center-assembly` | OCP Data-Center-Assembly | Open Compute Project, Rack&Power, Facility, Server-Sled |
| `connectivity-paths` | Zero-Trust-Pfade & Docks | auth-portal (TOTP), Tailscale, WireGuard, Privacy-VPN, Working-Bus, VPS-Collector, nip.io |
| `source-attachments` | Quelldokumente & Artefakte | Ventoy-für-Repos-Dokumente (PDF/MD/HTML), System Access Points, BIOS-App-Networking, Provisioning-Paper, Caddy-Binaries (sha256-pinned), HF datasets-2.8.0 |
