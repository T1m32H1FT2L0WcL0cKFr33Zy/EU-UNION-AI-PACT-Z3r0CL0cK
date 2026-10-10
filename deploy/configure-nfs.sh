#!/usr/bin/env bash
# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
set -Eeuo pipefail
SERVER="${1:?Usage: $0 SERVER EXPORT [MOUNTPOINT]}"
EXPORT="${2:?Usage: $0 SERVER EXPORT [MOUNTPOINT]}"
MOUNTPOINT="${3:-/mnt/ai-skill-fabric}"

mkdir -p "$MOUNTPOINT"
ENTRY="$SERVER:$EXPORT $MOUNTPOINT nfs defaults,_netdev,nofail 0 0"
if ! grep -qF "$ENTRY" /etc/fstab; then
    echo "$ENTRY" >> /etc/fstab
fi
mount "$MOUNTPOINT" || true
mkdir -p "$MOUNTPOINT/skills" "$MOUNTPOINT/plans" "$MOUNTPOINT/pipelines" "$MOUNTPOINT/artifacts"
echo "NFS $SERVER:$EXPORT -> $MOUNTPOINT configured."
