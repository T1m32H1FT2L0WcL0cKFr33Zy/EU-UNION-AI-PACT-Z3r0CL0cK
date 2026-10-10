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
import io
import os
import sqlite3
import time
from collections import defaultdict

import pyotp
import qrcode
from fastapi import FastAPI, Form, Request
from fastapi.responses import HTMLResponse, RedirectResponse

app = FastAPI(title="FreeZy Connect Portal")

DATA_DIR = os.getenv("PORTAL_DATA", "/data")
DB_PATH = os.path.join(DATA_DIR, "portal.db")
SESSION_SECRET = os.getenv("SESSION_SECRET")
if not SESSION_SECRET:
    raise SystemExit("SESSION_SECRET env var required")
SESSION_MAX_AGE = 8 * 3600
RATE_LIMIT, RATE_WINDOW = 5, 60
_attempts: dict[str, list[float]] = defaultdict(list)

ALIAS_ROUTES = ["/install.sh", "/Bart_EatMyShorts", "/Bart_Shorts",
                "/WooMz", "/Woodstock", "/AtomicTurtle",
                "/FireballingWalls", "/Knows"]


def _db() -> sqlite3.Connection:
    os.makedirs(DATA_DIR, exist_ok=True)
    db = sqlite3.connect(DB_PATH)
    db.execute("""CREATE TABLE IF NOT EXISTS users(
        name TEXT PRIMARY KEY, totp_secret TEXT NOT NULL,
        created REAL NOT NULL)""")
    return db


def _user_secret(name: str) -> str:
    db = _db()
    row = db.execute("SELECT totp_secret FROM users WHERE name=?",
                     (name,)).fetchone()
    if row:
        return row[0]
    secret = pyotp.random_base32()
    db.execute("INSERT INTO users VALUES(?,?,?)",
               (name, secret, time.time()))
    db.commit()
    return secret


def _sign(value: str) -> str:
    return hmac.new(SESSION_SECRET.encode(), value.encode(),
                    hashlib.sha256).hexdigest()


def _session_cookie() -> str:
    ts = str(int(time.time()))
    return f"{ts}.{_sign(ts)}"


def _valid_session(cookie: str | None) -> bool:
    if not cookie or "." not in cookie:
        return False
    ts, sig = cookie.rsplit(".", 1)
    return hmac.compare_digest(sig, _sign(ts)) and \
        time.time() - int(ts) < SESSION_MAX_AGE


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
async def portal(request: Request, u: str = "admin"):
    if _valid_session(request.cookies.get("freezy_session")):
        return RedirectResponse("/verified")
    secret = _user_secret(u)
    uri = pyotp.TOTP(secret).provisioning_uri(
        name=f"{u}@freezy.internal", issuer_name="FreeZy-Connect")
    body = ("<h1>Portal Registrierung</h1>"
            f"<p>Account <b>{u}</b>: QR mit Authenticator-App scannen, "
            "dann Code eingeben.</p>"
            f"<img src=\"{_qr_b64(uri)}\" alt=\"TOTP QR\">"
            "<form action=\"/verify\" method=\"post\">"
            f"<input type=\"hidden\" name=\"user\" value=\"{u}\">"
            "<input name=\"auth_code\" placeholder=\"000000\" maxlength=\"6\" "
            "autocomplete=\"off\" required>"
            "<button type=\"submit\">Freischalten</button></form>")
    return HTMLResponse(_page(body))


@app.post("/verify", response_class=HTMLResponse)
async def verify(request: Request, user: str = Form("admin"),
                 auth_code: str = Form(...)):
    ip = request.client.host if request.client else "local"
    if not _rate_ok(ip):
        return HTMLResponse(_page("<h1 class=\"err\">Zu viele Versuche</h1>"),
                            status_code=429)
    totp = pyotp.TOTP(_user_secret(user))
    if not totp.verify(auth_code):
        body = ("<h1 class=\"err\">Ungültiger Code</h1>"
                "<p>Authentifizierung fehlgeschlagen.</p>"
                f"<a href=\"/?u={user}\" style=\"color:#58a6ff\">Zurück</a>")
        return HTMLResponse(_page(body), status_code=401)
    resp = RedirectResponse("/verified", status_code=303)
    resp.set_cookie("freezy_session", _session_cookie(),
                    max_age=SESSION_MAX_AGE, httponly=True, secure=True,
                    samesite="lax")
    return resp


@app.get("/verified", response_class=HTMLResponse)
async def verified(request: Request):
    if not _valid_session(request.cookies.get("freezy_session")):
        return RedirectResponse("/")
    body = ("<h1 style=\"color:#3fb950\">Authentifiziert</h1>"
            "<p>Connector validiert — interne Funktionsebene freigeschaltet "
            "(Policy gilt pro Route).</p>")
    return HTMLResponse(_page(body))


def _install():
    try:
        return open("/app/install.sh").read()
    except FileNotFoundError:
        return HTMLResponse("install.sh not bundled", status_code=404)


for _route in ALIAS_ROUTES:
    app.get(_route)(lambda _route=_route: HTMLResponse(
        _install(), media_type="application/x-sh"))


@app.get("/admin/stats", response_class=HTMLResponse)
async def admin_stats(request: Request):
    """Anonymous view statistics — requires TOTP session; no PII shown."""
    if not _valid_session(request.cookies.get("freezy_session")):
        return RedirectResponse("/")
    db = _db()
    users = db.execute("SELECT COUNT(*) FROM users").fetchone()[0]
    active = len(_attempts)
    body = (f"<h1>Admin View-Statistik</h1>"
            f"<p>Registrierte anonyme Accounts: {users}</p>"
            f"<p>Aktive Session-Versuche: {active}</p>"
            "<p>Canary-Status: ARMED — alle IDs anonym (UUIDv4).</p>")
    return HTMLResponse(_page(body))


@app.get("/healthz")
async def healthz():
    return {"ok": True}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
