#!/usr/bin/env bash
# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
# Optionaler BIOS-Schritt (BMC vorhanden): scripts/apply-bios-connect.sh apply
# Vendor-Auto-Detect: iDRAC/iLO/XClarity/Supermicro/OpenBMC via bootctl
# DEV Home Service — master deployment & bootstrap script.
# Validates environment, fills required .env placeholders, builds the
# infra MCP worker image and brings up the layered stack.
set -euo pipefail
cd "$(dirname "$0")/.."

log()  { printf '[INFO] %s\n' "$1"; }
ok()   { printf '[OK] %s\n' "$1"; }
warn() { printf '[WARN] %s\n' "$1"; }
err()  { printf '[ERROR] %s\n' "$1" >&2; exit 1; }

command -v docker >/dev/null 2>&1 || err "docker not installed"
docker compose version >/dev/null 2>&1 || err "docker compose plugin missing"

[ -f .env ] || { warn "no .env — copying .env.example"; cp .env.example .env; }

# Refuse to start with empty required secrets
missing=0
for v in AK_DB_PASSWORD AK_ADMIN_PASSWORD LITELLM_MASTER_KEY \
         GRAFANA_ADMIN_PASSWORD KC_ADMIN_PASSWORD \
         OAUTH2_CLIENT_ID OAUTH2_CLIENT_SECRET OAUTH2_COOKIE_SECRET \
         CLICKHOUSE_USER CLICKHOUSE_PASSWORD TIMESCALE_PASSWORD MCP_DB_PASSWORD; do
  grep -q "^${v}=." .env || { warn "required var empty in .env: $v"; missing=1; }
done
[ "$missing" -eq 0 ] || err "fill the required variables in .env first"

log "Building infra MCP worker image..."
docker compose build infra-mcp

log "Starting stack (all binds localhost-only)..."
docker compose up -d

ok "DEV Home stack up. Verify: docker compose ps"
ok "Endpoints: forgejo :3300 | zot :5000 | netboot :8081 | grafana :3001 | keycloak :8080 | mcp-hub :8088 | clickhouse :8123"
