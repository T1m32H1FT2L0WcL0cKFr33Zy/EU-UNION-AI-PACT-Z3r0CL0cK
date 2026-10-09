## LoginGate 1:1 + Handshake „Peace! For The World!"

Ich portiere die `LoginGate.tsx` aus dem sTarLighTsMoveMenTs-Repo 1:1 (identischer Text, Farben, Layout, Passwort `saintsheavenlysince!`, Checkbox-Rechtevorbehalt, Session-ID-Badge) in dieses Projekt und lege einen gemeinsamen Handshake-Kanal an, damit beide Portale sich gegenseitig als authentifiziert erkennen.

### Neue Dateien
- `src/components/login-gate.tsx` — 1:1-Portierung des Upload-Components (JSX, Tailwind-Klassen, deutsche Texte, `motion/react`-Animation, `#ORIGINAL-…` Badge). Einzige Anpassung: `logAccess`/`generateSessionId` wird lokal in einem schlanken `src/lib/access-logger.ts` bereitgestellt (identisches Interface, `crypto.randomUUID()`), da das Original-Modul nicht mitkopiert wird.
- `src/lib/access-logger.ts` — schreibt Sessions in `localStorage` (`triagon.access_log`).
- `src/lib/peace-handshake.ts` — der eigentliche Connector:
  - Konstante `PEACE_HANDSHAKE = "Peace! For The World!"`
  - Speicher-Key `triagon.peace_handshake`
  - Funktionen `setHandshake()`, `hasHandshake()`, `clearHandshake()`, `readHandshakeFromUrl()`, `appendHandshakeToUrl(url)`.
  - Beim Mount liest ein kleiner Hook `?handshake=Peace!%20For%20The%20World!` aus der URL und persistiert ihn (so kann das sTarLighTs-Portal per Redirect hierher verlinken und umgekehrt).

### Integration
- `src/routes/__root.tsx`: `LoginGate` umschließt den `<Outlet />` (ganze App gaten, gemäß Antwort). Nach erfolgreichem Login setzt der Gate `PEACE_HANDSHAKE` in `localStorage` **und** hängt ihn an den aktuellen `window.history` state (Query-Param `?handshake=Peace!%20For%20The%20World!`), damit externe Links auf das andere Projekt den Handshake mitnehmen.
- `src/components/site-nav.tsx`: neuer dezenter Link „Zurück zum sTarLighTs Portal" wird via `appendHandshakeToUrl()` gerendert — so wird der Handshake beim Verlassen weitergereicht. URL-Basis konfigurierbar via `VITE_STARLIGHTS_URL` in `.env` (Default: `https://starlightsmovements.org`, kann später korrigiert werden).
- Wenn bereits ein gültiger Handshake in `localStorage` oder Query steht, überspringt `LoginGate` das Passwort-Formular automatisch (nahtloser Übergang vom anderen Portal).

### Handshake-Ablauf
```text
sTarLighTs LoginGate  → Redirect  /?handshake=Peace!%20For%20The%20World!
Triagon Root Hook     → liest Query, schreibt localStorage, entfernt Param
Triagon LoginGate     → erkennt Handshake, rendert Kinder ohne Prompt
Zurück-Link           → hängt handshake wieder an sTarLighTs-URL
```

### Nicht enthalten
- Keine Datenbank-Migration (Handshake ist ein rein clientseitiger, symmetrischer Marker — kein Auth-Ersatz).
- Keine Änderung an `/auth`, Supabase, Admin-Gate oder bestehendem Design.
- Kein `npm add`: `motion/react` ist bereits Bestandteil der shadcn-Basis (wird sonst installiert).

Bereit zur Umsetzung.