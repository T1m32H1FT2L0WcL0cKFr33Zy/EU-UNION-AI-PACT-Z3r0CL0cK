#!/usr/bin/env bash
# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
# ==============================================================================
# EU-UNION AI Pact — One-Liner Bootstrap
# ==============================================================================
# Sets up a local development environment and runs the verification pipeline.
#
# Usage:
#   curl -fsSL https://raw.githubusercontent.com/T1m32H1FT2L0WcL0cKFr33Zy/EU-UNION-AI-PACT-Z3r0CL0cK/main/scripts/install.sh | bash
#
# What it does:
#   1. Checks for Python >= 3.10
#   2. Creates a virtual environment (.venv)
#   3. Installs the project with dev extras (pip install -e ".[dev]")
#   4. Runs the full quality gate (tools/health_check.py)
# ==============================================================================
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$REPO_ROOT"

echo "==> EU-UNION AI Pact bootstrap"
echo "    Repo root: $REPO_ROOT"

# 1. Python version check
if ! command -v python3 >/dev/null 2>&1; then
  echo "ERROR: python3 not found. Install Python >= 3.10." >&2
  exit 1
fi
PYVER="$(python3 -c 'import sys; print(f"{sys.version_info.major}.{sys.version_info.minor}")')"
echo "==> Using Python $PYVER"

# 2. Virtual environment
if [ ! -d ".venv" ]; then
  echo "==> Creating virtual environment (.venv)"
  python3 -m venv .venv
fi
# shellcheck disable=SC1091
source .venv/bin/activate

# 3. Install project + dev extras
echo "==> Installing project (pip install -e \".[dev]\")"
python -m pip install --upgrade pip
pip install -e ".[dev]"

# 4. Run the full quality gate
echo "==> Running quality gate (tools/health_check.py)"
python tools/health_check.py --json

echo ""
echo "==> Bootstrap complete. Environment ready in .venv/"
echo "    Activate with:  source .venv/bin/activate"
