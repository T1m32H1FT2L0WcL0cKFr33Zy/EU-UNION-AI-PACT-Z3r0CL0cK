# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Literal

from fastapi import Depends, FastAPI, Header, HTTPException, Request
from fastapi.responses import HTMLResponse, JSONResponse, StreamingResponse
from pydantic import BaseModel, ConfigDict, Field

from .models import SyncFlowEvent, User
from .realtime import EventBus, pip_projection, sse_stream
from .security import AuditLog, TenantScopeError
from .store import Store, VersionConflict


class TaskPatch(BaseModel):
    patch: dict[str, Any]
    expected_version: int = Field(alias="expected_version")
    model_config = ConfigDict(populate_by_name=True)


class FavoriteRequest(BaseModel):
    task_id: str = Field(alias="taskId")
    pinned: bool
    target: Literal["taskbar", "app"]
    model_config = ConfigDict(populate_by_name=True)


def resolve_user(
    store: Store,
    authorization: str | None = None,
    query_token: str | None = None,
) -> User:
    header = authorization
    if not header and query_token:
        header = f"Bearer {query_token}"
    if not header or not header.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="Bearer token required")
    user = store.user_by_token(header[7:].strip())
    if user is None:
        raise HTTPException(status_code=401, detail="invalid token")
    return user


def create_app(store: Store, bus: EventBus, audit: AuditLog) -> FastAPI:
    app = FastAPI(title="SyncFlow")

    def current_user(authorization: str | None = Header(default=None)) -> User:
        return resolve_user(store, authorization)

    def current_user_sse(
        request: Request, authorization: str | None = Header(default=None)
    ) -> User:
        return resolve_user(store, authorization, request.query_params.get("token"))

    def denied(user: User, detail: str = "policy denied") -> HTTPException:
        audit.record(user.tenant_id, user.id, "policy.denied", False, detail)
        return HTTPException(status_code=403, detail=detail)

    def event(
        user: User,
        resource: Literal["task", "project", "preference"],
        resource_id: str,
        version: int,
        event_type: Literal["task.updated", "task.favorite.changed", "pip.preference.changed"],
        payload: dict[str, Any],
    ) -> SyncFlowEvent:
        return SyncFlowEvent(
            id=str(uuid.uuid4()),
            tenantId=user.tenant_id,
            actorId=user.id,
            resource=resource,
            resourceId=resource_id,
            version=version,
            type=event_type,
            payload=payload,
            occurredAt=datetime.now(timezone.utc).isoformat(),
        )

    @app.get("/v1/health")
    def health() -> dict[str, str]:
        return {"status": "ok"}

    @app.get("/v1/tasks")
    def tasks(user: User = Depends(current_user)) -> list[dict[str, Any]]:  # noqa: B008
        return [task.model_dump() for task in store.list_tasks(user)]

    @app.patch("/v1/tasks/{task_id}", response_model=None)
    async def patch_task(
        task_id: str,
        body: TaskPatch,
        user: User = Depends(current_user),  # noqa: B008
    ) -> Any:
        try:
            task = store.update_task(user, task_id, body.patch, body.expected_version)
        except TenantScopeError as exc:
            raise denied(user, str(exc)) from exc
        except PermissionError as exc:
            raise denied(user, str(exc)) from exc
        except VersionConflict as exc:
            return JSONResponse(
                status_code=409,
                content={"detail": "version conflict", "current": exc.current_task.model_dump()},
            )
        except KeyError as exc:
            raise HTTPException(status_code=404, detail="task not found") from exc
        await bus.publish(
            event(user, "task", task.id, task.version, "task.updated", task.model_dump())
        )
        return task.model_dump()

    @app.put("/v1/preferences/favorite-task")
    async def favorite(  # noqa: B008
        body: FavoriteRequest,
        user: User = Depends(current_user),  # noqa: B008
    ) -> dict[str, Any]:
        try:
            pin, changed = store.set_favorite(user, body.task_id, body.pinned, body.target)
        except TenantScopeError as exc:
            raise denied(user, str(exc)) from exc
        except PermissionError as exc:
            raise denied(user, str(exc)) from exc
        except KeyError as exc:
            raise HTTPException(status_code=404, detail="task not found") from exc
        audit_event = "pin.created" if body.pinned else "pin.deleted"
        if changed:
            audit.record(user.tenant_id, user.id, audit_event)
            task = store.get_task(body.task_id)
            assert task is not None
            await bus.publish(
                event(
                    user,
                    "preference",
                    body.task_id,
                    task.version,
                    "task.favorite.changed",
                    pin.model_dump(),
                )
            )
        return {"favorite": pin.model_dump(), "changed": changed}

    @app.get("/v1/preferences/favorites")
    def favorites(user: User = Depends(current_user)) -> list[dict[str, Any]]:  # noqa: B008
        rows = store.connection.execute(
            "SELECT task_id,pinned,target FROM preferences WHERE user_id=? ORDER BY task_id",
            (user.id,),
        ).fetchall()
        return [
            {
                "user_id": user.id,
                "task_id": row["task_id"],
                "pinned": bool(row["pinned"]),
                "target": row["target"],
            }
            for row in rows
        ]

    async def pip_change(task_id: str, user: User, active: bool) -> dict[str, Any]:
        task = store.get_task(task_id)
        if task is None:
            raise HTTPException(status_code=404, detail="task not found")
        try:
            if not store.policy.check(user, "pip.activate" if active else "pip.deactivate", task):
                raise denied(user)
        except TenantScopeError as exc:
            raise denied(user, str(exc)) from exc
        audit.record(user.tenant_id, user.id, "pip.activated" if active else "pip.deactivated")
        await bus.publish(
            event(
                user,
                "preference",
                task_id,
                task.version,
                "pip.preference.changed",
                {"active": active},
            )
        )
        return {"projection": pip_projection(task), "sync_cursor": task.version}

    @app.post("/v1/pip/{task_id}/activate")
    async def activate(task_id: str, user: User = Depends(current_user)) -> dict[str, Any]:  # noqa: B008
        return await pip_change(task_id, user, True)

    @app.post("/v1/pip/{task_id}/deactivate")
    async def deactivate(task_id: str, user: User = Depends(current_user)) -> dict[str, Any]:  # noqa: B008
        return await pip_change(task_id, user, False)

    @app.get("/v1/events/stream")
    async def stream(
        user: User = Depends(current_user_sse),  # noqa: B008
    ) -> StreamingResponse:
        return StreamingResponse(
            sse_stream(bus, user.tenant_id, user),
            media_type="text/event-stream",
            headers={"Cache-Control": "no-cache"},
        )

    @app.get("/v1/audit")
    def audit_events(user: User = Depends(current_user)) -> list[dict[str, Any]]:  # noqa: B008
        if user.role not in {"owner", "admin"}:
            raise denied(user)
        return audit.list_for(user.tenant_id)

    @app.get("/", response_class=HTMLResponse)
    def index() -> str:
        return (Path(__file__).parent / "web" / "index.html").read_text(encoding="utf-8")

    return app
