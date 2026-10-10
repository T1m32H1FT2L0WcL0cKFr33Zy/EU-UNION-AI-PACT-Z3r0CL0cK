# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
import sqlite3
from datetime import datetime, timezone
from typing import Any

from .models import User


class TenantScopeError(PermissionError):
    pass


class PolicyDenied(PermissionError):
    pass


class PolicyService:
    def check(self, user: User, action: str, resource: Any) -> bool:
        tenant_id = getattr(resource, "tenant_id", None)
        if tenant_id is not None and tenant_id != user.tenant_id:
            raise TenantScopeError("cross-tenant access denied")
        if user.role == "owner":
            return True
        if user.role == "admin":
            return action in {
                "read",
                "write",
                "task.read",
                "task.write",
                "project.manage",
                "preference.write",
                "audit.read",
                "pip.activate",
                "pip.deactivate",
            }
        if user.role == "member":
            return action in {
                "read",
                "write",
                "task.read",
                "task.write",
                "preference.write",
                "pip.activate",
                "pip.deactivate",
            }
        return action in {"read", "task.read", "pip.activate"}


class AuditLog:
    def __init__(self, connection: sqlite3.Connection):
        self.connection = connection
        self.connection.execute(
            """CREATE TABLE IF NOT EXISTS audit (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                tenant_id TEXT NOT NULL, actor_id TEXT NOT NULL,
                event TEXT NOT NULL, ok INTEGER NOT NULL,
                detail TEXT NOT NULL, ts TEXT NOT NULL
            )"""
        )
        self.connection.commit()

    def record(
        self,
        tenant_id: str,
        actor_id: str,
        event: str,
        ok: bool = True,
        detail: str = "",
    ) -> None:
        self.connection.execute(
            "INSERT INTO audit(tenant_id,actor_id,event,ok,detail,ts) VALUES(?,?,?,?,?,?)",
            (
                tenant_id,
                actor_id,
                event,
                int(ok),
                detail,
                datetime.now(timezone.utc).isoformat(),
            ),
        )
        self.connection.commit()

    def list_for(self, tenant_id: str) -> list[dict[str, Any]]:
        rows = self.connection.execute(
            "SELECT id,tenant_id,actor_id,event,ok,detail,ts FROM audit "
            "WHERE tenant_id=? ORDER BY id",
            (tenant_id,),
        ).fetchall()
        return [
            dict(
                zip(
                    ("id", "tenant_id", "actor_id", "event", "ok", "detail", "ts"),
                    row,
                    strict=False,
                )
            )
            for row in rows
        ]
