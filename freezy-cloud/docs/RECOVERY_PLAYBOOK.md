# Recovery Playbook — L0–L6 Fallback-Kaskade

Der Recovery-Pfad folgt der Boot-Fallback-Kaskade aus dem Konzept:
wenn eine Stufe nicht gelingt, wird die nächste versucht — immer mit
derselben Ziel-Funktion, nur einem anderen Realisierungspfad.

## Kaskade

| Stufe | Pfad | Voraussetzung |
|---|---|---|
| L0 | UEFI HTTP Boot → netboot :8081/freezy.ipxe | DEV-Segment + bekannte HW |
| L1 | iPXE chainload → Registry-Manifest | netboot erreichbar |
| L2 | Signiertes OS-Image aus Artifact-Registry | zot/artifact-keeper up |
| L3 | Recovery-Image (minimal OS + Tools) | Registry-Pfad L2 alternativ |
| L4 | Lokale Disk (vorhandenes OS) | vorher erfolgreicher Boot |
| L5 | USB/Ventoy-Recovery-Medium | physisches Medium vor Ort |
| L6 | Manuelle Rekonstruktion (install.sh) | curl + Docker auf Host |

## Vorgehen je Symptom

- **Kein PXE-Angebot:** dnsmasq/Kea läuft? Gerät in `known`-Tabelle
  (UUID/MAC/DUID) registriert? → `scripts/apply-bios-connect.sh check`
- **iPXE lädt nicht:** netboot-Container up? `curl http://127.0.0.1:8081/freezy.ipxe`
- **Manifest-Fehler:** Preflight laufen lassen:
  `python -m freezy_cloud preflight config/boot-contract.example.json`
- **Image zieht nicht:** Registry gesund? `docker ps | grep zot`,
  `curl http://127.0.0.1:5000/v2/_catalog`
- **Portal nicht erreichbar:** `docker logs <auth-portal>`,
  `curl http://127.0.0.1:8000/healthz`
- **Provision schlägt fehl:** `provision` → `remediation.options`
  (retry / alternative_resource / smaller_profile / rollback) — kein
  halbfertiges Environment wird registriert.

## Neuaufbau von Null

```bash
curl -fsSL http://<server>:8000/install.sh | bash   # oder Bash_Kommando
```

Danach: BIOS-Connect (BMC oder Tabelle B in DOCKING.md), TOTP-Handshake,
interne Funktionsebenen — alle validierten Pfade bleiben identisch.
