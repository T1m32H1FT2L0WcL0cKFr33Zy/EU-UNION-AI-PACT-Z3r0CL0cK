#!/usr/bin/env bash
# Run the Tinkerbell function-proof and write evidence into deploy/tinkerbell/evidence.
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$HERE/../.." && pwd)"
cd "$ROOT"
PYTHONPATH=src python -m tinkerbell_proof proof --out deploy/tinkerbell/evidence "$@"
