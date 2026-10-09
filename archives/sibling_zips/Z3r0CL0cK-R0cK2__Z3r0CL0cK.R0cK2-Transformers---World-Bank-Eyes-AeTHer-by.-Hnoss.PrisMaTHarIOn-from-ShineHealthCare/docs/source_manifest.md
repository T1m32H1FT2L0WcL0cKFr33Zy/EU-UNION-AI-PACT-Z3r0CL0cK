# Source Manifest

Generated at 2026-07-31T11:57:00.925040+00:00.

## Included Sources

- AI Fraternity Network whitepaper (domain model in
  `src/finance/ai_fraternity_network.py`)
- Existing Finance Systems Compliance modules referenced by
  `src/finance/complete_universe.py`
- Premium Glob visual identity (`src/finance/premium_glob.py`)
- EU Trading Dashboard (`src/finance/eu_dashboard.py`)
- MA-TIS / Nautilus FIX / MiroFish Swarm AI (`src/finance/ma_tis.py`)
- Zeptar semantic AST scanner (`src/finance/zeptar_semantic_scanner.py`)
- API credential loader (`src/finance/api_credentials.py`)
- Finance API gateway (`src/finance/api_gateway.py`)
- Deutsche Börse connector (`src/finance/connectors/deutsche_boerse.py`)
- Webhook registry (`src/finance/webhooks.py`)
- Nextcloud WebDAV index (`src/finance/nextcloud_index.py`)

## Module Mapping

| Source | Module | Description |
|--------|--------|-------------|
| AI Fraternity Network whitepaper | `src/finance/ai_fraternity_network.py` | Typed dataclasses covering vision, architecture, principles, economic model, technical building blocks, security and long-term vision |
| Premium Glob concept | `src/finance/premium_glob.py` | Metallic EU colour palette and 3D mascot dataclasses |
| EU Trading Dashboard | `src/finance/eu_dashboard.py` | Dashboard screen, ticker, portfolio and prediction market dataclasses |
| MA-TIS | `src/finance/ma_tis.py` | FIX execution, risk management and swarm AI dataclasses |
| Zeptar scanner | `src/finance/zeptar_semantic_scanner.py` | Semantic AST scanner for financial/security/market categories |
| API credentials | `src/finance/api_credentials.py` | Loads secrets from env/.env and decodes API_FINANCE_OMWAY bundle |
| API gateway | `src/finance/api_gateway.py` | Finance API endpoint configuration summary |
| Deutsche Börse | `src/finance/connectors/deutsche_boerse.py` | T2S/T7/D7 settlement and trading connector |
| Webhooks | `src/finance/webhooks.py` | Webhook endpoint registry |
| Nextcloud | `src/finance/nextcloud_index.py` | WebDAV sync index and local mirror |

## Notes

- No proprietary or classified material is embedded.
- Secret values are never serialised; only configured flags and file names are stored.
- All content is modelled as typed, serialisable dataclasses.
