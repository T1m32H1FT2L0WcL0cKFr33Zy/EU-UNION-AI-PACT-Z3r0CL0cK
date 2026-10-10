#!/usr/bin/env bash
# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
# FreeZy Cloud — Production Finish-Install (einziger Befehl, alles).
#
#   bash scripts/production-install.sh            # vollständig
#   FREEZY_SKIP_BIOS=1 bash scripts/production-install.sh  # ohne BMC
#   FREEZY_NONINTERACTIVE=1 ...                   # Secrets fehlen → Fehler
#
# Phasen: Preflight → Repo → .env → Stack → BIOS-Connect → Aliase → Verify
set -euo pipefail
cd "$(dirname "$0")/.."

log(){ printf '[freezy-install] %s\n' "$*"; }
fail(){ printf '[freezy-install] FEHLER: %s\n' "$*" >&2; exit 1; }

# ---------- Phase 1: Preflight (Werkzeuge) ----------
command -v docker  >/dev/null || fail "docker fehlt — erst Docker installieren"
docker compose version >/dev/null 2>&1 || fail "docker compose (v2) fehlt"
command -v python3 >/dev/null || fail "python3 fehlt"
log "Preflight: docker/compose/python3 OK"

# ---------- Phase 2: .env ----------
if [ ! -f .env ]; then
  cp .env.example .env
  log ".env aus .env.example angelegt"
fi
REQUIRED="AK_DB_PASSWORD AK_ADMIN_PASSWORD LITELLM_MASTER_KEY \
GRAFANA_ADMIN_PASSWORD KC_ADMIN_PASSWORD OAUTH2_CLIENT_SECRET \
OAUTH2_COOKIE_SECRET KC_DEV_USER_PASSWORD PORTAL_SESSION_SECRET \
CLICKHOUSE_USER CLICKHOUSE_PASSWORD TIMESCALE_PASSWORD MCP_DB_PASSWORD"
set -a; . ./.env; set +a
MISSING=""
for v in $REQUIRED; do
  eval val=\${$v:-}; [ -z "$val" ] && MISSING="$MISSING $v"
done
if [ -n "$MISSING" ]; then
  if [ "${FREEZY_NONINTERACTIVE:-0}" = "1" ]; then
    fail "fehlende Pflichtvariablen:$MISSING"
  fi
  for v in $MISSING; do
    case "$v" in
      OAUTH2_COOKIE_SECRET|PORTAL_SESSION_SECRET)
        eval "$v=$(openssl rand -hex 32)" ;;
      MCP_DB_PASSWORD)
        eval "$v=$(openssl rand -hex 16)" ;;
      *) printf '%s=' "$v"; read -r val; eval "$v=\$val" ;;
    esac
    sed -i "s|^$v=.*|$v=$(eval echo \$$v)|" .env
  done
  log ".env vervollständigt (Secrets generiert/abgefragt)"
fi

# ---------- Phase 3: Stack ----------
log "Baue & starte den Stack (deploy-dev-home.sh)..."
scripts/deploy-dev-home.sh

# ---------- Phase 4: BIOS-Connect (optional, BMC) ----------
if [ "${FREEZY_SKIP_BIOS:-0}" != "1" ] && [ -n "${REDFISH_HOST:-}" ]; then
  log "BIOS-Connect via Redfish ($REDFISH_HOST)..."
  scripts/apply-bios-connect.sh apply || \
    log "Warnung: BIOS-Apply fehlgeschlagen — manuell prüfen"
else
  log "BIOS-Connect übersprungen (kein REDFISH_HOST / FREEZY_SKIP_BIOS=1)"
fi

# ---------- Phase 5: Kurzbefehle ----------
if [ "${FREEZY_REGISTER_ALIASES:-0}" = "1" ]; then
  log "Registriere host-lose Kommandos in /usr/local/bin..."
  sudo scripts/register-aliases.sh || log "Alias-Registrierung übersprungen"
fi

# ---------- Phase 6: Verify ----------
PYTHONPATH=src python3 -m freezy_cloud preflight \
  config/boot-contract.example.json --repo-root . >/dev/null \
  && log "Preflight-Contract: PASS"
curl -sf http://127.0.0.1:8000/healthz >/dev/null \
  && log "Portal healthz: OK" || log "Portal noch nicht bereit — docker logs prüfen"

log "FERTIG. Endpunkte:"
log "  Portal   :8000   (TOTP-Setup /admin/stats /install.sh Aliase)"
log "  Keycloak :8080   Forgejo :3300   Grafana :3001   netboot :8081"
