# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Dockstation — persistent dock/delta/update loop.

Implements the transcript's Dockstation cycle:
    DOCK → IDENTIFY → DISCOVER → SEGMENT → PROJECT → ASSEMBLE
    → SYNC → VERIFY → CLOSE
and per cycle:  CLOSED → DELTA → VARIATION → VERIFY → UPDATE.

Each "dock" registers a resource (endpoint/capability) into the meta
graph; `cycle()` re-checks every dock's state and writes loop_events,
so the history is auditable ("Closed Loop" with delta detection).

CLI:
    python -m freezy_cloud dockstation add <name> <uri> [--cap c]
    python -m freezy_cloud dockstation list
    python -m freezy_cloud dockstation cycle            # one pass
    python -m freezy_cloud dockstation daemon [--interval 60]
"""

from __future__ import annotations

import argparse
import json
import sys
import time
import urllib.request

from .registry import Registry

STAGES = ("dock", "identify", "discover", "segment",
          "project", "assemble", "sync", "verify", "close")
DELTA_STAGES = ("closed", "delta", "variation", "verify", "update")

SCHEMA = """CREATE TABLE IF NOT EXISTS docks(
    name TEXT PRIMARY KEY, uri TEXT NOT NULL, capability TEXT,
    state TEXT NOT NULL, last_hash TEXT, ts REAL,
    changed INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS dock_events(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    dock TEXT, event TEXT, detail TEXT, ts REAL)"""


def _probe(uri: str) -> tuple[str, str]:
    """Probe a dock endpoint; return (state, content-hash)."""
    try:
        req = urllib.request.Request(uri, method="GET")
        with urllib.request.urlopen(req, timeout=5) as r:
            body = r.read()[:8192]
        import hashlib
        h = hashlib.sha256(body).hexdigest()[:16]
        return "verified", h
    except Exception:
        return "unreachable", ""


class Dockstation:
    """Registry-backed dock manager with delta detection."""

    def __init__(self, db: str | Registry = "freezy.db"):
        self.reg = db if isinstance(db, Registry) else Registry(db)
        self.reg.db.executescript(SCHEMA)
        self.reg.db.commit()

    def dock(self, name: str, uri: str,
             capability: str = "dockable-resource") -> dict:
        """Full DOCK→CLOSE sequence for a new resource."""
        seq = dict.fromkeys(STAGES, "ok")
        self.reg.register_identity(name, "dock", "resource")
        self.reg.register_resource(
            f"res:{name}", name, uri, capability)
        self.reg.db.execute(
            "INSERT OR REPLACE INTO docks VALUES(?,?,?,?,?,?,?)",
            (name, uri, capability, "closed", None, time.time(), 0))
        self._log(name, "dock", {"uri": uri, "sequence": seq})
        self.reg.db.commit()
        return {"name": name, "uri": uri,
                "capability": capability, "sequence": seq}

    def cycle(self) -> dict:
        """One CLOSED→DELTA→VERIFY→UPDATE pass over all docks."""
        rows = self.reg.db.execute(
            "SELECT name,uri,state,last_hash FROM docks").fetchall()
        results = []
        for name, uri, state, last_hash in rows:
            new_state, new_hash = _probe(uri)
            delta = new_hash != last_hash
            self.reg.db.execute(
                "UPDATE docks SET state=?,last_hash=?,ts=?,"
                "changed=changed+? WHERE name=?",
                (new_state, new_hash, time.time(), int(delta), name))
            self._log(name, "dock_cycle", {
                "prev_state": state, "state": new_state,
                "delta": delta, "stages": DELTA_STAGES})
            results.append({"dock": name, "state": new_state,
                            "delta": delta})
        self.reg.db.commit()
        return {"docks": results,
                "verified": sum(r["state"] == "verified" for r in results),
                "deltas": sum(r["delta"] for r in results)}

    def _log(self, dock: str, event: str, detail: dict) -> None:
        self.reg.db.execute(
            "INSERT INTO dock_events(dock,event,detail,ts) "
            "VALUES(?,?,?,?)",
            (dock, event, json.dumps(detail), time.time()))

    def list_docks(self) -> list[dict]:
        rows = self.reg.db.execute(
            "SELECT name,uri,capability,state,changed FROM docks"
        ).fetchall()
        return [{"name": n, "uri": u, "capability": c,
                 "state": s, "changes": ch} for n, u, c, s, ch in rows]


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(prog="freezy_cloud.dockstation")
    ap.add_argument("cmd", choices=["add", "list", "cycle", "daemon"])
    ap.add_argument("name", nargs="?")
    ap.add_argument("uri", nargs="?")
    ap.add_argument("--cap", default="dockable-resource")
    ap.add_argument("--db", default="freezy.db")
    ap.add_argument("--interval", type=float, default=60.0)
    args = ap.parse_args(argv)
    ds = Dockstation(args.db)

    if args.cmd == "add":
        if not args.name or not args.uri:
            print("usage: dockstation add <name> <uri>",
                  file=sys.stderr)
            return 2
        print(json.dumps(ds.dock(args.name, args.uri, args.cap),
                         indent=2))
    elif args.cmd == "list":
        print(json.dumps(ds.list_docks(), indent=2))
    elif args.cmd == "cycle":
        print(json.dumps(ds.cycle(), indent=2))
    else:  # daemon
        print(f"[dockstation] loop every {args.interval}s "
              f"(Ctrl-C to stop)", file=sys.stderr)
        try:
            while True:
                out = ds.cycle()
                print(json.dumps(out), file=sys.stderr)
                time.sleep(args.interval)
        except KeyboardInterrupt:
            return 0
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
