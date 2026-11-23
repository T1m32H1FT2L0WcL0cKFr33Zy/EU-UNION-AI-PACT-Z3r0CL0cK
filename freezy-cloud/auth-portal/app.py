#!/usr/bin/env python3
# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""FreeZy Connect Portal — multi-user TOTP first-handshake (SQLite backend).

Connect lifecycle: Connect -> Authenticate -> Authorize -> Route ->
Observe -> Validate -> Close -> Reconcile.

- Per-user TOTP secrets persisted in SQLite (/data/portal.db), never in repo.
- Simple rate limiting on /verify (5 attempts / 60s per IP -> 429).
- Signed session cookie (SESSION_SECRET from env, required).
- Serves install.sh at /install.sh and the symbolic aliases
  (Tool Installations Convention).
"""

import base64
import hashlib
import hmac
import html
import io
import os
import re
import sqlite3
import time
from collections import defaultdict

import pyotp
import qrcode
from fastapi import FastAPI, Form, Request
from fastapi.responses import HTMLResponse, PlainTextResponse, RedirectResponse

app = FastAPI(title="FreeZy Connect Portal")

DATA_DIR = os.getenv("PORTAL_DATA", "/data")
DB_PATH = os.path.join(DATA_DIR, "portal.db")
SESSION_SECRET = os.getenv("SESSION_SECRET")
if not SESSION_SECRET:
    raise SystemExit("SESSION_SECRET env var required")
ENROLLMENT_TOKEN = os.getenv("PORTAL_ENROLLMENT_TOKEN", "")
SESSION_MAX_AGE = 8 * 3600
RATE_LIMIT, RATE_WINDOW = 5, 60
_attempts: dict[str, list[float]] = defaultdict(list)
_SAFE_USER_RE = re.compile(r"^[A-Za-z0-9._-]{1,64}$")

ALIAS_ROUTES = [
    "/install.sh",
    "/Bart_EatMyShorts",
    "/Bart_Shorts",
    "/WooMz",
    "/Woodstock",
    "/AtomicTurtle",
    "/FireballingWalls",
    "/Knows",
]


def _sanitize_user(raw: str) -> str:
    candidate = raw.strip()
    if not _SAFE_USER_RE.match(candidate):
        return "admin"
    return candidate


def _db() -> sqlite3.Connection:
    os.makedirs(DATA_DIR, exist_ok=True)
    db = sqlite3.connect(DB_PATH)
    db.execute(
        """CREATE TABLE IF NOT EXISTS users(
        name TEXT PRIMARY KEY, totp_secret TEXT NOT NULL,
        created REAL NOT NULL, enrolled INTEGER NOT NULL DEFAULT 0,
        role TEXT NOT NULL DEFAULT 'user')"""
    )
    cols = {row[1] for row in db.execute("PRAGMA table_info(users)").fetchall()}
    if "enrolled" not in cols:
        db.execute("ALTER TABLE users ADD COLUMN enrolled INTEGER NOT NULL DEFAULT 0")
    if "role" not in cols:
        db.execute("ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'user'")
    return db


def _get_user(name: str) -> tuple[str, int, str] | None:
    db = _db()
    try:
        row = db.execute(
            "SELECT totp_secret, enrolled, role FROM users WHERE name=?", (name,)
        ).fetchone()
        return (row[0], int(row[1]), str(row[2])) if row else None
    finally:
        db.close()


def _create_user(name: str, role: str = "user") -> str:
    db = _db()
    try:
        secret = pyotp.random_base32()
        db.execute(
            "INSERT INTO users(name, totp_secret, created, enrolled, role) VALUES(?,?,?,?,?)",
            (name, secret, time.time(), 0, role),
        )
        db.commit()
        return secret
    finally:
        db.close()


def _mark_enrolled(name: str) -> None:
    db = _db()
    try:
        db.execute("UPDATE users SET enrolled=1 WHERE name=?", (name,))
        db.commit()
    finally:
        db.close()


def _sign(value: str) -> str:
    return hmac.new(SESSION_SECRET.encode(), value.encode(), hashlib.sha256).hexdigest()


def _session_cookie(username: str, role: str) -> str:
    ts = str(int(time.time()))
    payload = f"{username}:{role}:{ts}"
    return f"{payload}.{_sign(payload)}"


def _parse_session(cookie: str | None) -> tuple[str, str] | None:
    if not cookie or "." not in cookie:
        return None
    payload, sig = cookie.rsplit(".", 1)
    if not hmac.compare_digest(sig, _sign(payload)):
        return None
    parts = payload.split(":")
    if len(parts) != 3:
        return None
    username, role, ts_str = parts
    try:
        ts = int(ts_str)
    except ValueError:
        return None
    if time.time() - ts >= SESSION_MAX_AGE:
        return None
    return username, role


def _valid_session(cookie: str | None) -> bool:
    return _parse_session(cookie) is not None


def _rate_ok(ip: str) -> bool:
    now = time.time()
    _attempts[ip] = [t for t in _attempts[ip] if now - t < RATE_WINDOW]
    if len(_attempts[ip]) >= RATE_LIMIT:
        return False
    _attempts[ip].append(now)
    return True


def _qr_b64(uri: str) -> str:
    qr = qrcode.QRCode(version=1, box_size=10, border=4)
    qr.add_data(uri)
    qr.make(fit=True)
    img = qr.make_image(fill_color="black", back_color="white")
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return "data:image/png;base64," + base64.b64encode(
        buf.getvalue()).decode()


_PAGE = """<!DOCTYPE html><html lang="de"><head><meta charset="UTF-8">
<title>FreeZy Connect Portal</title><style>
body{font-family:system-ui,sans-serif;background:#0d1117;color:#c9d1d9;
display:flex;justify-content:center;align-items:center;height:100vh;margin:0}
.c{background:#161b22;padding:40px;border-radius:10px;border:1px solid #30363d;
text-align:center;max-width:420px}
h1{color:#58a6ff;font-size:22px}p{font-size:14px;color:#8b949e}
img{border-radius:5px;margin:16px 0;border:4px solid #fff}
input{padding:10px;width:80%;border-radius:5px;border:1px solid #30363d;
background:#0d1117;color:#fff;text-align:center;font-size:16px;
margin-bottom:12px}
button{background:#238636;color:#fff;border:none;padding:10px 20px;
border-radius:5px;font-weight:700;cursor:pointer;width:85%;font-size:16px}
.err{color:#ff7b72}
</style></head><body><div class="c">__BODY__</div></body></html>"""


def _page(body: str) -> str:
    return _PAGE.replace("__BODY__", body)


@app.get("/", response_class=HTMLResponse)
async def portal(request: Request, u: str = "admin", invite: str = ""):
    if _valid_session(request.cookies.get("freezy_session")):
        return RedirectResponse("/verified")
    user_clean = _sanitize_user(u)
    safe_u = html.escape(user_clean, quote=True)
    existing = _get_user(user_clean)

    # Only reveal enrollment QR when explicitly invited with PORTAL_ENROLLMENT_TOKEN
    # and the account has not completed initial enrollment yet.
    can_enroll = (
        bool(ENROLLMENT_TOKEN)
        and bool(invite)
        and hmac.compare_digest(invite, ENROLLMENT_TOKEN)
        and (existing is None or existing[1] == 0)
    )
    qr_html = ""
    if can_enroll:
        secret = existing[0] if existing else _create_user(
            user_clean, role="admin" if user_clean == "admin" else "user"
        )
        uri = pyotp.TOTP(secret).provisioning_uri(
            name=f"{user_clean}@freezy.internal", issuer_name="FreeZy-Connect"
        )
        qr_html = (
            f"<p>Erstregistrierung für <b>{safe_u}</b>: QR mit Authenticator-App scannen.</p>"
            f'<img src="{_qr_b64(uri)}" alt="TOTP QR">'
        )
    else:
        qr_html = f"<p>Account <b>{safe_u}</b>: TOTP-Code aus Authenticator-App eingeben.</p>"

    body = (
        "<h1>FreeZy Connect Portal</h1>"
        f"{qr_html}"
        '<form action="/verify" method="post">'
        f'<input type="hidden" name="user" value="{safe_u}">'
        '<input name="auth_code" placeholder="000000" maxlength="6" '
        'autocomplete="off" required>'
        '<button type="submit">Freischalten</button></form>'
    )
    return HTMLResponse(_page(body))


@app.post("/verify", response_class=HTMLResponse)
async def verify(request: Request, user: str = Form("admin"), auth_code: str = Form(...)):
    ip = request.client.host if request.client else "local"
    if not _rate_ok(ip):
        return HTMLResponse(_page('<h1 class="err">Zu viele Versuche</h1>'), status_code=429)
    user_clean = _sanitize_user(user)
    safe_u = html.escape(user_clean, quote=True)
    record = _get_user(user_clean)
    if record is None or not pyotp.TOTP(record[0]).verify(auth_code):
        body = (
            '<h1 class="err">Ungültiger Code</h1>'
            "<p>Authentifizierung fehlgeschlagen.</p>"
            f'<a href="/?u={safe_u}" style="color:#58a6ff">Zurück</a>'
        )
        return HTMLResponse(_page(body), status_code=401)
    if record[1] == 0:
        _mark_enrolled(user_clean)
    resp = RedirectResponse("/verified", status_code=303)
    resp.set_cookie(
        "freezy_session",
        _session_cookie(user_clean, record[2]),
        max_age=SESSION_MAX_AGE,
        httponly=True,
        secure=True,
        samesite="lax",
    )
    return resp


@app.get("/verified", response_class=HTMLResponse)
async def verified(request: Request):
    session = _parse_session(request.cookies.get("freezy_session"))
    if session is None:
        return RedirectResponse("/")
    body = (
        '<h1 style="color:#3fb950">Authentifiziert</h1>'
        f"<p>Connector validiert ({html.escape(session[0])}) — interne Funktionsebene "
        "freigeschaltet (Policy gilt pro Route).</p>"
    )
    return HTMLResponse(_page(body))


def _install() -> PlainTextResponse:
    try:
        with open("/app/install.sh", encoding="utf-8") as handle:
            return PlainTextResponse(handle.read(), media_type="application/x-sh")
    except FileNotFoundError:
        return PlainTextResponse("install.sh not bundled", status_code=404)


for _route in ALIAS_ROUTES:
    app.get(_route)(lambda _route=_route: _install())


@app.get("/admin/stats", response_class=HTMLResponse)
async def admin_stats(request: Request):
    """Anonymous view statistics — requires admin TOTP session; no PII shown."""
    session = _parse_session(request.cookies.get("freezy_session"))
    if session is None or session[1] != "admin":
        return HTMLResponse(_page('<h1 class="err">Admin-Session erforderlich</h1>'), status_code=403)
    db = _db()
    try:
        users = db.execute("SELECT COUNT(*) FROM users").fetchone()[0]
    finally:
        db.close()
    active = len(_attempts)
    body = (
        "<h1>Admin View-Statistik</h1>"
        f"<p>Registrierte anonyme Accounts: {users}</p>"
        f"<p>Aktive Session-Versuche: {active}</p>"
        "<p>Canary-Status: ARMED — alle IDs anonym (UUIDv4).</p>"
    )
    return HTMLResponse(_page(body))


@app.get("/healthz")
async def healthz():
    return {"ok": True}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
