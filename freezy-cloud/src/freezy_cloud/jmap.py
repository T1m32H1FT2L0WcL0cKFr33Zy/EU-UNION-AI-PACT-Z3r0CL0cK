# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Real JMAP client — session discovery + Email/query segmentation.

Connects to a JMAP server (RFC 8620/8621), fetches the session
resource for account/capability discovery, then runs Email/query
on the primary account and feeds ids through the No-Knows
segmentation engine — anonymous event IDs only.

Config via env:
    JMAP_BASE  e.g. https://mail.example.com
    JMAP_TOKEN bearer token  (or JMAP_USER/JMAP_PASS for basic auth)

CLI:
    python -m freezy_cloud jmap session
    python -m freezy_cloud jmap segment [--limit 50] [--db freezy.db]
"""

from __future__ import annotations

import argparse
import base64
import json
import os
import urllib.request

from .noknows import AnonymousCanaryEngine


class JMAPClient:
    """Minimal RFC 8620 client (session + Email/query)."""

    def __init__(self, base: str | None = None):
        self.base = (base or os.environ.get("JMAP_BASE", "")).rstrip("/")
        tok = os.environ.get("JMAP_TOKEN")
        user = os.environ.get("JMAP_USER")
        pw = os.environ.get("JMAP_PASS")
        if tok:
            self._auth = f"Bearer {tok}"
        elif user and pw:
            self._auth = "Basic " + base64.b64encode(
                f"{user}:{pw}".encode()).decode()
        else:
            self._auth = ""
        if not self.base:
            raise SystemExit(
                "JMAP_BASE required (e.g. https://mail.example.com)")

    def _req(self, url: str, payload: dict | None = None):
        headers = {"Accept": "application/json"}
        if self._auth:
            headers["Authorization"] = self._auth
        data = None
        if payload is not None:
            headers["Content-Type"] = "application/json"
            data = json.dumps(payload).encode()
        req = urllib.request.Request(url, data=data, headers=headers)
        with urllib.request.urlopen(req, timeout=15) as r:
            return json.loads(r.read())

    def _session(self) -> dict:
        return self._req(f"{self.base}/.well-known/jmap")

    def session(self) -> dict:
        s = self._session()
        return {"accounts": list(s.get("accounts", {})),
                "apiUrl": s.get("apiUrl"),
                "capabilities": [c.rsplit("/", 1)[-1]
                                 for c in s.get("capabilities", {})]}

    def query_email_ids(self, limit: int = 50) -> list[str]:
        s = self._session()
        api = s["apiUrl"]
        acct = next(iter(s.get("accounts", {"": {}})))
        resp = self._req(api, {"using": [
            "urn:ietf:params:jmap:core",
            "urn:ietf:params:jmap:mail"],
            "methodCalls": [["Email/query", {
                "accountId": acct,
                "limit": limit,
                "sort": [{"property": "receivedAt",
                          "isAscending": False}]}, "q"]]})
        return resp["methodResponses"][0][1].get("ids", [])


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(prog="freezy_cloud.jmap")
    ap.add_argument("cmd", choices=["session", "segment"])
    ap.add_argument("--limit", type=int, default=50)
    ap.add_argument("--db", default="freezy.db")
    args = ap.parse_args(argv)
    c = JMAPClient()
    if args.cmd == "session":
        print(json.dumps(c.session(), indent=2))
    else:
        ids = c.query_email_ids(limit=args.limit)
        eng = AnonymousCanaryEngine(args.db)
        segs = eng.jmap_inbox_segmentation(
            [{"id": i, "is_canary_trap": False} for i in ids])
        print(json.dumps({"emails": len(ids), "segments": segs},
                         indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
