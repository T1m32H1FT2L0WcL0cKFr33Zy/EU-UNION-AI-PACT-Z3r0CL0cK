# HNOSS / MOSTVALUE — Concept-Stage Portfolio Website

A self-contained, neon-cyber styled portfolio website for the **Hnoss / MOSTVALUE**
ecosystem (led by Daniel Pohl). The site presents the concept-stage portfolio —
structured project documentation, not deployed commercial products.

## Files

| File | Description |
|------|-------------|
| `index.html` | English version (default) |
| `index_de.html` | German version |
| `js/site.js` | Site script: core UI + analytics + debug panel |
| `daniel_pohl.jpg` | Portrait photo (identity + team sections) |
| `eslint.config.js` | ESLint flat config (browser, ES2022) |
| `package.json` | Lint tooling (ESLint 9, dev-only) |

Both versions include a language switcher in the navigation bar.

## Sections

1. **Identity** — Hnoss / MOSTVALUE ecosystem, Daniel Pohl
2. **Projects** — 12 concept project cards
3. **Domains** — 4 core domains
4. **Architecture** — 6 technology cards
5. **Research** — 3 research notes
6. **Cycle** — timeline
7. **Team & Delivery** — delivery model
8. **Contact** — contact channels
9. **Source Documents** — 20-document index
10. **Deep Dives** — expanded content from the richest source documents

## Analytics (local-only, privacy-friendly)

The site ships a lightweight, **local-only** analytics module — no network
calls, no cookies, no third-party trackers:

- Page views, per-section engagement (first-view offset in ms), language,
  session duration and error counts
- Stored in `localStorage` under `hnoss_analytics_v1` (max 50 sessions)
- Read from the browser console: `HnossAnalytics.data()`
- Current session: `HnossAnalytics.session`

## Debug panel

Enable the floating debug panel with any of:

- URL query: `index.html?debug=1`
- URL hash: `index.html#debug`
- Pinned: `localStorage.setItem('hnoss_debug', '1')` (or the **pin** button)

The panel captures:

- Console output (`log` / `info` / `warn` / `error`)
- Runtime errors (`window.onerror`, unhandled promise rejections)
- Live analytics summary (page, language, views, errors)

Buttons: **clear** (log buffer), **copy** (logs + analytics as JSON),
**pin** (persist debug mode), **close**.

## Linting (ESLint)

The JavaScript is linted with ESLint 9 (flat config, browser globals,
`eslint:recommended` + strictness rules). Zero errors is the quality bar.

```bash
pnpm install   # or: npm install
pnpm lint      # eslint js/
pnpm lint:fix  # eslint js/ --fix
```

## Usage

Open `index.html` (EN) or `index_de.html` (DE) directly in a browser. No build
step required — the site is fully static.

> **Note:** All content is framed as a concept-stage portfolio. The projects are
> structured documentation and concept papers, not deployed commercial products.
