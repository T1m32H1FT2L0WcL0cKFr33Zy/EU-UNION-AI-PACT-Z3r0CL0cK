# RK-113 — PROOF.md

**Typ:** .md · **Umfang:** 291 Wörter (~0.8 Seiten) · **Quelle:** EU-UNION-AI-PACT-Z3r0CL0cK-1.0.0(1)

---

# SyncFlow Proof-of-Function

- Generated (UTC): `2026-09-16T04:08:15.611498+00:00`
- Python: `3.12.8 (cpython)`
- Git commit: `0025e0c`
- Totals: **21 passed / 0 failed**

| Check | Result | Evidence |
|---|---|---|
| health | PASS | GET /v1/health → 200 |
| auth required | PASS | GET /v1/tasks → 401 |
| guest can read | PASS | GET /v1/tasks → 200 |
| guest audit denied | PASS | GET /v1/audit → 403 |
| tenant isolation | PASS | cross-tenant PATCH → 403 |
| policy denial audit | PASS | audit events: ['policy.denied', 'policy.denied'] |
| unknown task | PASS | PATCH /v1/tasks/missing → 404 |
| guest cannot PATCH | PASS | guest PATCH → 403 |
| optimistic version conflict | PASS | first=200, stale=409 |
| favorite idempotent | PASS | changed values: True, False |
| favorite endpoint | PASS | pins=[{'user_id': 'acme-member', 'task_id': 'acme-task-1', 'pinned': True, 'target': 'taskbar'}] |
| pin audit | PASS | pin.created present |
| PIP minimal projection | PASS | projection keys: ['short_text', 'status', 'task_id', 'title'] |
| PIP audit | PASS | pip.activated present |
| SSE query auth | PASS | token query resolves to acme-owner; live 200 covered by curl verification |
| SSE tenant filtering | PASS | acme=1, globex=0 within 0.3s after task.updated PATCH flow |
| agent status | PASS | status={'ok': True, 'running': True, 'snoozed': False, 'telemetry_ticks': 0} |
| agent snooze telemetry | PASS | status={'ok': True, 'running': True, 'snoozed': True, 'telemetry_ticks': 4} |
| agent wrong PIN denied | PASS | response={'ok': False, 'error': 'stop denied'} |
| agent lockout | PASS | response={'ok': False, 'error': 'locked', 'retry_after': 59} |
| agent orderly shutdown | PASS | audit=['agent.signal.shutdown'] |


---
*RK-113 · Teil V · Beginn S. 1413*
