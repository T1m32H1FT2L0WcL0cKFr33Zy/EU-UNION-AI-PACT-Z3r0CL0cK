# FreeZy Cloud — One-Pager

**Was:** Universelle Artifact-Registry + Netzwerk-Recovery + Meta-Graph.
„Ventoy für Repos" — Git, OCI, APT, RPM, Helm, HF-Modelle, ISOs unter
einem Provenance-Dach.

**Warum:** Im Fehlerfall zählt nicht nur, *wo* eine Ressource liegt,
sondern *womit und in welcher Reihenfolge* ein System wiederhergestellt
wird (Fallback-Stufen L0–L6).

**Kern-Kette:** `UEFI → IPv6 → DHCPv6 → HTTP(S) Boot → iPXE →
Recovery Registry → Manifest → Recovery`

**Kanonischer Kern:** Identity · Resource · Capability · Interface ·
Assembly · Function · Path · Dock · Loop.

**Leitsatz:** Jede Verbindung ist validier- und variierbar — ohne die
Funktion darunter zu klonen.

**Heute lauffähig:**
```bash
cd freezy-cloud && cp .env.example .env   # Passwörter setzen
docker compose up -d                      # Registry-Stack
PYTHONPATH=src python3 -m freezy_cloud registry seed   # Meta-Graph
PYTHONPATH=src python3 -m freezy_cloud planner manifest.json  # Build-Plan
```

**Stack:** Artifact Keeper (Registry+Scan) · Forgejo (Git) · PostgreSQL ·
Caddy/iPXE (Netboot) · Kea DHCPv6 · EndeavourOS (Bare-Metal-Basis) ·
LiteLLM & MCP (Connect-Ebene) · Prometheus/OTel (Loop).

**Docs:** `docs/` — Concept Paper · Tools Integration · Installation ·
Whitepaper · Links (mit Zeitstempeln) · Index Proof of Concept ·
Bare-Metal-Umgebung · Research & Datensätze · Best-Practice-Review.
