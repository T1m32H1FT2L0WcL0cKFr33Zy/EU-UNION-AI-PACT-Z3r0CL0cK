import sys

from . import catalog, connect, index, planner, preflight, registry

COMMANDS = {"index": index.main, "planner": planner.main,
            "registry": registry.main, "catalog": catalog.main,
            "connect": connect.main, "preflight": preflight.main}


def main() -> int:
    if len(sys.argv) < 2 or sys.argv[1] not in COMMANDS:
        print("usage: python -m freezy_cloud {index|planner|registry|catalog|connect|preflight} ...")
        return 2
    cmd = sys.argv.pop(1)
    fn = COMMANDS[cmd]
    return fn() if cmd in ("registry", "catalog", "connect") else fn(sys.argv[1:])


if __name__ == "__main__":
    raise SystemExit(main())
