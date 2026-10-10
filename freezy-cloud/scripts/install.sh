#!/usr/bin/env bash
# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
# FreeZy Cloud — Ein-Befehl-Installer.
#
#   bash scripts/install.sh
#
# Oder remote ohne Clone:
#   curl -fsSL https://raw.githubusercontent.com/T1m32H1FT2L0WcL0cKFr33Zy/EU-UNION-AI-PACT-Z3r0CL0cK/devin/1790123742-freezy-cloud/freezy-cloud/scripts/install.sh | bash
#
# Was passiert:
#   1) Repo lokal vorhanden? -> benutzen. Sonst klonen (branch freezy-cloud).
#   2) .env anlegen falls fehlt, Pflichtwerte interaktiv abfragen.
#   3) Stack deployen (deploy-dev-home.sh).
#   4) Wenn REDFISH_HOST gesetzt -> BIOS-Connect-Layer anwenden.
#   5) Verifikation (Preflight + Health-Checks) + Ausgabe der Endpunkte.

set -euo pipefail

REPO_URL="https://github.com/T1m32H1FT2L0WcL0cKFr33Zy/EU-UNION-AI-PACT-Z3r0CL0cK.git"
BRANCH="devin/1790123742-freezy-cloud"
DIR="EU-UNION-AI-PACT-Z3r0CL0cK/freezy-cloud"

log() { printf '[freezy] %s\n' "$1"; }

command -v git   >/dev/null || { echo "git fehlt"; exit 1; }
command -v docker >/dev/null || { echo "docker fehlt"; exit 1; }

# --- 1) Source ---
if [ -f "docker-compose.yml" ] && [ -d "src/freezy_cloud" ]; then
  log "im Repo — benutze aktuelles Verzeichnis"
elif [ -d "$DIR" ]; then
  log "Repo gefunden: $DIR"; cd "$DIR"
elif [ -d "freezy-cloud" ]; then
  log "Repo gefunden: freezy-cloud"; cd freezy-cloud
else
  log "klone Repo (branch $BRANCH)..."
  git clone --depth 1 -b "$BRANCH" "$REPO_URL"
  cd EU-UNION-AI-PACT-Z3r0CL0cK/freezy-cloud
fi

# --- 2) .env ---
[ -f .env ] || { cp .env.example .env; log ".env angelegt"; }

# Pflicht-Variablen interaktiv abfragen (leer -> fragen)
ask() {
  local var="$1" val
  val="$(grep -E "^${var}=" .env | cut -d= -f2-)"
  if [ -z "$val" ]; then
    read -rp "  $var: " val
    [ -n "$val" ] && sed -i "s|^${var}=.*|${var}=${val}|" .env
  fi
}
log "Pflicht-Secrets prüfen (leere werden abgefragt):"
for v in AK_DB_PASSWORD AK_ADMIN_PASSWORD LITELLM_MASTER_KEY \
         GRAFANA_ADMIN_PASSWORD KC_ADMIN_PASSWORD \
         OAUTH2_CLIENT_SECRET OAUTH2_COOKIE_SECRET \
         KC_DEV_USER_PASSWORD PORTAL_SESSION_SECRET \
         CLICKHOUSE_USER CLICKHOUSE_PASSWORD \
         TIMESCALE_PASSWORD MCP_DB_PASSWORD; do ask "$v"; done
# auto-generate still-empty secrets
for v in OAUTH2_COOKIE_SECRET PORTAL_SESSION_SECRET MCP_DB_PASSWORD; do
  val="$(grep -E "^${v}=" .env | cut -d= -f2-)"
  [ -z "$val" ] && sed -i "s|^${v}=.*|${v}=$(head -c32 /dev/urandom | base64 | tr -d '\n')|" .env && log "  $v auto-generiert"
done

# --- 3) Deploy ---
log "deploye Stack..."
scripts/deploy-dev-home.sh

# --- 4) Optional: BIOS connect via BMC ---
if grep -qE '^REDFISH_HOST=.+' .env; then
  log "REDFISH_HOST gesetzt — wende BIOS-Connect-Layer an"
  scripts/apply-bios-connect.sh apply || log "bootctl fehlgeschlagen (weiter ohne)"
fi

# --- 5) Verify ---
log "verifiziere..."
PYTHONPATH=src python3 -m freezy_cloud preflight \
    config/boot-contract.example.json --repo-root . >/dev/null && log "preflight OK"
curl -sf http://127.0.0.1:8000/healthz >/dev/null && log "connect-portal OK"

cat <<EOF

[freezy] fertig.
  Portal:     http://127.0.0.1:8000   (TOTP-QR -> Authenticator scannen)
  Forgejo:    http://127.0.0.1:3300
  Grafana:    http://127.0.0.1:3001
  Keycloak:   http://127.0.0.1:8080
  netboot:    http://127.0.0.1:8081/freezy.ipxe

  BIOS-Geräte ohne BMC: siehe docs/DOCKING.md Tabelle B
EOF
