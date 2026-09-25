# Andock-Paket — FreeZy Connect Ebene (BIOS → Server → Verifikation)

**Ein-Befehl-Installation (kurz):**
```bash
curl -fsSL http://<dein-server>:8000/Bart_Shorts | bash
```
oder ohne Datei: `bash <(curl -fsSL http://<dein-server>:8000/Bart_Shorts)`
(lokal: `bash scripts/install.sh`)

Alles an einem Ort: von der BIOS-Einstellung bis zum validierten Boot
der DEV-Familie. Reihenfolge: Server vorbereiten → BIOS einstellen →
booten → validieren.

## A. Server-Seite (einmalig)

```bash
cd freezy-cloud
cp .env.example .env          # Pflicht-Variablen ausfüllen
scripts/deploy-dev-home.sh    # validiert Env, baut, startet den Stack
```

Läuft danach (intern/127.0.0.1):
- netboot :8081 — liefert `boot/freezy.ipxe`
- auth-portal :8000 — TOTP-Ersthandshake (QR-Code)
- keycloak :8080 / oauth2-proxy — Close-SSO
- zot :5000 + artifact-keeper — Registry-Ebenen
- forgejo :3300, litellm :4000, prometheus :9090, grafana :3001
- clickhouse :8123, timescale :5433, scylla :9042, mcp-hub :8088

DHCP/TFTP im DEV-Segment bereitstellen:
- `boot/dnsmasq-closed-connect.conf.snippet` — IPv4-Static per MAC +
  IPv6-ULA `fd00:77::/64` + `dhcp-ignore=tag:!known` (nur registrierte
  UUID/MAC/DUID antworten)
- `boot/dhcpv6-kea.conf.snippet` — Kea-Variante (RFC 5970 Opt 59/60)

## B. BIOS/UEFI-Einstellungen

| Gruppe | Einstellung | Wert |
|---|---|---|
| Network Stack | UEFI Network Stack | Enabled |
| | IPv4 PXE Support | Enabled |
| | IPv6 PXE Support | Enabled |
| | IPv4/IPv6 HTTP Support | Enabled (falls vorhanden) |
| Boot | UEFI NIC / IPv4+IPv6 NIC | vor lokaler Disk (Boot 1–2) |
| Security | TPM 2.0 | Enabled |
| | Secure Boot | erst nach Loader-Signierung |
| Virtualization | VT-x/AMD-V + VT-d/IOMMU | Enabled (für provision.py) |

IP-Eintrag nicht nötig — Vergabe läuft serverseitig (MAC-Map / ULA-SLAAC).

## C. Boot-Kette (was passiert)

```
UEFI-NIC → IPv4-DHCP (66/67) ODER IPv6-ULA/DHCPv6
 → http(s)://<server>/freezy.ipxe → Manifest-Prüfung
 → Recovery-Registry → kexec-Handover ins OS
 → im OS: Connect-Portal (TOTP) → Policy → interne Funktionsebenen
```

## D. Validierung (Zero-Fails-Befehle)

```bash
cd freezy-cloud
PYTHONPATH=src python3 -m freezy_cloud preflight config/boot-contract.example.json --repo-root .
PYTHONPATH=src python3 -m freezy_cloud provision config/environment-contract.example.json --pool config/resource-pool.example.json
PYTHONPATH=src python3 -m freezy_cloud connect oci --db freezy.db
python3 tests/test_freezy_cloud.py
curl -s http://127.0.0.1:8000/healthz        # Connect-Portal
curl -s http://127.0.0.1:8081/freezy.ipxe    # Boot-Artefakt
```

## E. Troubleshooting

| Symptom | Prüfen |
|---|---|
| Kein PXE-Angebot | Gerät im dnsmasq bekannt? (UUID/MAC/DUID registriert) |
| IPv6 nur Link-Local | SLAAC/DHCPv6 im DEV-Segment aktiv? |
| iPXE lädt, kein Manifest | netboot :8081 erreichbar? freezy.ipxe vorhanden? |
| OS startet ohne Connect | Portal-Session vorhanden? TOTP-Handshake durchgeführt? |

Im OS danach: Connect-Portal (TOTP) → Policy → interne Funktionsebenen — Close Loop.

## F. BIOS-Connect per Befehl (statt GUI) — Vendor-Support

`bootctl` erkennt den BMC-Vendor automatisch (ServiceRoot/OEM) und löst
die richtigen Redfish-Pfade für **Dell iDRAC, HPE iLO, Lenovo XClarity,
Supermicro, OpenBMC**:

```bash
scripts/apply-bios-connect.sh check   # aktuelle BIOS-Connect-Werte lesen
scripts/apply-bios-connect.sh apply   # Connect-Layer setzen (OnReset)
```

Credentials in `.env`: `REDFISH_HOST`, `REDFISH_USER`, `REDFISH_PASS`,
optional `TLS_VERIFY`. Wirkt ab dem nächsten Reset. Maschinen ohne BMC
brauchen genau einen manuellen Toggle (siehe Tabelle B).
