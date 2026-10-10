# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
import sys

from . import (
    bootctl,
    catalog,
    connect,
    dockstation,
    index,
    jmap,
    noknows,
    planner,
    preflight,
    provision,
    registry,
)

COMMANDS = {"index": index.main, "planner": planner.main,
            "registry": registry.main, "catalog": catalog.main,
            "connect": connect.main, "preflight": preflight.main, "provision": provision.main, "bootctl": bootctl.main, "noknows": noknows.main, "dockstation": dockstation.main, "jmap": jmap.main}


def main() -> int:
    if len(sys.argv) < 2 or sys.argv[1] not in COMMANDS:
        print("usage: python -m freezy_cloud {index|planner|registry|catalog|connect|preflight|provision|bootctl|noknows|dockstation|jmap} ...")
        return 2
    cmd = sys.argv.pop(1)
    fn = COMMANDS[cmd]
    return fn() if cmd in ("registry", "catalog", "connect") else fn(sys.argv[1:])


if __name__ == "__main__":
    raise SystemExit(main())
