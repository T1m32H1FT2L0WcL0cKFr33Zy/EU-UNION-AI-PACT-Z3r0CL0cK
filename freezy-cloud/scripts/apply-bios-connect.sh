#!/usr/bin/env bash
# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
# Apply the FreeZy BIOS/UEFI connect layer remotely via Redfish.
# Requires: REDFISH_HOST, REDFISH_USER, REDFISH_PASS in env (.env)
#   ./apply-bios-connect.sh check   # read current BIOS connect values
#   ./apply-bios-connect.sh apply   # queue connect settings (next reset)
set -euo pipefail
MODE="${1:-check}"
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
ENV_FILE="$SCRIPT_DIR/../.env"
[ -f "$ENV_FILE" ] && set -a && . "$ENV_FILE" && set +a
: "${REDFISH_HOST:?set REDFISH_HOST in .env}"
: "${REDFISH_USER:?set REDFISH_USER in .env}"
: "${REDFISH_PASS:?set REDFISH_PASS in .env}"
cd "$SCRIPT_DIR/.."
PYTHONPATH=src python3 -m freezy_cloud bootctl --"$MODE"
echo "NOTE: settings take effect on next reset — reboot the host."
