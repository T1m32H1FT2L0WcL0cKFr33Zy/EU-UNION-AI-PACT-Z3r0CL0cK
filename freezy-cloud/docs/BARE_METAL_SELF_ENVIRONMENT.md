# FreeZy Cloud — Bare-Metal-Self-Environment (Multi-OS)

Stand 2026-09-23. Separat betreibbare, autarke DevServer-Umgebung.

## 1. Basis: EndeavourOS auf Ventoy-USB

Quelle (vom Benutzer vorgegeben):
`https://ftp.belnet.be/mirror/endeavouros/iso/EndeavourOS_Titan-Nova-2026.08.15.iso`

1. ISO herunterladen, SHA-512 verifizieren (Summen auf
   https://github.com/endeavouros-team/ISO/releases).
2. ISO unverändert auf einen Ventoy-Stick kopieren — Ventoy bietet im
   Boot-Menü Multi-ISO-Auswahl (weitere OS-Images: Debian, Proxmox,
   Rescue-Systeme auf denselben Stick legen).
3. EndeavourOS installieren (Arch-basiert, Rolling; KDE/Xfce/Offline-
   Varianten im Installer).

## 2. DevServer-Ausbaustufe

```bash
sudo pacman -Syu docker docker-compose git base-devel
sudo systemctl enable --now docker
git clone <repo> && cd freezy-cloud && cp .env.example .env
docker compose up -d
```

Damit ist die Registry-Stack-Ebene autark auf Bare Metal persistent.

## 3. Multi-OS-/Recovery-Erweiterung

| Stufe | Mittel | Zweck |
|---|---|---|
| L1 | Recovery-Partition / Ventoy-USB | OS kaputt |
| L2 | UEFI HTTP Boot → iPXE → netboot-Dienst (Port 8081) | Bootloader kaputt |
| L3 | Tinkerbell/Ironic | kompletter Re-Provision |
| L4 | BMC/Redfish/IPMI (falls vorhanden) | Host nicht erreichbar |
| L5/L6 | lokaler Registry-Mirror / USB | Netzwerk weg |

## 4. Routing-/Port-Hinweis (BIOS/Stack, IPv4+IPv6)

Der im Gespräch skizzierte Punkt — „IPv4/IPv6-adressierte Routen zum
HomeServer nicht über externen Port im Routing validieren" — wird so
abgebildet: externe Erreichbarkeit ist ein **Dock mit Loop-Event**.
Healthcheck-Probes (z. B. Smokeping/Prometheus blackbox_exporter) prüfen
Routen; schlägt die externe Route fehl, bleibt die Funktion über
lokale/Mesh-Pfade (NetBird/Tailscale, Offline-Mirror) bestehen — die
Funktion wird variiert, nicht geklont.
