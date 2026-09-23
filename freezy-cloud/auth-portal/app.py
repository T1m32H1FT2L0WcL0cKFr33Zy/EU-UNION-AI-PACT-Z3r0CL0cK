#!/usr/bin/env python3
"""FreeZy Connect Portal — TOTP first-handshake for the close layer.

Connect lifecycle: Connect -> Authenticate -> Authorize -> Route ->
Observe -> Validate -> Close -> Reconcile.

This portal is the single entry Dock: it issues a TOTP secret on first
call (persisted to /data, not re-generated), renders the QR code for an
authenticator app, and on successful verification sets a signed session
cookie that Traefik's forwardAuth (or any gatekeeper) can check.

Security notes (best-practice adaptation of the concept draft):
- TOTP secret lives in the PORTAL_DATA volume, never in the repo.
- Session cookie is HMAC-signed (SESSION_SECRET from env, required).
- nip.io-style names are a naming convenience only — real isolation is
  firewall + internal network + this auth gate.
"""

import base64
import io
import json
import os
import secrets
import time
import hmac
import hashlib

import pyotp
import qrcode
from fastapi import FastAPI, Form, Request
from fastapi.responses import HTMLResponse, RedirectResponse

app = FastAPI(title="FreeZy Connect Portal")

DATA_DIR = os.getenv("PORTAL_DATA", "/data")
SECRET_PATH = os.path.join(DATA_DIR, "totp_secret.json")
SESSION_SECRET = os.getenv("SESSION_SECRET")
if not SESSION_SECRET:
    raise SystemExit("SESSION_SECRET env var required")
SESSION_MAX_AGE = 8 * 3600  # 8h


def _load_secret() -> str:
    os.makedirs(DATA_DIR, exist_ok=True)
    if os.path.exists(SECRET_PATH):
        return json.load(open(SECRET_PATH))["totp_secret"]
    secret = pyotp.random_base32()
    with open(SECRET_PATH, "w") as f:
        json.dump({"totp_secret": secret}, f)
    os.chmod(SECRET_PATH, 0o600)
    return secret


def _sign(value: str) -> str:
    return hmac.new(SESSION_SECRET.encode(), value.encode(),
                    hashlib.sha256).hexdigest()


def _make_session_cookie() -> str:
    ts = str(int(time.time()))
    return f"{ts}.{_sign(ts)}"


def _valid_session(cookie: str | None) -> bool:
    if not cookie or "." not in cookie:
        return False
    ts, sig = cookie.rsplit(".", 1)
    if not hmac.compare_digest(sig, _sign(ts)):
        return False
    return time.time() - int(ts) < SESSION_MAX_AGE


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
background:#0d1117;color:#fff;text-align:center;font-size:18px;
letter-spacing:2px;margin-bottom:16px}
button{background:#238636;color:#fff;border:none;padding:10px 20px;
border-radius:5px;font-weight:700;cursor:pointer;width:85%;font-size:16px}
.err{color:#ff7b72}
</style></head><body><div class="c">{body}</div></body></html>"""


@app.get("/", response_class=HTMLResponse)
async def portal(request: Request):
    if _valid_session(request.cookies.get("freezy_session")):
        return RedirectResponse("/verified")
    secret = _load_secret()
    uri = pyotp.TOTP(secret).provisioning_uri(
        name="dev@freezy.internal", issuer_name="FreeZy-Connect")
    body = ("<h1>Portal Registrierung</h1><p>Scanne den QR-Code mit deiner "
            "Authenticator-App, um den ersten Connector zu verknüpfen.</p>"
            f"<img src=\"{_qr_b64(uri)}\" alt=\"TOTP QR\">"
            "<form action=\"/verify\" method=\"post\">"
            "<input name=\"auth_code\" placeholder=\"000000\" maxlength=\"6\" "
            "autocomplete=\"off\" required><br>"
            "<button type=\"submit\">Freischalten</button></form>")
    return HTMLResponse(_PAGE.replace("{body}", body))


@app.post("/verify", response_class=HTMLResponse)
async def verify(auth_code: str = Form(...)):
    totp = pyotp.TOTP(_load_secret())
    if not totp.verify(auth_code):
        body = ("<h1 class=\"err\">Ungültiger Code</h1>"
                "<p>Authentifizierung fehlgeschlagen.</p>"
                "<a href=\"/\" style=\"color:#58a6ff\">Zurück</a>")
        return HTMLResponse(_PAGE.replace("{body}", body), status_code=401)
    resp = RedirectResponse("/verified", status_code=303)
    resp.set_cookie("freezy_session", _make_session_cookie(),
                    max_age=SESSION_MAX_AGE, httponly=True, secure=True,
                    samesite="lax")
    return resp


@app.get("/verified", response_class=HTMLResponse)
async def verified(request: Request):
    if not _valid_session(request.cookies.get("freezy_session")):
        return RedirectResponse("/")
    body = ("<h1 style=\"color:#3fb950\">Authentifiziert</h1>"
            "<p>Erster Connector validiert — die interne Funktionsebene ist "
            "für diese Session freigeschaltet (Policy gilt pro Route).</p>")
    return HTMLResponse(_PAGE.replace("{body}", body))


@app.get("/Woodstock")
@app.get("/WooMz")
@app.get("/Knows")
@app.get("/FireballingWalls")
@app.get("/AtomicTurtle")
@app.get("/Bart_EatMyShorts")
@app.get("/Bart_Shorts")
@app.get("/install.sh")
async def install_script():
    """Serve the one-command installer: curl -fsSL <host>/install.sh | bash"""
    path = "/app/install.sh"
    try:
        body = open(path).read()
    except FileNotFoundError:
        return HTMLResponse("install.sh not bundled", status_code=404)
    return HTMLResponse(body, media_type="application/x-sh")


@app.get("/healthz")
async def healthz():
    return {"ok": True}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
