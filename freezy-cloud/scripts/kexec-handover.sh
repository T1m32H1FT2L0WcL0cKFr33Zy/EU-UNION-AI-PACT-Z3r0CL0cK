#!/usr/bin/env bash
# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
# kexec-Handover: load a kernel + initrd straight from the Recovery
# Registry and jump into it — no full reboot, no bootloader reload.
# Part of the L2/L3 recovery path (RECOVERY_PLAYBOOK).
#
#   scripts/kexec-handover.sh <kernel> <initrd> [append...]
#
# Loads but does NOT execute; execute with `systemctl kexec` or
# `kexec -e` after reviewing.
set -euo pipefail
KERNEL="${1:?kernel path/url required}"
INITRD="${2:?initrd path/url required}"
shift 2
APPEND="${*:-console=ttyS0}"

fetch() {
  case "$1" in
    http://*|https://*)
      f="/tmp/$(basename "$1")"
      curl -fsSL "$1" -o "$f" && echo "$f" ;;
    *) echo "$1" ;;
  esac
}

K="$(fetch "$KERNEL")"; I="$(fetch "$INITRD")"
[ -f "$K" ] || { echo "[kexec] kernel not found: $KERNEL"; exit 1; }
[ -f "$I" ] || { echo "[kexec] initrd not found: $INITRD"; exit 1; }
command -v kexec >/dev/null || {
  echo "kexec fehlt — apt install kexec-tools"; exit 1; }

echo "[kexec] loading $K + $I"
kexec --load "$K" --initrd="$I" --append="$APPEND"
echo "[kexec] loaded. Execute with: systemctl kexec   (or: kexec -e)"
