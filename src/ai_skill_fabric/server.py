# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""HTTP API for the AI Skill Fabric pipeline."""

import hashlib
import json
import os
import sqlite3
import time
import uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from .math_engine import logical_count

APP = "ai-skill-fabric"
VERSION = os.getenv("AI_SKILL_FABRIC_VERSION", "1.0.0")
HOST = os.getenv("AI_SKILL_FABRIC_HOST", "127.0.0.1")
PORT = int(os.getenv("AI_SKILL_FABRIC_PORT", "8787"))
TOKEN = os.getenv("AI_SKILL_FABRIC_API_TOKEN", "")

BASE_VARIANTS = int(os.getenv("BASE_VARIANTS", "10000000"))
PROCESSING_STAGES = int(os.getenv("PROCESSING_STAGES", "3"))
MASTER_CONFIGS = int(os.getenv("MASTER_CONFIGS", "6"))

ROOT = Path("/var/lib/ai-skill-fabric")
DB_PATH = ROOT / "database" / "skills.db"


def timestamp() -> str:
    return time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())


def digest(value: str) -> str:
    return hashlib.sha256(value.encode("utf-8")).hexdigest()


def database():
    con = sqlite3.connect(DB_PATH)
    con.row_factory = sqlite3.Row
    return con


def init_database() -> None:
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    con = database()
    con.executescript(
        """
        CREATE TABLE IF NOT EXISTS skills (
            skill_id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            category TEXT NOT NULL,
            version TEXT NOT NULL,
            capability TEXT NOT NULL,
            dependencies TEXT NOT NULL,
            author TEXT NOT NULL,
            rights_holder TEXT NOT NULL,
            licence TEXT NOT NULL,
            provenance TEXT NOT NULL,
            revision_id TEXT NOT NULL,
            sha256 TEXT NOT NULL,
            score REAL NOT NULL,
            status TEXT NOT NULL,
            created_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS masterplans (
            master_id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            skill_ids TEXT NOT NULL,
            graph TEXT NOT NULL,
            score REAL NOT NULL,
            status TEXT NOT NULL,
            created_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS pipelines (
            pipeline_id TEXT PRIMARY KEY,
            master_id TEXT NOT NULL,
            definition TEXT NOT NULL,
            status TEXT NOT NULL,
            created_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS audit (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            event TEXT NOT NULL,
            object_id TEXT,
            payload TEXT NOT NULL,
            created_at TEXT NOT NULL
        );
        """
    )
    con.commit()
    con.close()


def audit(event: str, object_id: str = "", payload: dict | None = None) -> None:
    con = database()
    con.execute(
        "INSERT INTO audit(event, object_id, payload, created_at) VALUES (?, ?, ?, ?)",
        (event, object_id, json.dumps(payload or {}, sort_keys=True), timestamp()),
    )
    con.commit()
    con.close()


