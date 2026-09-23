# FreeZy Cloud — Top Research-Installskripte & Datensätze

Stand 2026-09-23. Quellen: GitHub, Docker (Hub/GHCR), Hugging Face.

## 1. Installskripte / Repos (Kuratiert, pinned empfohlen)

| Zweck | Quelle | Installweg |
|---|---|---|
| Artifact Keeper | github.com/artifact-keeper/artifact-keeper | `docker compose` (offiziell), Images `ghcr.io/artifact-keeper/*` |
| iPXE | github.com/ipxe/ipxe | `make bin-x86_64-efi/ipxe.efi EMBED=freezy.ipxe` |
| netboot.xyz | github.com/netbootxyz/netboot.xyz | Docker-Image `ghcr.io/netbootxyz/netbootxyz` |
| Tinkerbell | github.com/tinkerbell/tink | Helm-Chart |
| Kea DHCPv6 | github.com/isc-projects/kea | Paketmanager / Source |
| LiteLLM | github.com/BerriAI/litellm | `docker run litellm/litellm` |
| Ollama | github.com/ollama/ollama | `docker run ollama/ollama` |
| Open WebUI | github.com/open-webui/open-webui | `docker run ghcr.io/open-webui/open-webui` |
| Icinga | icinga.com | Pakete/Container |
| Prometheus/Grafana | github.com/prometheus / grafana | compose/helm |

## 2. Datensätze (für Topologie-/Research-Pfade)

| Datensatz | Quelle | Nutzung |
|---|---|---|
| PeeringDB | peeringdb.com/apidocs | Facility/IX-/Network-Graph |
| CAIDA Internet Topology | caida.org/catalog/datasets/internet-topology-data- | AS-/Topologie-Ground-Truth |
| CAIDA IXPs | caida.org/catalog/datasets/ixps/ | IXP-Validierung |
| IX-F / IXPDB | ix-f.org/ixp-database/ | IXP-Datenmodell |
| RIPE Atlas | atlas.ripe.net/docs/apis | Messdaten (Loop-Evidenz) |
| Hugging Face Datasets | huggingface.co/datasets | Modelle/Datensätze; Artifact Keeper hat natives HF-Format-Repo |

## 3. Schadsoftware-/Integritäts-Check (durchgeführter Stand)

- **Befund (E2E-Test 2026-09-23):** `ghcr.io/artifact-keeper/*:v1.2.5`
  und `artifactkeeper/*` auf Docker Hub liefern `manifest unknown` —
  Images sind aktuell nicht öffentlich pullbar. Compose legt den Dienst
  deshalb hinter Profil `registry`; bis Upstream veröffentlicht, Zot
  oder Harbor als Registry-Alternative nutzen.
- **Direkte Prüfung in dieser Session:** Shell/Docker-Exec war
  eingeschränkt; Images wurden deshalb **auf Release-Tags gepinnt**
  statt `latest` (sha256-Pinning als nächster Schritt empfohlen).
- **Eingebauter Schutz:** Artifact Keeper scannt jedes hochgeladene
  Artefakt automatisch mit Trivy + Grype, Score A–F, Policy-Quarantäne —
  „schädliche Beigaben" werden beim Upload gefangen.
- **ISO:** EndeavourOS-ISO nur mit SHA-512-Summe + GPG-Signatur vom
  offiziellen Release verifizieren.
- **Empfehlung:** `docker compose pull` → `docker scout` / `trivy image`
  pro Image; Ergebnis als Loop-Event in die Registry schreiben.
