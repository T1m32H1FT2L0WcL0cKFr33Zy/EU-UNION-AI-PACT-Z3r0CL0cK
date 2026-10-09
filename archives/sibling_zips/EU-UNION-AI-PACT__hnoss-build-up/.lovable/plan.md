
# HCOS Portal — Real Operator Portal (no fakes, no placeholders)

A genuine operational portal. Every value comes from a real source: real auth, real database rows you create, real HTTP calls to nodes you register, real measured latency, real persisted logs. No simulated metrics, no random animations dressed as data, no placeholder text.

## Core principle
If a value is shown, it was either entered by you, persisted in the database, or fetched live from a node endpoint right now. If a node has never responded, the UI says **NO DATA** — never an invented number.

---

## Routes

**Public**
- `/` — Login / Signup. Email + password. Nothing else, no marketing.
- `/reset-password` — Password reset target page.

**Protected (`_authenticated/`)**
- `/portal` — Overview: counts of your nodes (online / offline / unknown), aggregate of *real* last-known CPU/RAM/GPU/storage from `node_metrics`, latest 20 real activity log rows.
- `/portal/nodes` — Your registered nodes. Add / edit / delete. Each row shows real `last_seen_at`, real status, "Ping now" button that performs a live HTTP call.
- `/portal/nodes/$nodeId` — Single node: live ping, live metrics fetch, time-series chart of stored `node_metrics` snapshots, recent activity for this node.
- `/portal/peerings` — Define real peerings between two of your nodes. "Test now" measures real round-trip latency by calling each node's `/health`.
- `/portal/operations` — Live operations console. Realtime stream of `activity_log` via Lovable Cloud Realtime. Buttons: "Ping all", "Refresh metrics on all".
- `/portal/settings` — Profile (callsign, avatar). Cron secret rotation. **HCOS Node Spec** docs panel showing the exact endpoints your node must expose so this portal can talk to it.

---

## What "real connections" means concretely

When you register a node you provide:
- `name`
- `endpoint_url` (e.g. `https://my-node.example.com`)
- `auth_token` (optional Bearer; stored encrypted server-side, never sent to browser)
- `region`, `node_type`

The portal then performs real outbound HTTP from server functions:
- `pingNode` → `GET {endpoint_url}/health` with the Bearer token. Updates `status` (`online` | `offline` | `degraded`) and `last_seen_at` from the actual response.
- `fetchNodeMetrics` → `GET {endpoint_url}/metrics` expecting JSON `{ cpu_pct, mem_pct, gpu_pct, storage_pct, throughput_mbps, ... }`. Stores the parsed result as a row in `node_metrics`. Whatever the node returns is what is shown — nothing fabricated.
- `testPeering` → measures real round-trip ms by hitting source then target `/health` and recording `last_latency_ms`.
- Every action writes a real row to `activity_log`.

A scheduled server route `POST /api/cron/heartbeat` (protected by a shared secret header) iterates all nodes and calls `pingNode` + `fetchNodeMetrics`. You can wire any external scheduler (cron-job.org, GitHub Actions, your own host) to call it. Without a scheduler, ping/refresh still happens whenever you click the button — still real.

A node that returns nothing meaningful shows nothing meaningful. The portal does not lie.

---

## Database (Lovable Cloud)

| Table | Columns |
|---|---|
| `profiles` | `id` (=auth.uid), `callsign`, `avatar_url`, `created_at` — auto-created via `on_auth_user_created` trigger |
| `app_role` enum | `admin`, `operator` |
| `user_roles` | `id`, `user_id`, `role` — separate table; `has_role()` security-definer function |
| `nodes` | `id`, `owner_id`, `name`, `endpoint_url`, `auth_token_encrypted`, `region`, `node_type`, `status`, `last_seen_at`, `last_error`, `created_at` |
| `node_metrics` | `id`, `node_id`, `captured_at`, `cpu_pct`, `mem_pct`, `gpu_pct`, `storage_pct`, `throughput_mbps`, `raw_json` |
| `peerings` | `id`, `owner_id`, `source_node_id`, `target_node_id`, `last_latency_ms`, `last_tested_at`, `last_error` |
| `activity_log` | `id`, `owner_id`, `node_id`, `event_type`, `severity`, `message`, `created_at` |

RLS: every row scoped to `owner_id = auth.uid()`. Admins (`has_role(uid,'admin')`) see all. Realtime enabled on `nodes`, `node_metrics`, `activity_log`.

`auth_token_encrypted` uses `pgcrypto` with a server-side key from Lovable Cloud secrets (`NODE_TOKEN_ENCRYPTION_KEY`). Plaintext token is only available inside server functions.

---

## Server functions (`src/server/`)

- `nodes.functions.ts` — `createNode`, `updateNode`, `deleteNode`, `pingNode`, `fetchNodeMetrics`, `listNodes`
- `peerings.functions.ts` — `createPeering`, `deletePeering`, `testPeering`
- `operations.functions.ts` — `pingAllNodes`, `refreshAllMetrics`
- All use `requireSupabaseAuth` middleware. Zod validation on every input.
- Server route `src/routes/api/cron/heartbeat.ts` — POST, validates `X-Cron-Secret` header, runs `pingAllNodes` + `refreshAllMetrics` for every node across all owners.

---

## UI

Neon cyberpunk shell — black base, cyan/magenta accents, monospace, scanline header, neon glow on focus. Sidebar nav. Status pills (`ONLINE`, `OFFLINE`, `DEGRADED`, `UNKNOWN`). Tables and forms only — no fake animated dashboards. Realtime activity ticker driven by actual `activity_log` inserts.

---

## HCOS Node Spec (shown in `/portal/settings`)

So you can stand up a real node and see the portal light up immediately:

```text
GET /health
  -> 200 { "status": "ok", "version": "..." }
GET /metrics
  -> 200 {
    "cpu_pct": number, "mem_pct": number,
    "gpu_pct": number|null, "storage_pct": number,
    "throughput_mbps": number
  }
Auth: Authorization: Bearer <token>  (optional, matches token you registered)
```

Any HTTP server (Bun, Node, Python, Go) implementing those two endpoints is a real HCOS node and will appear live in the portal.

---

## Build phases (one batch)
1. Lovable Cloud: tables, RLS, `app_role` + `user_roles` + `has_role()`, `profiles` trigger, pgcrypto + encryption secret.
2. Auth screen at `/` + `/reset-password`.
3. `_authenticated` guard, neon portal shell, sidebar.
4. Server functions for nodes, peerings, operations + `/api/cron/heartbeat` route.
5. Pages: overview, nodes list, node detail (with real metrics chart), peerings, operations console, settings.
6. Realtime subscriptions wired to overview + operations.
7. Node Spec docs panel in settings.

No mocks. No placeholders. No fake numbers. Ever.