def create_skill(payload: dict) -> dict:
    canonical = json.dumps(payload, sort_keys=True, separators=(",", ":"))
    skill_id = "SKILL-" + digest(canonical)[:24]
    revision_id = "REV-" + uuid.uuid4().hex[:16]
    sha = digest(canonical)

    con = database()
    con.execute(
        """
        INSERT OR REPLACE INTO skills
        (skill_id, name, category, version, capability, dependencies, author,
         rights_holder, licence, provenance, revision_id, sha256, score, status, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            skill_id,
            payload.get("name", "generated-skill"),
            payload.get("category", "general"),
            payload.get("version", "1.0.0"),
            payload.get("capability", ""),
            json.dumps(payload.get("dependencies", [])),
            payload.get("author", ""),
            payload.get("rights_holder", ""),
            payload.get("licence", ""),
            payload.get("provenance", "generated-by-ai-skill-fabric"),
            revision_id,
            sha,
            float(payload.get("score", 0.0)),
            "candidate",
            timestamp(),
        ),
    )
    con.commit()
    con.close()
    audit("SKILL_CREATED", skill_id, payload)
    return {"skill_id": skill_id, "revision_id": revision_id, "sha256": sha}


def generate_masterplans(count: int):
    con = database()
    rows = con.execute(
        "SELECT * FROM skills ORDER BY score DESC, created_at ASC LIMIT 300"
    ).fetchall()

    if len(rows) < 3:
        con.close()
        return []

    selected = []
    categories = set()
    for row in rows:
        if row["category"] not in categories:
            selected.append(row)
            categories.add(row["category"])
        if len(selected) == 3:
            break
    if len(selected) < 3:
        selected = rows[:3]

    result = []
    for index in range(count):
        master_id = "MASTER-" + uuid.uuid4().hex[:16]
        pipeline_id = "PIPE-" + uuid.uuid4().hex[:16]
        skill_ids = [r["skill_id"] for r in selected]
        score = sum(float(r["score"]) for r in selected) / len(selected)
        graph = {
            "nodes": skill_ids,
            "edges": [[skill_ids[0], skill_ids[1]], [skill_ids[1], skill_ids[2]]],
        }

        con.execute(
            "INSERT INTO masterplans (master_id, title, skill_ids, graph, score, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
            (
                master_id,
                f"Complete Master Configuration {index + 1}",
                json.dumps(skill_ids),
                json.dumps(graph),
                score,
                "draft",
                timestamp(),
            ),
        )
        definition = {
            "pipeline_id": pipeline_id,
            "master_id": master_id,
            "stages": [
                {"stage": 1, "skill_id": skill_ids[0], "gate": "schema"},
                {"stage": 2, "skill_id": skill_ids[1], "gate": "security"},
                {"stage": 3, "skill_id": skill_ids[2], "gate": "benchmark"},
            ],
        }
        con.execute(
            "INSERT INTO pipelines (pipeline_id, master_id, definition, status, created_at) VALUES (?, ?, ?, ?, ?)",
            (pipeline_id, master_id, json.dumps(definition), "draft", timestamp()),
        )
        result.append(
            {
                "master_id": master_id,
                "pipeline_id": pipeline_id,
                "skill_ids": skill_ids,
                "score": score,
            }
        )

    con.commit()
    con.close()
    audit("MASTER_CONFIGURATIONS_CREATED", "", {"count": len(result)})
    return result


class API(BaseHTTPRequestHandler):
    def response(self, code: int, payload: dict) -> None:
        body = json.dumps(payload, indent=2, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    MAX_BODY_BYTES = 1_048_576

    def authorized(self) -> bool:
        import hmac

        expected = f"Bearer {TOKEN}"
        return bool(TOKEN) and hmac.compare_digest(self.headers.get("Authorization", ""), expected)

    def json_body(self) -> dict:
        raw_len = self.headers.get("Content-Length", "0")
        try:
            length = int(raw_len)
        except ValueError as exc:
            raise ValueError("Invalid Content-Length header") from exc
        if length < 0 or length > self.MAX_BODY_BYTES:
            raise ValueError("Payload size out of allowed bounds")
        raw = self.rfile.read(length) if length else b"{}"
        parsed = json.loads(raw.decode("utf-8"))
        if not isinstance(parsed, dict):
            raise ValueError("JSON body must be an object")
        return parsed

    def do_GET(self):
        if self.path == "/health":
            return self.response(200, {"status": "ok", "service": APP, "version": VERSION})
        if not self.authorized():
            return self.response(401, {"error": "unauthorized"})

        con = database()
        if self.path == "/api/v1/status":
            result = {
                "service": APP,
                "version": VERSION,
                "base_variants": BASE_VARIANTS,
                "processing_stages": PROCESSING_STAGES,
                "master_configs": MASTER_CONFIGS,
                "logical_configurations": logical_count(
                    BASE_VARIANTS, PROCESSING_STAGES, MASTER_CONFIGS
                ),
                "model": f"{BASE_VARIANTS} × {PROCESSING_STAGES} × {MASTER_CONFIGS}",
            }
            con.close()
            return self.response(200, result)

        if self.path == "/api/v1/skills":
            rows = [
                dict(r)
                for r in con.execute(
                    "SELECT * FROM skills ORDER BY created_at DESC LIMIT 100"
                ).fetchall()
            ]
            con.close()
            return self.response(200, {"skills": rows})

        if self.path == "/api/v1/masterplans":
            rows = [
                dict(r)
                for r in con.execute(
                    "SELECT * FROM masterplans ORDER BY created_at DESC LIMIT 100"
                ).fetchall()
            ]
            con.close()
            return self.response(200, {"masterplans": rows})

        if self.path == "/api/v1/pipelines":
            rows = [
                dict(r)
                for r in con.execute(
                    "SELECT * FROM pipelines ORDER BY created_at DESC LIMIT 100"
                ).fetchall()
            ]
            con.close()
            return self.response(200, {"pipelines": rows})

        con.close()
        return self.response(404, {"error": "not found"})

    def do_POST(self):
        if not self.authorized():
            return self.response(401, {"error": "unauthorized"})
        try:
            payload = self.json_body()
        except Exception:
            return self.response(400, {"error": "invalid JSON"})

        if self.path == "/api/v1/skills":
            return self.response(201, {"created": True, **create_skill(payload)})

        if self.path == "/api/v1/masterplans/generate":
            count = max(1, min(int(payload.get("count", MASTER_CONFIGS)), 100))
            return self.response(201, {"masterplans": generate_masterplans(count)})

        return self.response(404, {"error": "not found"})

    def log_message(self, format_string, *args):
        print(f"[{APP}] {format_string % args}")


def main():
    init_database()
    server = ThreadingHTTPServer((HOST, PORT), API)
    print(f"{APP} {VERSION} listening on {HOST}:{PORT}")
    server.serve_forever()


if __name__ == "__main__":
    main()
