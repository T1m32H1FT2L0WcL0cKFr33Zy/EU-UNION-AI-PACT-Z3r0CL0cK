# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
""":mod:`datacenter.pipelines` — Mapping-Pipelines für die Infrastruktur-Wahrheit.

Die sechs im Konzept-Paper empfohlenen, schnell startbaren Pipelines, die
offene Quellen zu GeoJSON/CSV-Layern verdichten:

1. PeeringDB API + IXPDB API + CAIDA IXPs → Facility/IXP-GeoJSON
2. ATLAS/Ringmast4r CSV/GeoJSON + Epoch AI + FracTracker → Hyperscale/AI-Layer
3. OpenCellID + OSM Telecom-Tags → Mast-/Tower-Overlay
4. RIPE Atlas Anchors + Root-RTT → Connectivity/Telemetry-Layer
5. hexydec/ip-ranges + ASN-Listen → IP-to-DC-Mapping
6. TOP500 + Epoch GPU-Clusters → HPC-Overlay
"""

from __future__ import annotations

from dataclasses import dataclass, field
from enum import Enum
from typing import Any


class OutputFormat(str, Enum):
    """Ausgabeformate der Pipelines."""

    GEOJSON = "geojson"
    CSV = "csv"
    JSON = "json"
    KML = "kml"


@dataclass(frozen=True)
class PipelineSource:
    """Eine Eingangsquelle einer Pipeline."""

    name: str
    url: str
    kind: str  # "api" | "open_data" | "download"
    license: str = "CC-BY / ODbL / Public Domain / community"


@dataclass
class Pipeline:
    """Eine Mapping-Pipeline: Quellen → Transformation → Ausgabe-Layer."""

    pipeline_id: str
    name: str
    description: str
    sources: list[PipelineSource] = field(default_factory=list)
    output_format: OutputFormat = OutputFormat.GEOJSON
    output_layer: str = ""  # z. B. "facility-ixp", "hyperscale-ai"
    steps: list[str] = field(default_factory=list)

    def to_dict(self) -> dict[str, Any]:
        """Serialisierung der Pipeline-Definition."""
        return {
            "pipeline_id": self.pipeline_id,
            "name": self.name,
            "description": self.description,
            "sources": [
                {"name": s.name, "url": s.url, "kind": s.kind, "license": s.license}
                for s in self.sources
            ],
            "output_format": self.output_format.value,
            "output_layer": self.output_layer,
            "steps": self.steps,
        }


