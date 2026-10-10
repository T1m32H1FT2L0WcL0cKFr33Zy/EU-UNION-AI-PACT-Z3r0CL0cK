#!/usr/bin/env bash
# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
# Register all install-alias commands in /usr/local/bin (one line):
#   sudo bash scripts/register-aliases.sh
set -euo pipefail
cd "$(dirname "$0")"
for name in Bart_Shorts Bart_EatMyShorts WooMz Woodstock AtomicTurtle FireballingWalls Knows; do
  cp Bart_Shorts "/usr/local/bin/$name"
  chmod +x "/usr/local/bin/$name"
done
sed -i "s|/Bart_Shorts|/$0|" /usr/local/bin/Bart_EatMyShorts 2>/dev/null || true
for name in Bart_EatMyShorts WooMz Woodstock AtomicTurtle FireballingWalls Knows; do
  sed -i "s|/Bart_Shorts|/$name|" "/usr/local/bin/$name"
done
echo "registriert: Bart_Shorts Bart_EatMyShorts WooMz Woodstock AtomicTurtle FireballingWalls Knows"
echo "FREEZY_HOST in ~/.bashrc setzen für remote hosts (default: http://localhost:8000)"
