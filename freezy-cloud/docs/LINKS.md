# FreeZy Cloud — Link-Tabelle (Excellence of Connect)

Stand: 2026-09-23 UTC · jedes Datum = letzter Verifikations-/Nachweiszeitpunkt.

## A. Links, die bereits im Konzept-Text vorhanden sind

| # | Link (Original aus dem Text) | Kontext im Text | Status / Anmerkung |
|---|---|---|---|
| A1 | https://ftp.belnet.be/mirror/endeavouros/iso/EndeavourOS_Titan-Nova-2026.08.15.iso | Selfhosting-Env / DevServer (Multi-OS Bare Metal) | vom Benutzer vorgegeben; Belnet-Mirror, Integrität via EndeavourOS-Checksums prüfen |
| A2 | https://github.com/artifact-keeper/artifact-keeper | Universelle Artifact Registry (45+ Formate) | aktiv, MIT, v1.2.5 (2026-07-03) |
| A3 | https://9router.com/ | API-/Modell-Router, Referenz für Router-Ebene | im Transkript genannt |
| A4 | https://www.peeringdb.com/ | Facility-/Network-/IX-Datenquelle | im Transkript genannt; API v2 |
| A5 | https://atlas.ripe.net/docs/apis/ | RIPE Atlas Messdaten-API | im Transkript genannt |
| A6 | https://ix-f.org/ixp-database/ | IXPDB / IX-F Datenmodell | im Transkript genannt |
| A7 | https://www.caida.org/catalog/datasets/internet-topology-data- | CAIDA Internet-Topologie-Datensätze | im Transkript genannt |
| A8 | https://www.caida.org/catalog/datasets/ixps/ | CAIDA IXP-Datensatz | im Transkript genannt |
| A9 | https://icinga.com/solutions/server-monitoring/ | Server-Monitoring (Icinga) | im Transkript genannt |
| A10 | https://icinga.com/blog/nagios-alternatives/ | Nagios-Alternativen-Übersicht | im Transkript genannt |
| A11 | https://nubera.eu/solutions/vmware-exit/ | VMware-Exit / Virtualisierungs-Referenz | im Transkript genannt |

## B. Fachlich aktualisierte/ergänzende Links nach Schicht

### Boot-, Firmware- & Recovery-Ebene
| Zweck | Link | Nachweis |
|---|---|---|
| iPXE (network bootloader, UEFI chainload `ipxe.efi`) | https://ipxe.org / https://github.com/ipxe/ipxe | Docs: UEFI HTTP Boot chainloading |
| UEFI-Spezifikation (HTTP Boot) | https://uefi.org/specifications | UEFI Spec ≥2.5, HTTP Boot |
| RFC 5970 — DHCPv6 Options for Network Boot | https://datatracker.ietf.org/doc/html/rfc5970 | OPT_BOOTFILE_URL (59), OPT_BOOTFILE_PARAM (60) |
| Kea DHCPv6 Server | https://www.isc.org/kea/ / https://github.com/isc-projects/kea | Option-59/60-Support |
| Ventoy (Image-/Boot-Medium-Layer) | https://www.ventoy.net / https://github.com/ventoy/Ventoy | Multi-ISO-Boot, Plugin-System |
| netboot.xyz (iPXE-Menü-Referenz) | https://netboot.xyz / https://github.com/netbootxyz/netboot.xyz | iPXE-Menü-Architektur |
| Tinkerbell (Bare-Metal-Provisioning) | https://tinkerbell.org / https://github.com/tinkerbell/tink | L3-Recovery-Stufe |
| Sidero Metal / Omni (Talos-basiertes Bare Metal) | https://www.siderolabs.com/platform/omni/ | Cluster API, Metal³-Pfad |
| Ironic (OpenStack Bare Metal) | https://docs.openstack.org/ironic/ | Redfish/IPMI-Treiber |
| coreboot / OpenBMC | https://www.coreboot.org / https://github.com/openbmc/openbmc | Firmware- bzw. BMC-Ebene (L4) |
| Redfish-Standard | https://www.dmtf.org/standards/redfish | Out-of-Band-API |