# Die sechs empfohlenen Pipelines (Konzept-Paper, September 2026).
PIPELINES: tuple[Pipeline, ...] = (
    Pipeline(
        pipeline_id="p1-facility-ixp",
        name="Facility/IXP-GeoJSON",
        description="PeeringDB + IXPDB + CAIDA → GeoJSON aller Facilities und IXPs.",
        sources=[
            PipelineSource("PeeringDB API", "https://api.peeringdb.com/", "api"),
            PipelineSource("IXPDB (Euro-IX)", "https://ixpdb.euro-ix.net", "api"),
            PipelineSource(
                "CAIDA IXP-Dataset", "https://publicdata.caida.org/datasets/ixps/", "open_data"
            ),
        ],
        output_format=OutputFormat.GEOJSON,
        output_layer="facility-ixp",
        steps=[
            "PeeringDB: facilities + ixps + networks abfragen",
            "IXPDB: Member-Counts und Traffic-Flags ergänzen",
            "CAIDA: PeeringDB + HE + PCH kombinieren",
            "Deduplizierung + GeoJSON-Export",
        ],
    ),
    Pipeline(
        pipeline_id="p2-hyperscale-ai",
        name="Hyperscale/AI-Layer",
        description="ATLAS + Epoch AI + FracTracker → AI/Hyperscale-Data-Center-Layer.",
        sources=[
            PipelineSource(
                "ATLAS (Ringmast4r)",
                "https://github.com/ringmast4r/Global-Data-Center-Map",
                "download",
            ),
            PipelineSource(
                "Epoch AI Data Centers", "https://epoch.ai/data/data-centers", "open_data"
            ),
            PipelineSource("FracTracker Alliance", "https://fractracker.org", "open_data"),
        ],
        output_format=OutputFormat.GEOJSON,
        output_layer="hyperscale-ai",
        steps=[
            "ATLAS CSV/GeoJSON laden (~18k DCs, 116 Länder)",
            "Epoch AI Frontier-DCs + GPU-Cluster mergen",
            "FracTracker US-Siting-Daten ergänzen",
            "AI/Hyperscale-Flag setzen, GeoJSON-Export",
        ],
    ),
    Pipeline(
        pipeline_id="p3-tower-overlay",
        name="Mast-/Tower-Overlay",
        description="OpenCellID + OSM Telecom-Tags → Cell-Tower-Overlay.",
        sources=[
            PipelineSource("OpenCellID", "https://opencellid.org", "download"),
            PipelineSource(
                "OSM Telecoms-Tagging", "https://wiki.openstreetmap.org/wiki/Telecoms", "open_data"
            ),
        ],
        output_format=OutputFormat.GEOJSON,
        output_layer="cell-towers",
        steps=[
            "OpenCellID Downloads (55M+ Cells) regional filtern",
            "OSM Overpass: tower/antenna-Features extrahieren",
            "Merge + Backhaul-Heuristik, GeoJSON-Export",
        ],
    ),
    Pipeline(
        pipeline_id="p4-connectivity",
        name="Connectivity/Telemetry-Layer",
        description="RIPE Atlas Anchors + Root-RTT → Telemetrie-Layer.",
        sources=[
            PipelineSource("RIPE Atlas Anchors", "https://atlas.ripe.net/anchors", "api"),
            PipelineSource("RIPE Atlas API", "https://atlas.ripe.net/api/v2/", "api"),
        ],
        output_format=OutputFormat.JSON,
        output_layer="connectivity-telemetry",
        steps=[
            "Anchors (viele in DCs) + Probes laden",
            "Root-RTT- und DNS-Messungen abrufen",
            "Zeitreihen verdichten, JSON-Export",
        ],
    ),
    Pipeline(
        pipeline_id="p5-ip-to-dc",
        name="IP-to-DC-Mapping",
        description="hexydec/ip-ranges + ASN-Listen → IP-zu-Data-Center-Mapping.",
        sources=[
            PipelineSource("hexydec/ip-ranges", "https://github.com/hexydec/ip-ranges", "download"),
            PipelineSource(
                "O-X-L risk-db-lists", "https://github.com/O-X-L/risk-db-lists", "download"
            ),
            PipelineSource("bgp.he.net", "https://bgp.he.net", "api"),
        ],
        output_format=OutputFormat.CSV,
        output_layer="ip-to-dc",
        steps=[
            "Datacenter-IP-Ranges (AWS/GCP/Azure/...) laden",
            "ASN-Klassifikationen (Hosting/Cloud) ergänzen",
            "IP-Präfix → DC/Operator-Mapping, CSV-Export",
        ],
    ),
    Pipeline(
        pipeline_id="p6-hpc-overlay",
        name="HPC-Overlay",
        description="TOP500 + Epoch GPU-Clusters → HPC-Overlay.",
        sources=[
            PipelineSource("TOP500", "https://www.top500.org", "open_data"),
            PipelineSource(
                "top500-data (Klockwood)",
                "https://github.com/glennklockwood/top500-data",
                "download",
            ),
            PipelineSource(
                "Epoch AI GPU-Clusters", "https://epoch.ai/data/gpu-clusters", "open_data"
            ),
        ],
        output_format=OutputFormat.GEOJSON,
        output_layer="hpc",
        steps=[
            "TOP500-Liste + historische XLS-Downloads laden",
            "Epoch GPU-Cluster-Daten mergen",
            "Standort + FLOPs-Attribut, GeoJSON-Export",
        ],
    ),
)


def get(pipeline_id: str) -> Pipeline:
    """Pipeline nach ID abrufen."""
    for p in PIPELINES:
        if p.pipeline_id == pipeline_id:
            return p
    raise KeyError(f"Unbekannte Pipeline: {pipeline_id}")


def main() -> None:
    """CLI: Alle Pipelines als JSON ausgeben."""
    import json

    print(
        json.dumps(
            {"pipelines": [p.to_dict() for p in PIPELINES], "total": len(PIPELINES)},
            indent=2,
            ensure_ascii=False,
        )
    )


if __name__ == "__main__":
    main()
