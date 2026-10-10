#!/usr/bin/env python3
# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""
compliance_alert.py

Löst den Notfall-Read-Only-Modus aus, wenn eine Compliance-Prüfung fehlschlägt.
"""

import json
import sys
from datetime import datetime, timezone
from pathlib import Path

ALERT_LOG = Path("logs/compliance_alerts.jsonl")
READ_ONLY_MARKER = Path(".read_only_mode")


def trigger_alert(reason: str, source: str) -> None:
    """Auslösen eines Compliance-Alarms und Aktivierung des Read-Only-Modus."""
    entry = {
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "reason": reason,
        "source": source,
    }

    ALERT_LOG.parent.mkdir(parents=True, exist_ok=True)
    with ALERT_LOG.open("a", encoding="utf-8") as f:
        f.write(json.dumps(entry, ensure_ascii=False) + "\n")

    READ_ONLY_MARKER.write_text(
        f"Read-Only-Mode aktiviert: {entry['timestamp']}\nGrund: {reason}\n",
        encoding="utf-8",
    )

    print(f"COMPLIANCE_ALERT: {reason} | Quelle: {source}")
    print("Read-Only-Mode aktiviert. Manuelle Freigabe durch Operator erforderlich.")
    sys.exit(1)


def is_read_only() -> bool:
    """Prüft, ob der Read-Only-Modus aktiv ist."""
    return READ_ONLY_MARKER.exists()


def assert_writable() -> None:
    """Stellt sicher, dass keine Schreiboperation im Read-Only-Modus ausgeführt wird."""
    if is_read_only():
        raise RuntimeError("Read-Only-Mode ist aktiv. Schreibzugriffe sind untersagt.")


if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Usage: python3 compliance_alert.py <reason> <source>")
        sys.exit(1)
    trigger_alert(sys.argv[1], sys.argv[2])
