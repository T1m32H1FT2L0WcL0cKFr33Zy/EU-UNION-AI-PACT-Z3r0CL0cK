# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
from .models import Project, Task, Tenant, User
from .store import Store


def seed_demo(store: Store) -> None:
    for tenant_id, name in (("acme", "Acme"), ("globex", "Globex")):
        store.add_tenant(Tenant(id=tenant_id, name=name))
        for role in ("owner", "admin", "member", "guest"):
            store.add_user(
                User(
                    id=f"{tenant_id}-{role}",
                    tenant_id=tenant_id,
                    role=role,
                    token=f"tok-{tenant_id}-{role}",
                )
            )
        project = Project(id=f"{tenant_id}-project", tenant_id=tenant_id, name=f"{name} Flow")
        store.add_project(project)
        for number in range(1, 4):
            store.add_task(
                Task(
                    id=f"{tenant_id}-task-{number}",
                    tenant_id=tenant_id,
                    project_id=project.id,
                    title=f"{name} Task {number}",
                    status="todo",
                    version=1,
                    description=f"Keep {name} task {number} in flow.",
                )
            )
