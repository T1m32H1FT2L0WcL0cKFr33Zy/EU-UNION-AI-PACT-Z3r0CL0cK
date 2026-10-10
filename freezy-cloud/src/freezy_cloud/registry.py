# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""FreeZy Cloud resource/capability registry (SQLite, autark).

Implements the canonical core from the concept paper:
Identity -> Resource -> Capability -> Interface -> Assembly -> Function
with Path (current realisation), Dock (external in/out) and Loop
(state reconciliation). Zero external dependencies.
"""

from __future__ import annotations

import argparse
import json
import sqlite3
import time

SCHEMA = """
CREATE TABLE IF NOT EXISTS identity (
    id TEXT PRIMARY KEY, kind TEXT NOT NULL, name TEXT NOT NULL,
    provenance TEXT, hw TEXT, created REAL NOT NULL);
CREATE TABLE IF NOT EXISTS resource (
    id TEXT PRIMARY KEY, identity_id TEXT REFERENCES identity(id),
    uri TEXT NOT NULL, format TEXT, sha256 TEXT, created REAL NOT NULL);
CREATE TABLE IF NOT EXISTS capability (
    id TEXT PRIMARY KEY, resource_id TEXT REFERENCES resource(id),
    name TEXT NOT NULL, contract TEXT);
CREATE TABLE IF NOT EXISTS path (
    id TEXT PRIMARY KEY, capability_id TEXT REFERENCES capability(id),
    realisation TEXT NOT NULL, state TEXT NOT NULL DEFAULT 'candidate',
    last_validated REAL);
CREATE TABLE IF NOT EXISTS dock (
    id TEXT PRIMARY KEY, direction TEXT NOT NULL,
    protocol TEXT NOT NULL, endpoint TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS loop_event (
    id INTEGER PRIMARY KEY AUTOINCREMENT, path_id TEXT,
    event TEXT NOT NULL, ts REAL NOT NULL);
"""


class Registry:
    def __init__(self, db_path: str = "freezy.db"):
        self.db = sqlite3.connect(db_path)
        self.db.executescript(SCHEMA)

    def register_identity(self, id: str, kind: str, name: str,
                          provenance: str | None = None,
                          hw: dict | None = None) -> None:
        self.db.execute(
            "INSERT OR REPLACE INTO identity VALUES (?,?,?,?,?,?)",
            (id, kind, name, provenance,
             json.dumps(hw) if hw else None, time.time()))
        self.db.commit()

    def attest(self, identity_id: str, hw: dict) -> bool:
        """Hardware attestation (Close Single Sign Connect, pre-OS).

        Compares presented firmware attributes (system_uuid, mac, duid,
        tpm_devid) with the registered identity's stored `hw` block.
        On match, a `loop_event` is recorded and True returned — the
        machine is authenticated without any password exchange.
        """
        row = self.db.execute(
            "SELECT hw FROM identity WHERE id=?", (identity_id,)
        ).fetchone()
        stored = json.loads(row[0]) if row and row[0] else {}
        match = bool(stored) and bool(hw) and all(
            k in hw and hw[k] == v for k, v in stored.items()
        )
        self.db.execute(
            "INSERT INTO loop_event(path_id,event,ts) VALUES (?,?,?)",
            (None,
             f"attestation:{identity_id}:{'granted' if match else 'denied'}",
             time.time()))
        self.db.commit()
        return match

    def register_resource(self, id: str, identity_id: str, uri: str,
                          fmt: str, sha256: str | None = None) -> None:
        self.db.execute(
            "INSERT OR REPLACE INTO resource VALUES (?,?,?,?,?,?)",
            (id, identity_id, uri, fmt, sha256, time.time()))
        self.db.commit()

    def add_capability(self, id: str, resource_id: str, name: str,
                       contract: str | None = None) -> None:
        self.db.execute(
            "INSERT OR REPLACE INTO capability VALUES (?,?,?,?)",
            (id, resource_id, name, contract))
        self.db.commit()

    def add_path(self, id: str, capability_id: str, realisation: str,
                 state: str = "candidate") -> None:
        self.db.execute(
            "INSERT OR REPLACE INTO path VALUES (?,?,?,?,NULL)",
            (id, capability_id, realisation, state))
        self.db.commit()

    def validate_path(self, path_id: str) -> None:
        self.db.execute(
            "UPDATE path SET state='validated', last_validated=? WHERE id=?",
            (time.time(), path_id))
        self.db.execute(
            "INSERT INTO loop_event(path_id,event,ts) VALUES (?,?,?)",
            (path_id, "validated", time.time()))
        self.db.commit()

    def graph(self) -> dict:
        q = """
        SELECT i.id, i.name, r.id, r.uri, c.id, c.name, p.id, p.realisation, p.state
        FROM identity i
        LEFT JOIN resource r ON r.identity_id = i.id
        LEFT JOIN capability c ON c.resource_id = r.id
        LEFT JOIN path p ON p.capability_id = c.id
        ORDER BY i.id, r.id, c.id, p.id"""
        nodes = []
        for row in self.db.execute(q):
            nodes.append({
                "identity": row[0], "name": row[1], "resource": row[2],
                "uri": row[3], "capability": row[4],
                "capability_name": row[5], "path": row[6],
                "realisation": row[7], "state": row[8],
            })
        return {"nodes": nodes, "generated": time.time()}


def main() -> int:
    ap = argparse.ArgumentParser(prog="freezy_cloud.registry")
    ap.add_argument("--db", default="freezy.db")
    ap.add_argument("cmd", choices=["seed", "graph"])
    args = ap.parse_args()
    reg = Registry(args.db)
    if args.cmd == "seed":
        reg.register_identity("node-001", "bare-metal", "homeserver-01",
                              provenance="local",
                              hw={"system_uuid": "4c4c4544-0000-2010-8020-80c04f202020",
                                  "mac": "aa:bb:cc:dd:ee:ff"})
        granted = reg.attest("node-001",
                             {"system_uuid": "4c4c4544-0000-2010-8020-80c04f202020"})
        print("attestation:", "granted" if granted else "denied")
        reg.register_resource("res-boot-001", "node-001",
                              "https://registry.local/manifests/node-001.json",
                              "ipxe-manifest")
        reg.add_capability("cap-boot-001", "res-boot-001",
                           "uefi-https-boot", contract="RFC5970+UEFI HTTP Boot")
        reg.add_path("path-ipxe-001", "cap-boot-001",
                     "UEFI->IPv6->DHCPv6->HTTPS->iPXE->manifest")
        reg.validate_path("path-ipxe-001")
        print("seeded")
    print(json.dumps(reg.graph(), indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
