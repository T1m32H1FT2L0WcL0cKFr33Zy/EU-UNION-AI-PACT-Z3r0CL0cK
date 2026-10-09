# Installation — Skript-Pfade & Anleitung

Ein Befehl für die komplette Produktion:

```bash
bash scripts/production-install.sh
```

Oder remote: `curl -fsSL http://<server>:8000/install.sh | bash`
(Aliase: `/Bart_Shorts`, `/Bart_EatMyShorts`, `/WooMz`, `/Woodstock`,
`/AtomicTurtle`, `/FireballingWalls`, `/Knows` — gleiche Funktion.)

## Skript-Übersicht (alle unter `freezy-cloud/`)

| Pfad | Zweck |
|---|---|
| `scripts/production-install.sh` | **Finish-Installer**: 6 Phasen — Preflight → .env → Stack → BIOS → Aliase → Verify |
| `scripts/install.sh` | Ein-Befehl-Basis (Clone→Env→Deploy→Verify); wird von allen Portal-Aliasen ausgeliefert |
| `scripts/deploy-dev-home.sh` | Stack-Deploy: env-Validierung, Build, `compose up` |
| `scripts/apply-bios-connect.sh` | Redfish BIOS-Connect (`check`/`apply`) via `REDFISH_HOST` |
| `scripts/virt-preboot.sh` | QEMU+OVMF Virtual-Preboot-Test gegen netboot |
| `scripts/register-aliases.sh` | Host-lose Kommandos nach `/usr/local/bin` (sudo) |
| `scripts/Bart_Shorts` | Kurzbefehl: `bash <(curl -fsSL $FREEZY_HOST/Bart_Shorts)` |

## production-install.sh — Phasen

1. **Preflight**: prüft docker, compose v2, python3.
2. **`.env`**: kopiert `.env.example`, prüft alle 13 Pflichtvariablen;
   `OAUTH2_COOKIE_SECRET`, `PORTAL_SESSION_SECRET`, `MCP_DB_PASSWORD`
   werden automatisch generiert (`openssl rand`), der Rest interaktiv
   abgefragt. `FREEZY_NONINTERACTIVE=1` → harter Fehler statt Abfrage.
3. **Stack**: ruft `deploy-dev-home.sh` (Build + Up aller Layer).
4. **BIOS-Connect**: wenn `REDFISH_HOST` gesetzt → `apply-bios-connect.sh
   apply` (iDRAC/iLO/XClarity/Supermicro/OpenBMC Auto-Detect);
   `FREEZY_SKIP_BIOS=1` überspringt.
5. **Kurzbefehle**: `FREEZY_REGISTER_ALIASES=1` → Kommandos in
   `/usr/local/bin` (nur wenn gewünscht, braucht sudo).
6. **Verify**: Preflight-Contract + Portal-`/healthz`, dann Endpunkt-Liste.

## Umgebungsvariablen

| Variable | Effekt |
|---|---|
| `FREEZY_NONINTERACTIVE=1` | keine Abfragen — fehlende `.env`-Werte = Fehler |
| `FREEZY_SKIP_BIOS=1` | Phase 4 (Redfish BIOS) überspringen |
| `FREEZY_REGISTER_ALIASES=1` | Phase 5 (host-lose Kommandos) aktivieren |
| `REDFISH_HOST/USER/PASS` | BMC-Zugang für BIOS-Connect |
| `FREEZY_HOST` | Server-Adresse für `Bart_Shorts` (default `localhost:8000`) |

## Nach der Installation

- Portal `http://<server>:8000` → TOTP-QR (`/?u=<name>`), Code eingeben.
- `/admin/stats` (Session nötig): anonyme View-Statistik.
- `python -m freezy_cloud noknows` → Canary-Statistik (ARMED).
- BIOS-Seite: `docs/DOCKING.md` §B — ohne BMC einmal manuell einstellen.
- Troubleshooting: `docs/RECOVERY_PLAYBOOK.md` (L0–L6-Kaskade).
