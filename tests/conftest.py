# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
from __future__ import annotations

from pathlib import Path

import pytest


@pytest.fixture(scope="session", autouse=True)
def preserve_test_ledgers():
    root = Path(__file__).resolve().parent.parent
    paths = tuple(root / name for name in ("logs/test_ledger.jsonl", "logs/test_ledger3.jsonl"))
    snapshots = {path: path.read_bytes() for path in paths if path.exists()}
    yield
    for path in paths:
        if path in snapshots:
            path.write_bytes(snapshots[path])
        elif path.exists():
            path.unlink()