### Registry-/Repository-Ebene („Ventoy für Repos")
| Zweck | Link | Nachweis |
|---|---|---|
| Artifact Keeper (primär, 45+ Formate, Trivy/Grype-Scan) | https://github.com/artifact-keeper/artifact-keeper · https://artifactkeeper.com/docs/ | siehe A2 |
| Forgejo (Git Forge, Codeberg-Codebase) | https://forgejo.org / https://codeberg.org/forgejo/forgejo | Compose-Image `codeberg.org/forgejo/forgejo:12` |
| Gitea (Alternative) | https://about.gitea.com / https://github.com/go-gitea/gitea | leichtgewichtige Alternative |
| Harbor (OCI-Registry + Signierung) | https://goharbor.io / https://github.com/goharbor/harbor | SBOM/Signatur-Fokus |
| Sonatype Nexus Community | https://www.sonatype.com/products/sonatype-nexus-repository | Proxy-/Cache-Konzept im Text |
| JFrog Artifactory | https://jfrog.com/artifactory/ | local/remote/virtual Repos |
| Zot (OCI-only Registry, minimal) | https://zotregistry.dev | schlanke OCI-Registry |
| Sigstore / cosign (Signatur-Nachweis) | https://www.sigstore.dev | Verbindungs-/Integritätsnachweise |
| in-toto / SLSA (Provenance) | https://in-toto.io / https://slsa.dev | Lieferketten-Provenienz |

### API-/MCP-/Router-Ebene („Excellence of Connect")
| Zweck | Link | Nachweis |
|---|---|---|
| MCP-Spezifikation | https://modelcontextprotocol.io / https://github.com/modelcontextprotocol | Client/Server-Protokoll |
| MCP-Server-Registry (offiziell) | https://github.com/modelcontextprotocol/servers · https://registry.modelcontextprotocol.io | Tool-Quellen |
| LiteLLM (AI-Gateway/Router) | https://github.com/BerriAI/litellm | im Transkript genannt |
| Kong Gateway | https://konghq.com / https://github.com/Kong/kong | API-Gateway |
| Traefik | https://traefik.io | Ingress/Reverse Proxy |
| OpenAPI | https://www.openapis.org | Contract-Schicht |
| AsyncAPI | https://www.asyncapi.com | Event-/SSE-Contracts |
| gRPC / ConnectRPC | https://grpc.io / https://connectrpc.com | RPC-Schicht |
| Buf Schema Registry | https://buf.build | Protobuf-Artefakte (kompatibel zu Artifact Keeper BSR) |
| Caddy (HTTPS-Automation) | https://caddyserver.com | im Compose-Stack |
| Postman/Bruno/Hoppscotch (API-Clients) | https://github.com/usebruno/bruno · https://hoppscotch.io | Dock-Testwerkzeuge |

### Observability-/Loop-Ebene
| Zweck | Link | Nachweis |
|---|---|---|
| Prometheus + Grafana | https://prometheus.io · https://grafana.com | Loop-Metriken |
| OpenTelemetry | https://opentelemetry.io | Tracing-Standard |
| Icinga | https://icinga.com | siehe A9/A10 |
| Zabbix / Checkmk / LibreNMS | https://www.zabbix.com · https://checkmk.com · https://www.librenms.org | Monitoring-Alternativen |
| VictoriaMetrics | https://victoriametrics.com | langfristige Metrik-Ablage |
| Smokeping / Looking Glass | https://oss.oetiker.ch/smokeping/ | Netz-Latenz-Loop |

### Daten-/KI-Ebene (Research-Installskripte & Datensätze)
| Zweck | Link | Nachweis |
|---|---|---|
| Hugging Face Hub (Modelle + Datasets) | https://huggingface.co · https://huggingface.co/docs/huggingface_hub | `huggingface_hub`-SDK; HF-Format in Artifact Keeper nativ |
| Ollama | https://ollama.com | lokale Modelle |
| vLLM | https://github.com/vllm-project/vllm | Inferenz-Serving |
| Open WebUI | https://github.com/open-webui/open-webui | Chat-Frontend |
| PeeringDB API-Daten | https://www.peeringdb.com/apidocs/ | Facility/IX-Graph |
| CAIDA-Datensätze | https://www.caida.org/catalog/datasets/ | Topologie-Ground-Truth |
| DuckDB / Parquet/Arrow | https://duckdb.org · https://arrow.apache.org | Analyse-Pipeline (bestehender Skill im Repo) |

### Bare-Metal-/Multi-OS-Ebene
| Zweck | Link | Nachweis |
|---|---|---|
| EndeavourOS (Basis-ISO Titan-Nova) | https://endeavouros.com · Mirror siehe A1 | SHA-512 auf https://github.com/endeavouros-team/ISO/releases |
| Ventoy (USB-Multi-Boot) | https://www.ventoy.net | A: ISO-Layer |
| Proxmox VE | https://www.proxmox.com | VM/LXC-Virtualisierung |
| Talos Linux | https://www.talos.dev | immutables K8s-OS, Omni |
| MAAS (Canonical) | https://maas.io | Bare-Metal-Cloud |
| NetBird / Tailscale | https://netbird.io · https://tailscale.com | Overlay-Connect, externe Ports/Routen |
