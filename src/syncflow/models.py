# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class Tenant(BaseModel):
    id: str
    name: str


class User(BaseModel):
    id: str
    tenant_id: str
    role: Literal["owner", "admin", "member", "guest"]
    token: str | None = None


class Project(BaseModel):
    id: str
    tenant_id: str
    name: str


class Task(BaseModel):
    id: str
    tenant_id: str
    project_id: str
    title: str
    status: str
    version: int
    description: str = ""


class FavoritePin(BaseModel):
    user_id: str
    task_id: str
    pinned: bool
    target: Literal["taskbar", "app"]


class SyncFlowEvent(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    id: str
    tenant_id: str = Field(alias="tenantId")
    actor_id: str = Field(alias="actorId")
    resource: Literal["task", "project", "preference"]
    resource_id: str = Field(alias="resourceId")
    version: int
    type: Literal["task.updated", "task.favorite.changed", "pip.preference.changed"]
    payload: dict
    occurred_at: str = Field(alias="occurredAt")
