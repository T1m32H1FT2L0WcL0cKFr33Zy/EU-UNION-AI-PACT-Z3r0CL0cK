# Self-Internet-Location — IPv4/IPv6 BIOS → OS Stack

Alle Bausteine, die die FreeZy-Location aus dem eigenen Internet-Anschluss
erreichbar machen — Dual-Stack, ein einziger offener Eingang, der Rest nur
intern.

## 1. Externe Kanten (Internet-Location)

| Pfad | Werkzeug | Adressierung |
|---|---|---|
| HTTPS :443 | Caddy / Traefik (einziger Extern-Dock) | öffentliche IPv4 + AAAA |
| SSH :2222 (verschleiert) | sshd | IPv4 oder IPv6 |
| Overlay | Tailscale (Exit-Node) / WireGuard | tsnet 100.64/10 + WG ULA |
| Namen | nip.io (`<ip>.nip.io`) — Namensmechanismus, kein Schutz | beide |

Alles andere ist extern geschlossen (Firewall/Security-Group). Der erste
Handshake läuft über das Connect-Portal (TOTP), danach entscheidet die
Policy pro Route — niemals „alles frei".

## 2. BIOS/UEFI-Stack (Pre-OS)

```
UEFI Network Stack enabled
 ├─ IPv4 PXE/HTTP  → DHCP (Opt 66/67) → http://<v4>/freezy.ipxe
 └─ IPv6 PXE/HTTP  → ULA fd00:77::/64 (SLAAC/DHCPv6, RFC 5970 Opt 59/60)
                      → https://[fd00:77::5]/freezy.ipxe
Hardware-Attestation: UUID/MAC/DUID (dnsmasq antwortet nur bekannten)
→ iPXE → Recovery-Registry-Manifest → OS-Handover (kexec)
```

Artefakte: `boot/freezy.ipxe`, `boot/dnsmasq-closed-connect.conf.snippet`,
`boot/dhcpv6-kea.conf.snippet`, Preflight-Contract
`config/boot-contract.example.json` (IPv4/IPv6 getrennt validiert).

## 3. OS-System-Stack

```
Connect-Portal (TOTP) → Policy → Connect-Router (Traefik/oauth2-proxy/Keycloak)
  → interne Funktionsebenen
     Registry (Zot + Artifact-Keeper) · Git-Forge (Forgejo)
     Connect (LiteLLM/MCPJungle) · Observability (Prom/Grafana)
     Data-Engines (ClickHouse/Timescale/Scylla) · infra-MCP
```

Connect-Sequence pro Verbindung: Connect → Authenticate → Authorize →
Route → Observe → Validate → Close → Reconcile.

## 4. Standorte wechseln ohne Funktionsbruch

Die PWA/Connect-Instanz adressiert Capabilities, nicht IPs. Ein Umzug der
Location ändert nur die Realisierungspfade (Connectivity-Assemblies:
Tailscale-Exit, Privacy-VPN, LAN, Offline, Recovery) — die Funktion bleibt.
`freezy_cloud connect <capability>` löst die Pfade neu auf.
