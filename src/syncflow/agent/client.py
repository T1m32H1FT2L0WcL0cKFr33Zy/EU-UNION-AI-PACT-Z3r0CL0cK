# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
import argparse
import asyncio
import getpass
import json


async def request(socket_path: str, message: dict[str, object]) -> dict[str, object]:
    reader, writer = await asyncio.open_unix_connection(socket_path)
    writer.write((json.dumps(message) + "\n").encode())
    await writer.drain()
    response = json.loads((await reader.readline()).decode())
    writer.close()
    await writer.wait_closed()
    return response


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--socket", default="/run/syncflow-agent.sock")
    parser.add_argument("command", choices=("status", "snooze", "stop"))
    parser.add_argument("seconds", nargs="?", type=int)
    args = parser.parse_args()
    message: dict[str, object] = {"command": args.command}
    if args.command == "snooze":
        message["seconds"] = args.seconds or 30
    if args.command == "stop":
        message["pin"] = getpass.getpass("PIN: ")
    print(json.dumps(asyncio.run(request(args.socket, message))))


if __name__ == "__main__":
    main()
