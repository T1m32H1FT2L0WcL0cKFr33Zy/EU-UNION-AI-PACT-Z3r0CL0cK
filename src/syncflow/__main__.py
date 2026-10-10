# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
import argparse

from .api import create_app
from .proof import run_proof
from .realtime import EventBus
from .security import AuditLog
from .seed import seed_demo
from .store import Store


def main() -> int:
    parser = argparse.ArgumentParser(prog="python -m syncflow")
    sub = parser.add_subparsers(dest="command", required=True)
    proof = sub.add_parser("proof")
    proof.add_argument("--out", default="docs/syncflow/PROOF.md")
    serve = sub.add_parser("serve")
    serve.add_argument("--port", type=int, default=8080)
    args = parser.parse_args()
    if args.command == "proof":
        return 0 if run_proof(args.out) else 1
    store = Store("syncflow-demo.sqlite3")
    seed_demo(store)
    audit = AuditLog(store.connection)
    app = create_app(store, EventBus(), audit)
    import uvicorn

    uvicorn.run(app, host="127.0.0.1", port=args.port)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
