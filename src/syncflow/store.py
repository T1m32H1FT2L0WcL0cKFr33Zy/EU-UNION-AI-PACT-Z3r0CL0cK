# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
import sqlite3
from typing import Any, Literal

from .models import FavoritePin, Project, Task, Tenant, User
from .security import PolicyDenied, PolicyService


class VersionConflict(RuntimeError):
    def __init__(self, current_task: Task):
        super().__init__("task version conflict")
        self.current_task = current_task


class Store:
    def __init__(self, path: str = ":memory:"):
        self.connection = sqlite3.connect(path, check_same_thread=False)
        self.connection.row_factory = sqlite3.Row
        self.connection.executescript(
            """CREATE TABLE IF NOT EXISTS tenants(id TEXT PRIMARY KEY,name TEXT NOT NULL);
            CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY,tenant_id TEXT NOT NULL,
              role TEXT NOT NULL,token TEXT UNIQUE);
            CREATE TABLE IF NOT EXISTS projects(id TEXT PRIMARY KEY,tenant_id TEXT NOT NULL,name TEXT NOT NULL);
            CREATE TABLE IF NOT EXISTS tasks(id TEXT PRIMARY KEY,tenant_id TEXT NOT NULL,
              project_id TEXT NOT NULL,title TEXT NOT NULL,status TEXT NOT NULL,
              version INTEGER NOT NULL,description TEXT NOT NULL DEFAULT '');
            CREATE TABLE IF NOT EXISTS preferences(user_id TEXT NOT NULL,task_id TEXT NOT NULL,
              pinned INTEGER NOT NULL,target TEXT NOT NULL,PRIMARY KEY(user_id,task_id,target));"""
        )
        self.connection.commit()
        self.policy = PolicyService()

    def close(self) -> None:
        self.connection.close()

    def add_tenant(self, tenant: Tenant) -> None:
        self.connection.execute(
            "INSERT OR REPLACE INTO tenants VALUES(?,?)", (tenant.id, tenant.name)
        )
        self.connection.commit()

    def add_user(self, user: User) -> None:
        self.connection.execute(
            "INSERT OR REPLACE INTO users VALUES(?,?,?,?)",
            (user.id, user.tenant_id, user.role, user.token),
        )
        self.connection.commit()

    def add_project(self, project: Project) -> None:
        self.connection.execute(
            "INSERT OR REPLACE INTO projects VALUES(?,?,?)",
            (project.id, project.tenant_id, project.name),
        )
        self.connection.commit()

    def add_task(self, task: Task) -> None:
        self.connection.execute(
            "INSERT OR REPLACE INTO tasks VALUES(?,?,?,?,?,?,?)",
            (
                task.id,
                task.tenant_id,
                task.project_id,
                task.title,
                task.status,
                task.version,
                task.description,
            ),
        )
        self.connection.commit()

    def user_by_token(self, token: str) -> User | None:
        row = self.connection.execute(
            "SELECT id,tenant_id,role,token FROM users WHERE token=?", (token,)
        ).fetchone()
        return User(**dict(row)) if row else None

    def get_task(self, task_id: str) -> Task | None:
        row = self.connection.execute("SELECT * FROM tasks WHERE id=?", (task_id,)).fetchone()
        return Task(**dict(row)) if row else None

    def list_tasks(self, user: User) -> list[Task]:
        rows = self.connection.execute(
            "SELECT * FROM tasks WHERE tenant_id=? ORDER BY id", (user.tenant_id,)
        ).fetchall()
        return [Task(**dict(row)) for row in rows]

    def update_task(
        self, user: User, task_id: str, patch: dict[str, Any], expected_version: int
    ) -> Task:
        task = self.get_task(task_id)
        if task is None:
            raise KeyError(task_id)
        if not self.policy.check(user, "task.write", task):
            raise PolicyDenied("task write denied")
        if task.version != expected_version:
            raise VersionConflict(task)
        allowed = {"title", "status", "description"}
        values = {key: value for key, value in patch.items() if key in allowed}
        merged = {**task.model_dump(), **values, "version": task.version + 1}
        updated = Task.model_validate(merged)
        self.add_task(updated)
        return updated

    def set_favorite(
        self,
        user: User,
        task_id: str,
        pinned: bool,
        target: Literal["taskbar", "app"],
    ) -> tuple[FavoritePin, bool]:
        task = self.get_task(task_id)
        if task is None:
            raise KeyError(task_id)
        if not self.policy.check(user, "preference.write", task):
            raise PolicyDenied("preference write denied")
        old = self.connection.execute(
            "SELECT pinned,target FROM preferences WHERE user_id=? AND task_id=? AND target=?",
            (user.id, task_id, target),
        ).fetchone()
        changed = old is None or bool(old["pinned"]) != pinned
        self.connection.execute(
            "INSERT OR REPLACE INTO preferences VALUES(?,?,?,?)",
            (user.id, task_id, int(pinned), target),
        )
        self.connection.commit()
        return FavoritePin(user_id=user.id, task_id=task_id, pinned=pinned, target=target), changed

    def get_project(self, project_id: str) -> Project | None:
        row = self.connection.execute("SELECT * FROM projects WHERE id=?", (project_id,)).fetchone()
        return Project(**dict(row)) if row else None
