#!/usr/bin/env bash
# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
# Sign the boot loader so Secure Boot can be enabled (DOCKING.md B).
#
#   scripts/sign-loader.sh --enroll              # enroll keys (sbctl)
#   scripts/sign-loader.sh path/to/loader.efi    # sign an EFI loader
set -euo pipefail
cd "$(dirname "$0")/.."
TARGET="${1:---enroll}"

if command -v sbctl >/dev/null; then
  if [ "$TARGET" = "--enroll" ]; then
    sbctl create-keys
    sbctl enroll-keys -m   # -m: include Microsoft vendor certs
    echo "[sign] sbctl keys enrolled — Secure Boot can be enabled"
    exit 0
  fi
  sbctl sign -s "$TARGET"
  echo "[sign] $TARGET signed (sbctl)"
  exit 0
fi

if command -v sbsign >/dev/null; then
  MOK_KEY="${MOK_KEY:-MOK.key}"
  MOK_CRT="${MOK_CRT:-MOK.crt}"
  if [ ! -f "$MOK_KEY" ]; then
    openssl req -new -x509 -newkey rsa:2048 -keyout "$MOK_KEY" \
      -outform DER -out "$MOK_CRT" -nodes -days 3650 \
      -subj "/CN=FreeZy Secure Boot/"
    echo "[sign] MOK keypair created — enroll $MOK_CRT via mokutil"
  fi
  case "$TARGET" in
    --enroll)
      echo "[sign] enroll cert: mokutil --import $MOK_CRT" ;;
    *.efi|*.EFI)
      sbsign --key "$MOK_KEY" --cert "$MOK_CRT" \
        --output "${TARGET%.efi}-signed.efi" "$TARGET"
      echo "[sign] ${TARGET%.efi}-signed.efi written" ;;
    *)
      echo "[sign] $TARGET is not an EFI binary — nothing signed" ;;
  esac
  exit 0
fi

echo "[sign] need sbctl or sbsign: apt install sbctl | sbsigntool"
exit 1
