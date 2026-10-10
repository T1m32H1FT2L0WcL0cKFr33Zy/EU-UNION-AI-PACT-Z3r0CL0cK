# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
import argparse
import asyncio
import json
import logging
import signal
import time
from pathlib import Path

from .gatekeeper import Gatekeeper, PinStore

log = logging.getLogger(__name__)


class SyncFlowAgent:
    def __init__(
        self,
        socket_path: str | Path,
        gatekeeper: Gatekeeper,
        tick_interval: float = 0.05,
    ):
        self.socket_path = Path(socket_path)
        self.gatekeeper = gatekeeper
        self.started = time.monotonic()
        self.snooze_until = 0.0
        self.telemetry_ticks = 0
        self.running = True
        self.audit_events: list[str] = []
        self.shutdown_event: asyncio.Event | None = None
        self.tick_interval = tick_interval

    def request_shutdown(self, reason: str) -> None:
        self.running = False
        self.audit_events.append("agent.signal.shutdown")
        log.info("orderly shutdown requested: %s", reason)
        if self.shutdown_event is not None:
            self.shutdown_event.set()

    def status(self) -> dict[str, object]:
        return {
            "running": self.running,
            "snoozed": time.monotonic() < self.snooze_until,
            "telemetry_ticks": self.telemetry_ticks,
        }

    async def handle(self, reader: asyncio.StreamReader, writer: asyncio.StreamWriter) -> None:
        try:
            request = json.loads((await reader.readline()).decode())
            command = request.get("command")
            if command == "status":
                response = {"ok": True, **self.status()}
            elif command == "snooze":
                seconds = max(0, int(request.get("seconds", 0)))
                self.snooze_until = time.monotonic() + seconds
                response = {"ok": True, **self.status()}
            elif command == "stop":
                if self.gatekeeper.locked:
                    response = {
                        "ok": False,
                        "error": "locked",
                        "retry_after": self.gatekeeper.retry_after,
                    }
                elif self.gatekeeper.authorize_stop(str(request.get("pin", ""))):
                    self.running = False
                    self.audit_events.append("agent.stopped")
                    if self.shutdown_event is not None:
                        self.shutdown_event.set()
                    response = {"ok": True, "stopped": True}
                else:
                    response = {"ok": False, "error": "stop denied"}
            else:
                response = {"ok": False, "error": "unknown command"}
            writer.write((json.dumps(response) + "\n").encode())
            await writer.drain()
        finally:
            writer.close()
            await writer.wait_closed()

    async def run(self) -> None:
        self.socket_path.unlink(missing_ok=True)
        server = await asyncio.start_unix_server(self.handle, str(self.socket_path))
        loop = asyncio.get_running_loop()
        stop_event = asyncio.Event()
        self.shutdown_event = stop_event

        def signal_handler() -> None:
            self.request_shutdown("signal")

        for sig in (signal.SIGINT, signal.SIGTERM):
            try:
                loop.add_signal_handler(sig, signal_handler)
            except (NotImplementedError, RuntimeError):
                pass

        async def ticker() -> None:
            while self.running:
                await asyncio.sleep(self.tick_interval)
                self.telemetry_ticks += 1

        ticker_task = asyncio.create_task(ticker())
        try:
            async with server:
                await stop_event.wait()
        finally:
            ticker_task.cancel()
            await asyncio.gather(ticker_task, return_exceptions=True)
        self.socket_path.unlink(missing_ok=True)


async def run_agent(socket_path: str, gatekeeper: Gatekeeper) -> None:
    await SyncFlowAgent(socket_path, gatekeeper).run()


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--socket", default="/run/syncflow-agent.sock")
    parser.add_argument("--pin-store", default="/var/lib/syncflow-agent/pin.json")
    args = parser.parse_args()
    asyncio.run(run_agent(args.socket, Gatekeeper(PinStore(args.pin_store))))


if __name__ == "__main__":
    main()
