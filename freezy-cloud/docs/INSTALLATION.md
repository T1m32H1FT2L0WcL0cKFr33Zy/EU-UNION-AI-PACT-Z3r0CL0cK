# FreeZy Cloud — Installation Paper (Git & Docker, autark persistent)

Stand 2026-09-23.

## 1. Schnellstart (Docker, empfohlen)

```bash
git clone https://github.com/T1m32H1FT2L0WcL0cKFr33Zy/EU-UNION-AI-PACT-Z3r0CL0cK.git
cd EU-UNION-AI-PACT-Z3r0CL0cK/freezy-cloud
cp .env.example .env          # Passwörter setzen (niemals committen)
docker compose up -d
```

Damit läuft der komplette Connect-Stack — separate Layer-Dateien unter
`layers/`, per `include:` gestapelt:

| Ebene | Dienste (alle auf `127.0.0.1`) |
|---|---|
| Registry L1 | Zot OCI-Registry :5000 |
| Core | Forgejo :3300, PostgreSQL, Netboot :8081 |
| Connect | LiteLLM :4000, MCP-Bridge (stdio) |
| Observability | Prometheus :9090, Grafana :3001 |
| Security-Close | Keycloak OIDC :8080, Traefik TLS :443/:80 |

Zweite Registry-Ebene — Artifact Keeper aus Source (die ghcr.io/Docker-Hub-
Images waren am 2026-09-23 nicht öffentlich pullbar, `manifest unknown`):
`docker compose --profile registry up -d --build` baut das Backend via
`docker/artifact-keeper.Dockerfile` aus Tag v1.2.5 und startet zusätzlich
das Web-UI (:30080, sobald das Image verfügbar ist; sonst Backend-only).

Admin-Passwort von Artifact Keeper: via `ADMIN_PASSWORD` in `.env` oder
`docker exec artifact-keeper-backend cat /data/storage/admin.password`.
Ports: siehe TOOLS_INTEGRATION.md §3.

## 2. Git-Pfad (autark, ohne Docker)

```bash
cd freezy-cloud
PYTHONPATH=src python3 -m freezy_cloud index <transcript.txt> --out docs/index-proof.json
PYTHONPATH=src python3 -m freezy_cloud registry --db freezy.db seed
PYTHONPATH=src python3 -m freezy_cloud planner manifest.json
python3 tests/test_freezy_cloud.py
```

Keine externen Python-Dependencies (stdlib only) — bewusst autark.

## 3. Bare-Metal-Self-Environment (Multi-OS)

Siehe `BARE_METAL_SELF_ENVIRONMENT.md`. Kurzfassung:
EndeavourOS-ISO (Titan-Nova 2026.08.15) auf Ventoy-USB → DevServer mit
Docker + diesem Repo → Compose-Stack als Selfhosting-Basis.

## 4. Netzwerk-Recovery-Kette aktivieren

1. DHCPv6-Server (Kea) mit `boot/dhcpv6-kea.conf.snippet` konfigurieren —
   Option 59 zeigt auf `https://<host>/ipxe.efi`.
2. `ipxe.efi` aus https://ipxe.org beziehen (oder selbst bauen:
   `make bin-x86_64-efi/ipxe.efi EMBED=freezy.ipxe`) und auf dem
   TLS-terminierten Netboot-Host ablegen (nicht der Dev-:8081-Dienst).
3. UEFI-Booteintrag: Network Boot / HTTP Boot aktivieren.
4. Boot-Kette: `UEFI → IPv6 → DHCPv6 → HTTPS → iPXE → boot/freezy.ipxe →
   Manifest → Recovery`.
5. Integrität: nur HTTPS + signierte Images (cosign/Sigstore), niemals
   TFTP ungeschützt in Produktion.

## 5. Persistenz & Offline-Betrieb

- Volumes `ak-data`, `pg-data`, `forgejo-data`, `zot-data`, `prom-data`,
  `grafana-data` überleben Restarts.
- Borg-Replication (Artifact Keeper) erlaubt Peer-Mesh für Mirror/Offline.
- Fallback-Stufen L0–L6: siehe CONCEPT_PAPER.md §1.

## 6. Sicherheitshinweise zu beigebrachten Komponenten

- Images sind auf Release-Versionen gepinnt (kein `latest`).
- Vor `up`: `docker compose config` prüfen; `.env` mit 600-Rechten.
- ISO-Verifikation: EndeavourOS-SHA-512-Summe + Signatur prüfen.
- Upstream-Proxying in Artifact Keeper erzeugt lokale, gescannte Kopien —
  genau der Schutz gegen „schädliche Beigaben" (Quarantäne-Workflow).
