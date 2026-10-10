# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Notification hooks for the proof run.

``notifier_from_env`` builds a notifier from
``TINKERBELL_NOTIFY_WEBHOOK`` (webhook URL) and ``TINKERBELL_NOTIFY_FILE``
(JSONL path); when neither is set it falls back to ``LogNotifier``.
"""

from __future__ import annotations

import json
import logging
import os
import time
from dataclasses import dataclass, field
from pathlib import Path
from typing import Protocol

import httpx

log = logging.getLogger("tinkerbell_proof.notify")


@dataclass
class Notification:
    level: str
    title: str
    message: str
    timestamp: float = field(default_factory=time.time)
    context: dict = field(default_factory=dict)

    def to_dict(self) -> dict:
        return {
            "level": self.level,
            "title": self.title,
            "message": self.message,
            "timestamp": self.timestamp,
            "context": self.context,
        }


class Notifier(Protocol):
    def send(self, notification: Notification) -> bool: ...


class LogNotifier:
    def send(self, notification: Notification) -> bool:
        log.log(
            logging.WARNING if notification.level == "error" else logging.INFO,
            "%s: %s",
            notification.title,
            notification.message,
        )
        return True


class FileNotifier:
    def __init__(self, path: str | Path) -> None:
        self.path = Path(path)

    def send(self, notification: Notification) -> bool:
        try:
            self.path.parent.mkdir(parents=True, exist_ok=True)
            with self.path.open("a", encoding="utf-8") as fh:
                fh.write(json.dumps(notification.to_dict()) + "\n")
        except OSError as exc:
            log.warning("FileNotifier failed to write %s: %s", self.path, exc)
            return False
        return True


class WebhookNotifier:
    def __init__(self, url: str, client: httpx.Client | None = None) -> None:
        self.url = url
        self._client = client

    def send(self, notification: Notification) -> bool:
        try:
            if self._client is not None:
                resp = self._client.post(self.url, json=notification.to_dict())
            else:
                resp = httpx.post(self.url, json=notification.to_dict(), timeout=5.0)
        except httpx.HTTPError as exc:
            log.warning("WebhookNotifier failed: %s", exc)
            return False
        if resp.is_error:
            log.warning("WebhookNotifier got HTTP %s", resp.status_code)
            return False
        return True


class MultiNotifier:
    def __init__(self, notifiers: list[Notifier]) -> None:
        self.notifiers = notifiers

    def send(self, notification: Notification) -> bool:
        ok = True
        for notifier in self.notifiers:
            ok = notifier.send(notification) and ok
        return ok


def notifier_from_env() -> Notifier:
    notifiers: list[Notifier] = []
    webhook = os.environ.get("TINKERBELL_NOTIFY_WEBHOOK")
    if webhook:
        notifiers.append(WebhookNotifier(webhook))
    file_path = os.environ.get("TINKERBELL_NOTIFY_FILE")
    if file_path:
        notifiers.append(FileNotifier(file_path))
    if not notifiers:
        return LogNotifier()
    return MultiNotifier(notifiers)
