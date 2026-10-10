# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
""":mod:`datacenter.data_sources` — Kuratierte Datenquellen-Katalog.

831 kuratierte offene Quellen, Repos und Pipelines für Data-Center-Mappings,
IBXs/Equinix, Internet Exchange Points (IXPs/IPXs), IP-Ranges/ASNs, HPC-Cluster,
Cell-Towers/Masten, Satelliten/Subsea-Verbindungen und Telemetrie.

Quelle: Konzept-Paper „Analytisches Bare-Metal Data Center mit Connector-Layer,
Evidence-basierten Daten-Lanes und Live-Synchronisation realer Internet-Infrastruktur“
(DataCenter-IBXs-Engiens-und-Daten-Mappings, September 2026).
Die meisten Quellen sind CC-BY, ODbL, Public Domain oder community-driven
mit Attribution-Pflicht.
"""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class DataSource:
    """Eine kuratierte Datenquelle mit Kategorie, URL und Kurzbeschreibung."""

    category: str
    url: str
    note: str = ""


# Kuratierte Katalogeinträge, gruppiert nach Kategorie (Reihenfolge wie im Konzept-Paper).
DATA_SOURCES: tuple[DataSource, ...] = (
    # Top Data-Center-Mappings & Facility-Registries (World Lists / Geo)
    DataSource(
        "Top Data-Center-Mappings & Facility-Registries (World Lists / Geo)",
        "https://github.com/ringmast4r/Global-Data-Center-Map",
        "ATLAS – ~18k DCs, 116 Länder, CSV/GeoJSON/KML/JSON, einer der größten offenen Datensätze)",
    ),
    DataSource(
        "Top Data-Center-Mappings & Facility-Registries (World Lists / Geo)",
        "https://data-center-map.com",
        "Live-Map + Downloads zum ATLAS-Repo)",
    ),
    DataSource(
        "Top Data-Center-Mappings & Facility-Registries (World Lists / Geo)",
        "https://dcmap.jatevo.ai",
        "Open-Source Real-Time Map, PeeringDB + AI-Frontier-DCs, API)",
    ),
    DataSource(
        "Top Data-Center-Mappings & Facility-Registries (World Lists / Geo)",
        "https://www.datacenterslist.com",
        "Interactive Platform, Status + Capacity)",
    ),
    DataSource(
        "Top Data-Center-Mappings & Facility-Registries (World Lists / Geo)",
        "https://dcatlas.io",
        "Operator-fokussiert, z. B. Equinix IBX-Standorte)",
    ),
    DataSource(
        "Top Data-Center-Mappings & Facility-Registries (World Lists / Geo)",
        "https://www.compute-atlas.com",
        "US-fokussiert, source-cited, AI/Hyperscale)",
    ),
    DataSource(
        "Top Data-Center-Mappings & Facility-Registries (World Lists / Geo)",
        "https://usdatamap.com",
        "US Hyperscale Rankings + Projects)",
    ),
    DataSource(
        "Top Data-Center-Mappings & Facility-Registries (World Lists / Geo)",
        "https://github.com/stephenpadgett1/data-centers",
        "US DCs, OSM + curated AI-Megacampuses, daily Pipeline)",
    ),
    DataSource(
        "Top Data-Center-Mappings & Facility-Registries (World Lists / Geo)",
        "https://github.com/JesseCallahanBryant/infrapedia-data",
        "Infrapedia-Export: DCs, IXPs, Cable Landing Stations)",
    ),
    DataSource(
        "Top Data-Center-Mappings & Facility-Registries (World Lists / Geo)",
        "https://www.infrapedia.com",
        "Community Infrastructure Map: DCs, IXPs, Subsea/Terrestrial Fiber)",
    ),
    DataSource(
        "Top Data-Center-Mappings & Facility-Registries (World Lists / Geo)",
        "https://flopmap.com",
        "AI Compute Clusters / FLOPs, Epoch-basiert)",
    ),
    DataSource(
        "Top Data-Center-Mappings & Facility-Registries (World Lists / Geo)",
        "https://gridvara.com",
        "AI Infrastructure Globe, Epoch AI)",
    ),
    DataSource(
        "Top Data-Center-Mappings & Facility-Registries (World Lists / Geo)",
        "https://epoch.ai/data/data-centers",
        "Frontier AI DCs, CC BY)",
    ),
    DataSource(
        "Top Data-Center-Mappings & Facility-Registries (World Lists / Geo)",
        "https://epoch.ai/data/gpu-clusters",
        "GPU/HPC-Cluster-Daten, teilweise deprecated zugunsten Site-Level)",
    ),
    DataSource(
        "Top Data-Center-Mappings & Facility-Registries (World Lists / Geo)",
        "https://www.datacentr.net",
        "Source der angehängten Full-Dataset-Excel)",
    ),
    # IXPs / Internet Exchange Points / Interconnection Nodes (IBX-nahe, Peering)
    DataSource(
        "IXPs / Internet Exchange Points / Interconnection Nodes (IBX-nahe, Peering)",
        "https://www.peeringdb.com",
        "Gold-Standard: Networks, Facilities, IXPs, API, community-maintained)",
    ),
    DataSource(
        "IXPs / Internet Exchange Points / Interconnection Nodes (IBX-nahe, Peering)",
        "https://ixpdb.euro-ix.net",
        "Live IXP Database, API, Member-Counts, Traffic-Flags)",
    ),
    DataSource(
        "IXPs / Internet Exchange Points / Interconnection Nodes (IBX-nahe, Peering)",
        "https://publicdata.caida.org/datasets/ixps/",
        "CAIDA IXP-Dataset, kombiniert PeeringDB + HE + PCH)",
    ),
    DataSource(
        "IXPs / Internet Exchange Points / Interconnection Nodes (IBX-nahe, Peering)",
        "https://catalog.caida.org/dataset/ixps",
        "",
    ),
    DataSource(
        "IXPs / Internet Exchange Points / Interconnection Nodes (IBX-nahe, Peering)",
        "https://www.pch.net/ixp/dir",
        "Packet Clearing House IXP Directory)",
    ),
    DataSource(
        "IXPs / Internet Exchange Points / Interconnection Nodes (IBX-nahe, Peering)",
        "https://en.wikipedia.org/wiki/List_of_Internet_exchange_points_by_size",
        "",
    ),
    DataSource(
        "IXPs / Internet Exchange Points / Interconnection Nodes (IBX-nahe, Peering)",
        "https://github.com/tking/OneTeraBitClub",
        "1-Tbps+-IXPs mit Traffic-Links)",
    ),
    DataSource(
        "IXPs / Internet Exchange Points / Interconnection Nodes (IBX-nahe, Peering)",
        "https://data360.worldbank.org",
        "Connected Data Centers)",
    ),
    # IP-Ranges, ASN, Datacenter-IPs, Hosting-Listen
    DataSource(
        "IP-Ranges, ASN, Datacenter-IPs, Hosting-Listen",
        "https://github.com/hexydec/ip-ranges",
        "Auto-updating Datacenter + Country IP Ranges, AWS/GCP/Azure/etc.)",
    ),
    DataSource(
        "IP-Ranges, ASN, Datacenter-IPs, Hosting-Listen",
        "https://github.com/X4BNet/lists_vpn",
        "VPN + Datacenter IPs)",
    ),
    DataSource(
        "IP-Ranges, ASN, Datacenter-IPs, Hosting-Listen",
        "https://github.com/O-X-L/risk-db-lists",
        "ASN/Net/IP Risk-Listen: Hosting, VPN, ISP etc.)",
    ),
    DataSource(
        "IP-Ranges, ASN, Datacenter-IPs, Hosting-Listen",
        "https://bgp.he.net",
        "Hurricane Electric BGP Toolkit – ASNs, Peering, Prefixes)",
    ),
    DataSource("IP-Ranges, ASN, Datacenter-IPs, Hosting-Listen", "https://bgp.tools", ""),
    DataSource(
        "IP-Ranges, ASN, Datacenter-IPs, Hosting-Listen", "https://stat.ripe.net", "RIPEstat)"
    ),
    DataSource(
        "IP-Ranges, ASN, Datacenter-IPs, Hosting-Listen",
        "https://github.com/BrewedIntel/bgp-routing-resources",
        "Kuratierte BGP/ASN/OSINT-Tool-Liste)",
    ),
    DataSource(
        "IP-Ranges, ASN, Datacenter-IPs, Hosting-Listen",
        "https://github.com/InternetHealthReport/internet-yellow-pages",
        "Knowledge Graph für ASNs, IXPs, Prefixes)",
    ),
    # HPC / Supercomputer / GPU-Cluster
    DataSource(
        "HPC / Supercomputer / GPU-Cluster", "https://www.top500.org", "Offizielle TOP500-Listen)"
    ),
    DataSource(
        "HPC / Supercomputer / GPU-Cluster",
        "https://github.com/glennklockwood/top500-data",
        "Historische TOP500 XLS-Downloads + Notebooks)",
    ),
    DataSource(
        "HPC / Supercomputer / GPU-Cluster",
        "https://registry.opendata.aws/dcc",
        "MIT Supercloud Dataset – Logs, Utilization)",
    ),
    # Cell Towers / Mobile Masts / Digital Connectivity / Telemetry
    DataSource(
        "Cell Towers / Mobile Masts / Digital Connectivity / Telemetry",
        "https://opencellid.org",
        "Größte offene Cell-Tower-DB, 55M+ Cells, Downloads + API)",
    ),
    DataSource(
        "Cell Towers / Mobile Masts / Digital Connectivity / Telemetry",
        "https://www.opencellid.org/downloads.php",
        "",
    ),
    DataSource(
        "Cell Towers / Mobile Masts / Digital Connectivity / Telemetry",
        "https://cellmapper.net",
        "Crowdsourced Towers + Sectors)",
    ),
    DataSource(
        "Cell Towers / Mobile Masts / Digital Connectivity / Telemetry",
        "https://wiki.openstreetmap.org/wiki/Telecoms",
        "Masts, Towers, Antennas)",
    ),
    # Telemetrie, Probes, Connectivity-Messungen, Mapping-Pipelines
    DataSource(
        "Telemetrie, Probes, Connectivity-Messungen, Mapping-Pipelines",
        "https://atlas.ripe.net",
        "RIPE Atlas Probes + Anchors – tausende Messpunkte, viele in DCs; Root-RTT, DNS etc.)",
    ),
    DataSource(
        "Telemetrie, Probes, Connectivity-Messungen, Mapping-Pipelines",
        "https://atlas.ripe.net/anchors",
        "",
    ),
    DataSource(
        "Telemetrie, Probes, Connectivity-Messungen, Mapping-Pipelines",
        "https://atlas.ripe.net/probes",
        "",
    ),
    # Weitere hochwertige Kurations- & Pipeline-Quellen
    DataSource(
        "Weitere hochwertige Kurations- & Pipeline-Quellen",
        "https://github.com/euro-ix/json-schemas",
        "IX-F Member-List-Schema für IXP-Pipelines)",
    ),
    # Cell Towers / Mobile Masts / Geolocation (zusätzliche)
    DataSource(
        "Cell Towers / Mobile Masts / Geolocation (zusätzliche)",
        "https://www.cellmapper.net/map",
        "",
    ),
    DataSource(
        "Cell Towers / Mobile Masts / Geolocation (zusätzliche)",
        "https://f-droid.org/packages/info.zamojski.soft.towercollector/",
        "",
    ),
    DataSource(
        "Cell Towers / Mobile Masts / Geolocation (zusätzliche)",
        "https://github.com/tramseyer/cell-geolocation",
        "",
    ),
    DataSource(
        "Cell Towers / Mobile Masts / Geolocation (zusätzliche)",
        "https://docs.opencellid.org/docs/introduction",
        "",
    ),
    DataSource(
        "Cell Towers / Mobile Masts / Geolocation (zusätzliche)",
        "https://community.opencellid.org",
        "",
    ),
    DataSource(
        "Cell Towers / Mobile Masts / Geolocation (zusätzliche)",
        "https://osintradar.com/tools/opencellid",
        "",
    ),
    DataSource(
        "Cell Towers / Mobile Masts / Geolocation (zusätzliche)",
        "https://mozilla.github.io/ichnaea/",
        "Mozilla Location Service / MLS)",
    ),
    DataSource(
        "Cell Towers / Mobile Masts / Geolocation (zusätzliche)",
        "https://d2koia3g127518.cloudfront.net/export/",
        "MLS full-cell-export Downloads)",
    ),
    DataSource(
        "Cell Towers / Mobile Masts / Geolocation (zusätzliche)",
        "https://alternativeto.net/software/cellmapper/",
        "",
    ),
    DataSource(
        "Cell Towers / Mobile Masts / Geolocation (zusätzliche)",
        "https://sugggest.com/compare/cellmapper-vs-opencellid",
        "",
    ),
    DataSource(
        "Cell Towers / Mobile Masts / Geolocation (zusätzliche)",
        "https://openbmap.org",
        "historisch / verwandt)",
    ),
    DataSource(
        "Cell Towers / Mobile Masts / Geolocation (zusätzliche)", "https://www.opensignal.com", ""
    ),
    DataSource("Cell Towers / Mobile Masts / Geolocation (zusätzliche)", "https://wigle.net", ""),
    DataSource(
        "Cell Towers / Mobile Masts / Geolocation (zusätzliche)",
        "https://beacondb.net",
        "BeaconDB)",
    ),
    DataSource(
        "Cell Towers / Mobile Masts / Geolocation (zusätzliche)",
        "https://github.com/t0stbrot",
        "verwandte Cell-Daten)",
    ),
    # Submarine Cables / Landing Stations / Undersea Mapping
    DataSource(
        "Submarine Cables / Landing Stations / Undersea Mapping",
        "https://www.submarinecablemap.com",
        "",
    ),
    DataSource(
        "Submarine Cables / Landing Stations / Undersea Mapping",
        "https://resources.telegeography.com/2026-submarine-cable-map",
        "",
    ),
    DataSource(
        "Submarine Cables / Landing Stations / Undersea Mapping",
        "https://github.com/gabe565/subcablemap-dl",
        "",
    ),
    DataSource(
        "Submarine Cables / Landing Stations / Undersea Mapping",
        "https://github.com/delusan/www.submarinecablemap.com",
        "",
    ),
    DataSource(
        "Submarine Cables / Landing Stations / Undersea Mapping",
        "https://github.com/hadistlm/submarine-cable-map",
        "",
    ),
    DataSource(
        "Submarine Cables / Landing Stations / Undersea Mapping",
        "https://github.com/lifewinning/submarine-cable-taps",
        "",
    ),
    DataSource(
        "Submarine Cables / Landing Stations / Undersea Mapping",
        "https://github.com/lifewinning/submarine-cable-taps/blob/master/data/submarine_cables.geojson",
        "",
    ),
    DataSource(
        "Submarine Cables / Landing Stations / Undersea Mapping",
        "https://www2.telegeography.com/license-geocoded-map-data",
        "",
    ),
    DataSource(
        "Submarine Cables / Landing Stations / Undersea Mapping",
        "https://github.com/infrapedia/infrapedia.com",
        "",
    ),
    DataSource(
        "Submarine Cables / Landing Stations / Undersea Mapping",
        "https://www.google.com/fusiontables",
        "ältere TeleGeography Fusion Tables Exports – Cables & Landing Points)",
    ),
    # Satellite / Ground Stations / LEO Connectivity
    DataSource(
        "Satellite / Ground Stations / LEO Connectivity",
        "https://huggingface.co/datasets/juliensimon/starlink-ground-stations",
        "",
    ),
    DataSource(
        "Satellite / Ground Stations / LEO Connectivity",
        "https://github.com/clarkzjw/starlink-geoip-data",
        "",
    ),
    DataSource(
        "Satellite / Ground Stations / LEO Connectivity",
        "https://geoip.starlinkisp.net/feed.csv",
        "",
    ),
    DataSource(
        "Satellite / Ground Stations / LEO Connectivity",
        "https://geoip.starlinkisp.net/pops.csv",
        "",
    ),
    DataSource(
        "Satellite / Ground Stations / LEO Connectivity",
        "https://api.starlink.com/public-files/metrics_residential.json",
        "",
    ),
    DataSource(
        "Satellite / Ground Stations / LEO Connectivity",
        "https://api.starlink.com/public-files/metrics_maritime.json",
        "",
    ),
    DataSource(
        "Satellite / Ground Stations / LEO Connectivity",
        "https://claseconnected.com/starlink-map/",
        "",
    ),
    DataSource(
        "Satellite / Ground Stations / LEO Connectivity", "https://issinfo.net/starlink", ""
    ),
    DataSource(
        "Satellite / Ground Stations / LEO Connectivity",
        "https://orbitalradar.com/starlink-vs-oneweb",
        "",
    ),
    DataSource(
        "Satellite / Ground Stations / LEO Connectivity", "https://www.starlink.com/map", ""
    ),
    DataSource(
        "Satellite / Ground Stations / LEO Connectivity",
        "https://space-track.org",
        "TLE-Daten für Starlink etc.)",
    ),
    # Equinix IBX / Colocation / Facility-Details (zusätzliche)
    DataSource(
        "Equinix IBX / Colocation / Facility-Details (zusätzliche)",
        "https://docs.equinix.com/internet-exchange/ix-availability",
        "",
    ),
    DataSource(
        "Equinix IBX / Colocation / Facility-Details (zusätzliche)",
        "https://docs.equinix.com/customer-portal/ecp-ibx-tech-details",
        "",
    ),
    DataSource(
        "Equinix IBX / Colocation / Facility-Details (zusätzliche)",
        "https://docs.equinix.com/colocation/availability/",
        "",
    ),
    DataSource(
        "Equinix IBX / Colocation / Facility-Details (zusätzliche)",
        "https://docs.equinix.com/api-catalog/lookupv2/",
        "",
    ),
    DataSource(
        "Equinix IBX / Colocation / Facility-Details (zusätzliche)",
        "https://www.equinix.com/data-centers",
        "",
    ),
    DataSource(
        "Equinix IBX / Colocation / Facility-Details (zusätzliche)",
        "https://www.equinix.com/products/data-center-services/equinix-smart-view",
        "",
    ),
    DataSource(
        "Equinix IBX / Colocation / Facility-Details (zusätzliche)",
        "https://github.com/orgs/equinix/repositories",
        "",
    ),
    DataSource(
        "Equinix IBX / Colocation / Facility-Details (zusätzliche)",
        "https://github.com/equinix/terraform-provider-equinix",
        "",
    ),
    DataSource(
        "Equinix IBX / Colocation / Facility-Details (zusätzliche)",
        "https://github.com/equinix/cli",
        "",
    ),
    DataSource(
        "Equinix IBX / Colocation / Facility-Details (zusätzliche)",
        "https://github.com/equinix/equinix-sdk-go",
        "",
    ),
    DataSource(
        "Equinix IBX / Colocation / Facility-Details (zusätzliche)",
        "https://github.com/equinix/equinix-sdk-python",
        "",
    ),
    DataSource(
        "Equinix IBX / Colocation / Facility-Details (zusätzliche)",
        "https://aidatacenterindex.com/operators/equinix/",
        "",
    ),
    DataSource(
        "Equinix IBX / Colocation / Facility-Details (zusätzliche)",
        "https://www.peeringdb.com/fac/4",
        "Beispiel Equinix DA1)",
    ),
    DataSource(
        "Equinix IBX / Colocation / Facility-Details (zusätzliche)",
        "https://www.peeringdb.com/ix/2627",
        "Beispiel Equinix Perth)",
    ),
    # HPC / Supercomputer / Benchmarks (zusätzliche)
    DataSource(
        "HPC / Supercomputer / Benchmarks (zusätzliche)",
        "https://www.top500.org/lists/green500/",
        "",
    ),
    DataSource(
        "HPC / Supercomputer / Benchmarks (zusätzliche)", "https://www.top500.org/lists/hpcg/", ""
    ),
    DataSource("HPC / Supercomputer / Benchmarks (zusätzliche)", "https://www.graph500.org", ""),
    DataSource("HPC / Supercomputer / Benchmarks (zusätzliche)", "https://www.io500.org", ""),
    DataSource(
        "HPC / Supercomputer / Benchmarks (zusätzliche)",
        "https://fzj-jsc.github.io/benchmark-survey/",
        "",
    ),
    DataSource(
        "HPC / Supercomputer / Benchmarks (zusätzliche)",
        "https://github.com/FZJ-JSC/benchmark-survey",
        "",
    ),
    DataSource(
        "HPC / Supercomputer / Benchmarks (zusätzliche)", "https://github.com/LLNL/benchpark", ""
    ),
    DataSource(
        "HPC / Supercomputer / Benchmarks (zusätzliche)",
        "https://arxiv.org/html/2403.17466v1",
        "Green HPC Analyse)",
    ),
    DataSource(
        "HPC / Supercomputer / Benchmarks (zusätzliche)", "https://www.eurohpc-ju.europa.eu", ""
    ),
    DataSource(
        "HPC / Supercomputer / Benchmarks (zusätzliche)", "https://openbenchmarking.org", ""
    ),
    DataSource("HPC / Supercomputer / Benchmarks (zusätzliche)", "https://mlcommons.org", ""),
    # BGP / Routing / Topology / Telemetrie-Tools (zusätzliche)
    DataSource(
        "BGP / Routing / Topology / Telemetrie-Tools (zusätzliche)",
        "https://bgpstream.caida.org",
        "",
    ),
    DataSource(
        "BGP / Routing / Topology / Telemetrie-Tools (zusätzliche)",
        "https://github.com/sudorandom/bgp-stream",
        "",
    ),
    DataSource(
        "BGP / Routing / Topology / Telemetrie-Tools (zusätzliche)",
        "https://github.com/bgpdata/bgpdata",
        "",
    ),
    DataSource(
        "BGP / Routing / Topology / Telemetrie-Tools (zusätzliche)", "https://bgp-data.net", ""
    ),
    DataSource(
        "BGP / Routing / Topology / Telemetrie-Tools (zusätzliche)", "https://asrank.caida.org", ""
    ),
    DataSource(
        "BGP / Routing / Topology / Telemetrie-Tools (zusätzliche)",
        "https://www.routeviews.org",
        "",
    ),
    DataSource(
        "BGP / Routing / Topology / Telemetrie-Tools (zusätzliche)",
        "https://rootbeer.internet2.edu",
        "",
    ),
    DataSource(
        "BGP / Routing / Topology / Telemetrie-Tools (zusätzliche)",
        "https://github.com/nttgin/BGPalerter",
        "",
    ),
    DataSource(
        "BGP / Routing / Topology / Telemetrie-Tools (zusätzliche)",
        "https://github.com/shadow/atlas",
        "",
    ),
    DataSource(
        "BGP / Routing / Topology / Telemetrie-Tools (zusätzliche)", "https://cartography.dev", ""
    ),
    DataSource(
        "BGP / Routing / Topology / Telemetrie-Tools (zusätzliche)",
        "https://www.caida.org/tools/",
        "",
    ),
    DataSource(
        "BGP / Routing / Topology / Telemetrie-Tools (zusätzliche)",
        "https://www-old.caida.org/tools/",
        "",
    ),
    DataSource(
        "BGP / Routing / Topology / Telemetrie-Tools (zusätzliche)",
        "https://www.caida.org/catalog/papers/2001_caida/caida/",
        "",
    ),
    DataSource(
        "BGP / Routing / Topology / Telemetrie-Tools (zusätzliche)",
        "https://www.caida.org/projects/internetatlas/",
        "",
    ),
    # Weitere Mapping- & Infrastruktur-Repos / Pipelines
    DataSource(
        "Weitere Mapping- & Infrastruktur-Repos / Pipelines",
        "https://www.caida.org/catalog/datasets/ixps",
        "",
    ),
    DataSource(
        "Weitere Mapping- & Infrastruktur-Repos / Pipelines",
        "https://ix-f.net",
        "IX-F Member Export)",
    ),
    DataSource(
        "Weitere Mapping- & Infrastruktur-Repos / Pipelines",
        "https://www.pch.net/ls",
        "Looking-Glass Directory)",
    ),
    DataSource(
        "Weitere Mapping- & Infrastruktur-Repos / Pipelines",
        "https://atlas.ripe.net/measurements/",
        "",
    ),
    DataSource(
        "Weitere Mapping- & Infrastruktur-Repos / Pipelines",
        "https://registry.opendata.aws",
        "Cloud/HPC-Traces, z. B. Google Power Data, Helios, Marconi100)",
    ),
    # Diverse Open-Data & Community-Quellen
    DataSource(
        "Diverse Open-Data & Community-Quellen",
        "https://wiki.opentelecomdata.org/good-practice/towers",
        "",
    ),
    DataSource(
        "Diverse Open-Data & Community-Quellen",
        "https://www.collinsbartholomew.com/mobile-network-coverage-map-data-technical-detail/",
        "",
    ),
    DataSource("Diverse Open-Data & Community-Quellen", "https://maxintel.org/wireless.html", ""),
    DataSource(
        "Diverse Open-Data & Community-Quellen",
        "https://gisgeek.app",
        "NZ/AU Cell-Tower & PTP-Maps)",
    ),
    DataSource("Diverse Open-Data & Community-Quellen", "https://www.opentelecomdata.org", ""),
    DataSource(
        "Diverse Open-Data & Community-Quellen",
        "https://www.eia.gov/opendata/",
        "Grid/Power – ergänzend zu ERCOT)",
    ),
    # PeeringDB / IXP / Facility API & Docs (neu)
    DataSource(
        "PeeringDB / IXP / Facility API & Docs (neu)", "https://docs.peeringdb.com/api_specs/", ""
    ),
    DataSource("PeeringDB / IXP / Facility API & Docs (neu)", "https://peeringdb.com/apidocs/", ""),
    DataSource(
        "PeeringDB / IXP / Facility API & Docs (neu)",
        "https://docs.peeringdb.com/howto/search/",
        "",
    ),
    DataSource(
        "PeeringDB / IXP / Facility API & Docs (neu)",
        "https://peeringdb.github.io/peeringdb-py/api/",
        "",
    ),
    DataSource(
        "PeeringDB / IXP / Facility API & Docs (neu)",
        "https://docs.ixpmanager.org/latest/features/peeringdb/",
        "",
    ),
    DataSource("PeeringDB / IXP / Facility API & Docs (neu)", "https://www.peeringdb.com/api/", ""),
    DataSource(
        "PeeringDB / IXP / Facility API & Docs (neu)", "https://www.peeringdb.com/api/fac", ""
    ),
    DataSource(
        "PeeringDB / IXP / Facility API & Docs (neu)", "https://www.peeringdb.com/api/ix", ""
    ),
    DataSource(
        "PeeringDB / IXP / Facility API & Docs (neu)", "https://www.peeringdb.com/api/net", ""
    ),
    DataSource(
        "PeeringDB / IXP / Facility API & Docs (neu)", "https://www.peeringdb.com/api/netfac", ""
    ),
    DataSource(
        "PeeringDB / IXP / Facility API & Docs (neu)", "https://www.peeringdb.com/api/netixlan", ""
    ),
    DataSource(
        "PeeringDB / IXP / Facility API & Docs (neu)", "https://www.peeringdb.com/api/ixlan", ""
    ),
    DataSource(
        "PeeringDB / IXP / Facility API & Docs (neu)", "https://www.peeringdb.com/api/org", ""
    ),
    DataSource(
        "PeeringDB / IXP / Facility API & Docs (neu)",
        "https://www.peeringdb.com/apidocs/#tag/Facility",
        "",
    ),
    DataSource(
        "PeeringDB / IXP / Facility API & Docs (neu)",
        "https://www.peeringdb.com/apidocs/#tag/Internet-Exchange",
        "",
    ),
    # OpenStreetMap / Overpass / Telecom & DC Tagging
    DataSource("OpenStreetMap / Overpass / Telecom & DC Tagging", "https://overpass-turbo.eu", ""),
    DataSource(
        "OpenStreetMap / Overpass / Telecom & DC Tagging",
        "https://overpass-api.de/api/interpreter",
        "",
    ),
    DataSource(
        "OpenStreetMap / Overpass / Telecom & DC Tagging",
        "https://github.com/perliedman/query-overpass",
        "",
    ),
    DataSource(
        "OpenStreetMap / Overpass / Telecom & DC Tagging",
        "https://github.com/drolbr/Overpass-API",
        "",
    ),
    DataSource(
        "OpenStreetMap / Overpass / Telecom & DC Tagging",
        "https://github.com/EwenH/overpass-turbo-queries",
        "",
    ),
    DataSource(
        "OpenStreetMap / Overpass / Telecom & DC Tagging",
        "https://wiki.openstreetmap.org/wiki/Overpass_API",
        "",
    ),
    DataSource(
        "OpenStreetMap / Overpass / Telecom & DC Tagging",
        "https://wiki.openstreetmap.org/wiki/Tag:man_made%3Dtower",
        "",
    ),
    DataSource(
        "OpenStreetMap / Overpass / Telecom & DC Tagging",
        "https://wiki.openstreetmap.org/wiki/Tag:man_made%3Dmast",
        "",
    ),
    DataSource(
        "OpenStreetMap / Overpass / Telecom & DC Tagging",
        "https://wiki.openstreetmap.org/wiki/Tag:tower:type%3Dcommunication",
        "",
    ),
    DataSource(
        "OpenStreetMap / Overpass / Telecom & DC Tagging",
        "https://wiki.openstreetmap.org/wiki/Key:communication",
        "",
    ),
    DataSource(
        "OpenStreetMap / Overpass / Telecom & DC Tagging",
        "https://wiki.openstreetmap.org/wiki/Tag:building%3Ddata_centre",
        "",
    ),
    DataSource(
        "OpenStreetMap / Overpass / Telecom & DC Tagging",
        "https://wiki.openstreetmap.org/wiki/Tag:amenity%3Ddata_centre",
        "",
    ),
    DataSource(
        "OpenStreetMap / Overpass / Telecom & DC Tagging",
        "https://wiki.openstreetmap.org/wiki/Proposed_features/Data_centre",
        "",
    ),
    # Epoch AI / AI Data Centers Downloads & Docs
    DataSource(
        "Epoch AI / AI Data Centers Downloads & Docs",
        "https://epoch.ai/data/data-centers-documentation/downloads",
        "",
    ),
    DataSource(
        "Epoch AI / AI Data Centers Downloads & Docs",
        "https://epoch.ai/data/data-centers-documentation",
        "",
    ),
    DataSource(
        "Epoch AI / AI Data Centers Downloads & Docs",
        "https://epoch.ai/data/data-centers-documentation/methodology",
        "",
    ),
    DataSource(
        "Epoch AI / AI Data Centers Downloads & Docs",
        "https://epoch.ai/data/data-centers-documentation/records",
        "",
    ),
    DataSource("Epoch AI / AI Data Centers Downloads & Docs", "https://epoch.ai/blog", ""),
    # Satellite / LEO / Ground Stations (zusätzliche HF & Repos)
    DataSource(
        "Satellite / LEO / Ground Stations (zusätzliche HF & Repos)",
        "https://github.com/juliensimon/space-datasets",
        "",
    ),
    DataSource(
        "Satellite / LEO / Ground Stations (zusätzliche HF & Repos)",
        "https://huggingface.co/datasets/juliensimon/starlink-fleet-data",
        "",
    ),
    DataSource(
        "Satellite / LEO / Ground Stations (zusätzliche HF & Repos)",
        "https://huggingface.co/datasets/juliensimon/oneweb-fleet-data",
        "",
    ),
    DataSource(
        "Satellite / LEO / Ground Stations (zusätzliche HF & Repos)",
        "https://huggingface.co/datasets/juliensimon/kuiper-fleet-data",
        "",
    ),
    DataSource(
        "Satellite / LEO / Ground Stations (zusätzliche HF & Repos)",
        "https://huggingface.co/datasets/juliensimon/constellation-census",
        "",
    ),
    DataSource(
        "Satellite / LEO / Ground Stations (zusätzliche HF & Repos)",
        "https://huggingface.co/datasets/juliensimon/constellation-tle-latest",
        "",
    ),
    DataSource(
        "Satellite / LEO / Ground Stations (zusätzliche HF & Repos)",
        "https://huggingface.co/datasets/juliensimon/starlink-tle-latest",
        "",
    ),
    DataSource(
        "Satellite / LEO / Ground Stations (zusätzliche HF & Repos)",
        "https://huggingface.co/datasets/juliensimon/space-track-tle-history",
        "",
    ),
    DataSource(
        "Satellite / LEO / Ground Stations (zusätzliche HF & Repos)",
        "https://github.com/clarkzjw/tma25-oneweb",
        "",
    ),
    DataSource(
        "Satellite / LEO / Ground Stations (zusätzliche HF & Repos)",
        "https://oac.uvic.ca/starlink",
        "",
    ),
    DataSource(
        "Satellite / LEO / Ground Stations (zusätzliche HF & Repos)",
        "https://oac.uvic.ca/leonet",
        "",
    ),
    DataSource(
        "Satellite / LEO / Ground Stations (zusätzliche HF & Repos)",
        "https://pan.uvic.ca/~clarkzjw/starlink",
        "",
    ),
    DataSource(
        "Satellite / LEO / Ground Stations (zusätzliche HF & Repos)", "https://celestrak.org", ""
    ),
    DataSource(
        "Satellite / LEO / Ground Stations (zusätzliche HF & Repos)",
        "https://www.space-track.org",
        "",
    ),
    DataSource(
        "Satellite / LEO / Ground Stations (zusätzliche HF & Repos)",
        "https://www.celestrak.com/NORAD/elements/",
        "",
    ),
    # IP Ranges / Geolocation / Cloud IPs (neu)
    DataSource("IP Ranges / Geolocation / Cloud IPs (neu)", "https://cloud-ip-ranges.com", ""),
    DataSource(
        "IP Ranges / Geolocation / Cloud IPs (neu)",
        "https://cloud-ip-ranges.com/providers/github",
        "",
    ),
    DataSource(
        "IP Ranges / Geolocation / Cloud IPs (neu)",
        "https://cloud-ip-ranges.com/download/github.txt",
        "",
    ),
    DataSource(
        "IP Ranges / Geolocation / Cloud IPs (neu)",
        "https://github.com/tdulcet/ip-geolocation-dbs",
        "",
    ),
    DataSource("IP Ranges / Geolocation / Cloud IPs (neu)", "https://iptoasn.com", ""),
    DataSource("IP Ranges / Geolocation / Cloud IPs (neu)", "https://ipinfo.io", ""),
    DataSource("IP Ranges / Geolocation / Cloud IPs (neu)", "https://github.com/ipinfo/cli", ""),
    DataSource(
        "IP Ranges / Geolocation / Cloud IPs (neu)",
        "https://raw.githubusercontent.com/tdulcet/ip-geolocation-dbs/main/ipv4.tsv",
        "",
    ),
    DataSource(
        "IP Ranges / Geolocation / Cloud IPs (neu)",
        "https://raw.githubusercontent.com/tdulcet/ip-geolocation-dbs/main/ipv6.tsv",
        "",
    ),
    # Data Center Traces / Workloads / Power
    DataSource(
        "Data Center Traces / Workloads / Power",
        "https://github.com/alejandrofdez-us/DataCenter-Traces-Datasets",
        "",
    ),
    DataSource(
        "Data Center Traces / Workloads / Power", "https://github.com/alibaba/clusterdata", ""
    ),
    DataSource(
        "Data Center Traces / Workloads / Power",
        "https://github.com/alibaba/clusterdata/tree/master/cluster-trace-v2018",
        "",
    ),
    DataSource(
        "Data Center Traces / Workloads / Power",
        "https://research.google/tools/datasets/google-cluster-workload-traces-2019/",
        "",
    ),
    DataSource(
        "Data Center Traces / Workloads / Power", "https://github.com/Azure/AzurePublicDataset", ""
    ),
    DataSource(
        "Data Center Traces / Workloads / Power",
        "https://github.com/Azure/AzurePublicDataset/blob/master/AzurePublicDatasetV2.md",
        "",
    ),
    DataSource(
        "Data Center Traces / Workloads / Power", "https://immm-sfa.github.io/datacenter-atlas/", ""
    ),
    DataSource("Data Center Traces / Workloads / Power", "https://doi.org/10.57931/3017294", ""),
    DataSource("Data Center Traces / Workloads / Power", "https://doi.org/10.57931/3020186", ""),
    DataSource("Data Center Traces / Workloads / Power", "https://wapr.io/data", ""),
    DataSource(
        "Data Center Traces / Workloads / Power", "https://github.com/digital4better/data", ""
    ),
    DataSource(
        "Data Center Traces / Workloads / Power",
        "https://github.com/digital4better/data/tree/main/data/cloud",
        "",
    ),
    DataSource(
        "Data Center Traces / Workloads / Power",
        "https://github.com/digital4better/data/tree/main/data/ai",
        "",
    ),
    # HPC / Benchmarks / Rankings (zusätzliche)
    DataSource(
        "HPC / Benchmarks / Rankings (zusätzliche)",
        "https://github.com/ww44ss/Exascalar-Analysis-",
        "",
    ),
    DataSource("HPC / Benchmarks / Rankings (zusätzliche)", "https://github.com/IO500/io500", ""),
    DataSource(
        "HPC / Benchmarks / Rankings (zusätzliche)", "https://github.com/dlenski/top500", ""
    ),
    DataSource(
        "HPC / Benchmarks / Rankings (zusätzliche)",
        "https://commons.wikimedia.org/wiki/File:Processor_families_in_TOP500_supercomputers.svg",
        "",
    ),
    DataSource(
        "HPC / Benchmarks / Rankings (zusätzliche)",
        "https://commons.wikimedia.org/wiki/File:Countries_with_TOP500_supercomputers.svg",
        "",
    ),
    DataSource(
        "HPC / Benchmarks / Rankings (zusätzliche)",
        "https://www.top500.org/lists/top500/2026/06/",
        "",
    ),
    DataSource(
        "HPC / Benchmarks / Rankings (zusätzliche)",
        "https://www.top500.org/lists/green500/2026/06/",
        "",
    ),
    DataSource(
        "HPC / Benchmarks / Rankings (zusätzliche)", "https://www.top500.org/statistics/", ""
    ),
    DataSource("HPC / Benchmarks / Rankings (zusätzliche)", "https://www.graph500.org/results", ""),
    DataSource("HPC / Benchmarks / Rankings (zusätzliche)", "https://www.io500.org/results", ""),
    DataSource(
        "HPC / Benchmarks / Rankings (zusätzliche)",
        "https://github.com/suzumura/graph500",
        "bzw. Spiegel)",
    ),
    DataSource(
        "HPC / Benchmarks / Rankings (zusätzliche)",
        "https://www.eurohpc-ju.europa.eu/supercomputers",
        "",
    ),
    # Equinix / IBX spezifische Docs & Tools
    DataSource("Equinix / IBX spezifische Docs & Tools", "https://docs.equinix.com", ""),
    DataSource(
        "Equinix / IBX spezifische Docs & Tools", "https://docs.equinix.com/api-catalog/", ""
    ),
    DataSource("Equinix / IBX spezifische Docs & Tools", "https://developer.equinix.com", ""),
    DataSource(
        "Equinix / IBX spezifische Docs & Tools",
        "https://www.equinix.com/resources/data-sheets",
        "",
    ),
    DataSource(
        "Equinix / IBX spezifische Docs & Tools",
        "https://www.equinix.com/interconnection-services",
        "",
    ),
    DataSource(
        "Equinix / IBX spezifische Docs & Tools",
        "https://www.equinix.com/data-centers/americas-colocation",
        "",
    ),
    DataSource(
        "Equinix / IBX spezifische Docs & Tools",
        "https://www.equinix.com/data-centers/emea-colocation",
        "",
    ),
    DataSource(
        "Equinix / IBX spezifische Docs & Tools",
        "https://www.equinix.com/data-centers/asia-pacific-colocation",
        "",
    ),
    # Weitere Mapping- & Infrastruktur-Repos / Tools
    DataSource(
        "Weitere Mapping- & Infrastruktur-Repos / Tools",
        "https://github.com/orgs/datasets/repositories",
        "",
    ),
    DataSource(
        "Weitere Mapping- & Infrastruktur-Repos / Tools",
        "https://github.com/tarekmasryo/global-ev-infra-dataset",
        "als Analogie für Infra-Mapping)",
    ),
    DataSource("Weitere Mapping- & Infrastruktur-Repos / Tools", "https://www.msd-live.org", ""),
    DataSource("Weitere Mapping- & Infrastruktur-Repos / Tools", "https://resourcewatch.org", ""),
    DataSource(
        "Weitere Mapping- & Infrastruktur-Repos / Tools",
        "https://www.wri.org/data/global-power-plant-database",
        "",
    ),
    DataSource(
        "Weitere Mapping- & Infrastruktur-Repos / Tools",
        "https://github.com/wri/global-power-plant-database",
        "",
    ),
    DataSource(
        "Weitere Mapping- & Infrastruktur-Repos / Tools",
        "https://www.eia.gov/electricity/data/eia860m/",
        "",
    ),
    DataSource(
        "Weitere Mapping- & Infrastruktur-Repos / Tools", "https://www.eia.gov/opendata/qb.php", ""
    ),
    DataSource("Weitere Mapping- & Infrastruktur-Repos / Tools", "https://www.ercot.com", ""),
    DataSource(
        "Weitere Mapping- & Infrastruktur-Repos / Tools", "https://www.ercot.com/gridinfo", ""
    ),
    DataSource("Weitere Mapping- & Infrastruktur-Repos / Tools", "https://www.nerc.com", ""),
    # Cell / Wireless / Telecom zusätzliche Quellen
    DataSource(
        "Cell / Wireless / Telecom zusätzliche Quellen", "https://github.com/mozilla/ichnaea", ""
    ),
    DataSource(
        "Cell / Wireless / Telecom zusätzliche Quellen", "https://location.services.mozilla.com", ""
    ),
    DataSource(
        "Cell / Wireless / Telecom zusätzliche Quellen",
        "https://f-droid.org/en/packages/info.zamojski.soft.towercollector/",
        "",
    ),
    DataSource(
        "Cell / Wireless / Telecom zusätzliche Quellen",
        "https://github.com/zamojski/TowerCollector",
        "",
    ),
    DataSource(
        "Cell / Wireless / Telecom zusätzliche Quellen", "https://www.opencellid.org/api.php", ""
    ),
    DataSource("Cell / Wireless / Telecom zusätzliche Quellen", "https://unwiredlabs.com", ""),
    DataSource("Cell / Wireless / Telecom zusätzliche Quellen", "https://www.gsma.com", ""),
    DataSource(
        "Cell / Wireless / Telecom zusätzliche Quellen", "https://www.collinsbartholomew.com", ""
    ),
    # BGP / Routing / Telemetrie zusätzliche
    DataSource("BGP / Routing / Telemetrie zusätzliche", "https://ris.ripe.net", ""),
    DataSource(
        "BGP / Routing / Telemetrie zusätzliche",
        "https://www.ripe.net/analyse/internet-measurements",
        "",
    ),
    DataSource("BGP / Routing / Telemetrie zusätzliche", "https://stat.ripe.net/docs", ""),
    DataSource("BGP / Routing / Telemetrie zusätzliche", "https://github.com/RIPE-NCC", ""),
    DataSource("BGP / Routing / Telemetrie zusätzliche", "https://www.caida.org/data/", ""),
    DataSource(
        "BGP / Routing / Telemetrie zusätzliche", "https://www.caida.org/catalog/datasets/", ""
    ),
    DataSource("BGP / Routing / Telemetrie zusätzliche", "https://publicdata.caida.org", ""),
    DataSource(
        "BGP / Routing / Telemetrie zusätzliche", "https://www.routeviews.org/routeviews/", ""
    ),
    DataSource("BGP / Routing / Telemetrie zusätzliche", "https://bgpstream.com", ""),
    DataSource("BGP / Routing / Telemetrie zusätzliche", "https://github.com/CAIDA", ""),
    # Diverse Open-Data & Community
    DataSource(
        "Diverse Open-Data & Community", "https://github.com/orgs/datameet/repositories", ""
    ),
    DataSource("Diverse Open-Data & Community", "https://data.gov", ""),
    DataSource("Diverse Open-Data & Community", "https://data.europa.eu", ""),
    DataSource("Diverse Open-Data & Community", "https://www.data.gov.uk", ""),
    DataSource("Diverse Open-Data & Community", "https://opendata.swiss", ""),
    DataSource("Diverse Open-Data & Community", "https://www.opendatasoft.com", ""),
    DataSource("Diverse Open-Data & Community", "https://huggingface.co/datasets", ""),
    DataSource("Diverse Open-Data & Community", "https://zenodo.org", ""),
    DataSource("Diverse Open-Data & Community", "https://figshare.com", ""),
    DataSource("Diverse Open-Data & Community", "https://dataverse.harvard.edu", ""),
    DataSource(
        "Diverse Open-Data & Community", "https://registry.opendata.aws/tag/datacenter/", ""
    ),
    DataSource("Diverse Open-Data & Community", "https://registry.opendata.aws/tag/hpc/", ""),
    # China & Asia Data-Center Datasets
    DataSource(
        "China & Asia Data-Center Datasets", "https://doi.org/10.1038/s41597-026-07548-x", ""
    ),
    DataSource("China & Asia Data-Center Datasets", "https://doi.org/10.57760/sciencedb.32970", ""),
    DataSource(
        "China & Asia Data-Center Datasets",
        "https://github.com/ziweiyang1206/data-center-classification",
        "",
    ),
    DataSource(
        "China & Asia Data-Center Datasets",
        "https://www.nature.com/articles/s41597-026-07548-x",
        "",
    ),
    DataSource("China & Asia Data-Center Datasets", "https://www.sciencedb.cn", ""),
    # US Data-Center Atlases & Siting Tools (zusätzliche)
    DataSource(
        "US Data-Center Atlases & Siting Tools (zusätzliche)",
        "https://github.com/IMMM-SFA/cerf_data_centers",
        "",
    ),
    DataSource(
        "US Data-Center Atlases & Siting Tools (zusätzliche)",
        "https://github.com/IMMM-SFA/datacenter-atlas",
        "",
    ),
    DataSource(
        "US Data-Center Atlases & Siting Tools (zusätzliche)",
        "https://data.msdlive.org/records/65g71-a4731",
        "",
    ),
    DataSource(
        "US Data-Center Atlases & Siting Tools (zusätzliche)",
        "https://doi.org/10.5281/zenodo.17859233",
        "",
    ),
    DataSource(
        "US Data-Center Atlases & Siting Tools (zusätzliche)",
        "https://github.com/ek33450505/compute-atlas",
        "",
    ),
    DataSource(
        "US Data-Center Atlases & Siting Tools (zusätzliche)",
        "https://www.compute-atlas.com/api/stats",
        "",
    ),
    DataSource(
        "US Data-Center Atlases & Siting Tools (zusätzliche)",
        "https://www.compute-atlas.com/api/facilities",
        "",
    ),
    DataSource(
        "US Data-Center Atlases & Siting Tools (zusätzliche)",
        "https://figshare.com/articles/dataset/Dataset_and_Code_for_Geography_for_AI_Sustainability_and_Sustainability_for_GeoAI_/25982476",
        "",
    ),
    DataSource(
        "US Data-Center Atlases & Siting Tools (zusätzliche)",
        "https://doi.org/10.6084/m9.figshare.25982476",
        "",
    ),
    DataSource(
        "US Data-Center Atlases & Siting Tools (zusätzliche)",
        "https://zenodo.org/records/17372375",
        "",
    ),
    DataSource(
        "US Data-Center Atlases & Siting Tools (zusätzliche)",
        "https://doi.org/10.5281/zenodo.14644275",
        "",
    ),
    DataSource(
        "US Data-Center Atlases & Siting Tools (zusätzliche)",
        "https://iotdataset.com/data/zenodo-data-center-temperature-anomaly-2025",
        "",
    ),
    # Awesome Lists & Core Network Topologies
    DataSource(
        "Awesome Lists & Core Network Topologies",
        "https://github.com/bean-zhang/awesome-datasets-about-datacenter",
        "",
    ),
    DataSource("Awesome Lists & Core Network Topologies", "https://github.com/FOCS-AI/optrix", ""),
    DataSource(
        "Awesome Lists & Core Network Topologies",
        "https://github.com/FOCS-AI/optrix/tree/main/datasets",
        "",
    ),
    DataSource("Awesome Lists & Core Network Topologies", "https://sndlib.zib.de", ""),
    DataSource("Awesome Lists & Core Network Topologies", "https://www.topology-zoo.org", ""),
    DataSource("Awesome Lists & Core Network Topologies", "https://iyp.iijlab.net", ""),
    DataSource("Awesome Lists & Core Network Topologies", "https://archive.ihr.live/ihr/iyp/", ""),
    DataSource("Awesome Lists & Core Network Topologies", "https://archive.ihr.live", ""),
    # RouteViews / BGP / RIPE Telemetrie (tiefe Endpunkte)
    DataSource(
        "RouteViews / BGP / RIPE Telemetrie (tiefe Endpunkte)", "https://api.routeviews.org", ""
    ),
    DataSource(
        "RouteViews / BGP / RIPE Telemetrie (tiefe Endpunkte)",
        "https://api.routeviews.org/docs/",
        "",
    ),
    DataSource(
        "RouteViews / BGP / RIPE Telemetrie (tiefe Endpunkte)", "https://archive.routeviews.org", ""
    ),
    DataSource(
        "RouteViews / BGP / RIPE Telemetrie (tiefe Endpunkte)", "https://lg.routeviews.org", ""
    ),
    DataSource(
        "RouteViews / BGP / RIPE Telemetrie (tiefe Endpunkte)",
        "https://github.com/fuyanxu/bgp-downloader",
        "",
    ),
    DataSource(
        "RouteViews / BGP / RIPE Telemetrie (tiefe Endpunkte)",
        "https://github.com/RIPE-NCC/ripe-atlas-bigquery",
        "",
    ),
    DataSource(
        "RouteViews / BGP / RIPE Telemetrie (tiefe Endpunkte)",
        "https://console.cloud.google.com/bigquery?project=ripencc-atlas",
        "",
    ),
    DataSource(
        "RouteViews / BGP / RIPE Telemetrie (tiefe Endpunkte)", "https://labs.ripe.net/tools/", ""
    ),
    DataSource(
        "RouteViews / BGP / RIPE Telemetrie (tiefe Endpunkte)",
        "https://www.ripe.net/analyse/internet-measurements/routing-information-service-ris",
        "",
    ),
    DataSource(
        "RouteViews / BGP / RIPE Telemetrie (tiefe Endpunkte)", "https://ris.ripe.net/docs/", ""
    ),
    DataSource(
        "RouteViews / BGP / RIPE Telemetrie (tiefe Endpunkte)",
        "https://www.ripe.net/participate/internet-governance/internet-technical-community/ris",
        "",
    ),
    DataSource("RouteViews / BGP / RIPE Telemetrie (tiefe Endpunkte)", "https://bgpkit.com", ""),
    DataSource(
        "RouteViews / BGP / RIPE Telemetrie (tiefe Endpunkte)", "https://bgpkit.com/parser", ""
    ),
    DataSource("RouteViews / BGP / RIPE Telemetrie (tiefe Endpunkte)", "https://bgproutes.io", ""),
    DataSource(
        "RouteViews / BGP / RIPE Telemetrie (tiefe Endpunkte)", "https://bgproutes.io/data_api", ""
    ),
    # OpenCellID / MLS / Cell-Tower Format & Downloads (zusätzliche)
    DataSource(
        "OpenCellID / MLS / Cell-Tower Format & Downloads (zusätzliche)",
        "https://docs.opencellid.org/docs/downloads/database-format",
        "",
    ),
    DataSource(
        "OpenCellID / MLS / Cell-Tower Format & Downloads (zusätzliche)",
        "https://docs.opencellid.org/docs/downloads",
        "",
    ),
    DataSource(
        "OpenCellID / MLS / Cell-Tower Format & Downloads (zusätzliche)",
        "https://download.unwiredlabs.com/ocid/downloads",
        "",
    ),
    DataSource(
        "OpenCellID / MLS / Cell-Tower Format & Downloads (zusätzliche)",
        "https://location.services.mozilla.com/downloads",
        "historische/Wayback)",
    ),
    DataSource(
        "OpenCellID / MLS / Cell-Tower Format & Downloads (zusätzliche)",
        "https://web.archive.org/web/20220502141153/https://location.services.mozilla.com/downloads",
        "",
    ),
    DataSource(
        "OpenCellID / MLS / Cell-Tower Format & Downloads (zusätzliche)",
        "https://mozilla.github.io/ichnaea/import_export.html",
        "",
    ),
    DataSource(
        "OpenCellID / MLS / Cell-Tower Format & Downloads (zusätzliche)",
        "https://www.sqlite.org/contrib/download/extension-functions.c",
        "",
    ),
    # Satellite / Submarine / Fiber zusätzliche
    DataSource(
        "Satellite / Submarine / Fiber zusätzliche",
        "https://geodataviewer.com/datasets/internet-infrastructure/cables/",
        "",
    ),
    DataSource("Satellite / Submarine / Fiber zusätzliche", "https://geodataviewer.com", ""),
    DataSource(
        "Satellite / Submarine / Fiber zusätzliche",
        "https://hifld-geoplatform.hub.arcgis.com/datasets/geoplatform::transmission-lines-1/about",
        "",
    ),
    DataSource(
        "Satellite / Submarine / Fiber zusätzliche", "https://broadbandmap.fcc.gov/home", ""
    ),
    DataSource("Satellite / Submarine / Fiber zusätzliche", "https://doi.org/10.5066/P9I22Z24", ""),
    DataSource("Satellite / Submarine / Fiber zusätzliche", "https://www.fcc.gov/ibfs", ""),
    DataSource(
        "Satellite / Submarine / Fiber zusätzliche", "https://www.celestrak.org/NORAD/elements/", ""
    ),
    DataSource(
        "Satellite / Submarine / Fiber zusätzliche",
        "https://celestrak.org/NORAD/elements/gp.php",
        "",
    ),
    DataSource(
        "Satellite / Submarine / Fiber zusätzliche", "https://www.space-track.org/#/catalog", ""
    ),
    # HPC / TOP500 zusätzliche Downloads & Tools
    DataSource(
        "HPC / TOP500 zusätzliche Downloads & Tools",
        "https://github.com/glennklockwood/top500-data/tree/main",
        "",
    ),
    DataSource(
        "HPC / TOP500 zusätzliche Downloads & Tools",
        "https://commons.wikimedia.org/wiki/Category:TOP500",
        "",
    ),
    DataSource(
        "HPC / TOP500 zusätzliche Downloads & Tools",
        "https://www.top500.org/lists/top500/2025/11/",
        "",
    ),
    DataSource(
        "HPC / TOP500 zusätzliche Downloads & Tools", "https://www.top500.org/statistics/list/", ""
    ),
    DataSource(
        "HPC / TOP500 zusätzliche Downloads & Tools",
        "https://www.top500.org/statistics/perfdevel/",
        "",
    ),
    DataSource("HPC / TOP500 zusätzliche Downloads & Tools", "https://www.green500.org", ""),
    DataSource(
        "HPC / TOP500 zusätzliche Downloads & Tools", "https://www.graph500.org/datasets", ""
    ),
    DataSource("HPC / TOP500 zusätzliche Downloads & Tools", "https://www.io500.org/lists", ""),
    # Power / Grid / Infrastructure Supporting DCs
    DataSource(
        "Power / Grid / Infrastructure Supporting DCs",
        "https://www.eia.gov/electricity/data/eia860/",
        "",
    ),
    DataSource(
        "Power / Grid / Infrastructure Supporting DCs",
        "https://hifld-geoplatform.hub.arcgis.com",
        "",
    ),
    DataSource(
        "Power / Grid / Infrastructure Supporting DCs",
        "https://www.census.gov/geographies/mapping-files.html",
        "",
    ),
    DataSource(
        "Power / Grid / Infrastructure Supporting DCs",
        "https://www.wri.org/research/global-power-plant-database",
        "",
    ),
    DataSource(
        "Power / Grid / Infrastructure Supporting DCs", "https://resourcewatch.org/data/explore", ""
    ),
    # Weitere GitHub-Repos & Open-Data-Portale
    DataSource(
        "Weitere GitHub-Repos & Open-Data-Portale",
        "https://github.com/digital4better/data/tree/main/data",
        "",
    ),
    DataSource(
        "Weitere GitHub-Repos & Open-Data-Portale",
        "https://research.google/tools/datasets/cluster-workload-traces",
        "",
    ),
    DataSource(
        "Weitere GitHub-Repos & Open-Data-Portale",
        "https://registry.opendata.aws/tag/machine-learning/",
        "",
    ),
    DataSource(
        "Weitere GitHub-Repos & Open-Data-Portale", "https://registry.opendata.aws/tag/compute/", ""
    ),
    DataSource(
        "Weitere GitHub-Repos & Open-Data-Portale", "https://zenodo.org/search?q=data+center", ""
    ),
    DataSource(
        "Weitere GitHub-Repos & Open-Data-Portale", "https://figshare.com/search?q=data+center", ""
    ),
    DataSource(
        "Weitere GitHub-Repos & Open-Data-Portale",
        "https://dataverse.harvard.edu/dataverse/harvard",
        "",
    ),
    DataSource(
        "Weitere GitHub-Repos & Open-Data-Portale", "https://www.data.gov/search?q=data+center", ""
    ),
    DataSource(
        "Weitere GitHub-Repos & Open-Data-Portale",
        "https://data.europa.eu/data/datasets?query=data+centre",
        "",
    ),
    DataSource(
        "Weitere GitHub-Repos & Open-Data-Portale",
        "https://opendata.swiss/en/dataset?q=rechenzentrum",
        "",
    ),
    DataSource("Weitere GitHub-Repos & Open-Data-Portale", "https://www.govdata.de", ""),
    # Equinix / Peering / Facility zusätzliche Docs
    DataSource(
        "Equinix / Peering / Facility zusätzliche Docs", "https://docs.equinix.com/en-us/", ""
    ),
    DataSource(
        "Equinix / Peering / Facility zusätzliche Docs", "https://developer.equinix.com/docs", ""
    ),
    DataSource(
        "Equinix / Peering / Facility zusätzliche Docs", "https://www.equinix.com/resources", ""
    ),
    DataSource(
        "Equinix / Peering / Facility zusätzliche Docs",
        "https://www.equinix.com/interconnection",
        "",
    ),
    DataSource(
        "Equinix / Peering / Facility zusätzliche Docs",
        "https://www.peeringdb.com/advanced_search",
        "",
    ),
    DataSource(
        "Equinix / Peering / Facility zusätzliche Docs", "https://www.peeringdb.com/search", ""
    ),
    # Mapping-Tools & Overpass-Erweiterungen
    DataSource("Mapping-Tools & Overpass-Erweiterungen", "https://overpass-turbo.eu/s/", ""),
    DataSource(
        "Mapping-Tools & Overpass-Erweiterungen",
        "https://wiki.openstreetmap.org/wiki/Overpass_turbo",
        "",
    ),
    DataSource(
        "Mapping-Tools & Overpass-Erweiterungen",
        "https://wiki.openstreetmap.org/wiki/Overpass_API/Language_Guide",
        "",
    ),
    DataSource(
        "Mapping-Tools & Overpass-Erweiterungen",
        "https://wiki.openstreetmap.org/wiki/Overpass_API/Overpass_QL",
        "",
    ),
    DataSource(
        "Mapping-Tools & Overpass-Erweiterungen",
        "https://github.com/drolbr/Overpass-API/tree/master/src",
        "",
    ),
    DataSource("Mapping-Tools & Overpass-Erweiterungen", "https://dev.overpass-api.de", ""),
    # Diverse Telemetrie & Monitoring
    DataSource("Diverse Telemetrie & Monitoring", "https://atlas.ripe.net/docs/", ""),
    DataSource(
        "Diverse Telemetrie & Monitoring", "https://atlas.ripe.net/docs/getting-started/", ""
    ),
    DataSource("Diverse Telemetrie & Monitoring", "https://atlas.ripe.net/docs/api/", ""),
    DataSource("Diverse Telemetrie & Monitoring", "https://atlas.ripe.net/docs/data_struct/", ""),
    DataSource(
        "Diverse Telemetrie & Monitoring", "https://www.caida.org/catalog/datasets/all/", ""
    ),
    DataSource("Diverse Telemetrie & Monitoring", "https://www.caida.org/data/active/", ""),
    DataSource("Diverse Telemetrie & Monitoring", "https://www.caida.org/data/passive/", ""),
    DataSource("Diverse Telemetrie & Monitoring", "https://publicdata.caida.org/datasets/", ""),
    DataSource("Diverse Telemetrie & Monitoring", "https://www.caida.org/tools/measurement/", ""),
    # Basis-Infos
    DataSource("Basis-Infos", "https://www.peeringdb.com/api/`", ""),
    DataSource("Basis-Infos", "https://docs.peeringdb.com/howto/api_keys/", ""),
    DataSource(
        "Basis-Infos", "https://docs.peeringdb.com/howto/work_within_peeringdbs_query_limits/", ""
    ),
    # AWS Open Data & Geospatial Catalogs
    DataSource(
        "AWS Open Data & Geospatial Catalogs", "https://github.com/opengeos/aws-open-data-geo", ""
    ),
    DataSource(
        "AWS Open Data & Geospatial Catalogs",
        "https://github.com/opengeos/aws-open-data-geo/raw/master/aws_geo_datasets.tsv",
        "",
    ),
    DataSource(
        "AWS Open Data & Geospatial Catalogs",
        "https://github.com/opengeos/aws-open-data-geo/raw/master/aws_geo_datasets.json",
        "",
    ),
    DataSource(
        "AWS Open Data & Geospatial Catalogs", "https://github.com/opengeos/maxar-open-data", ""
    ),
    DataSource(
        "AWS Open Data & Geospatial Catalogs",
        "https://maxar-opendata.s3.amazonaws.com/events/catalog.json",
        "",
    ),
    DataSource(
        "AWS Open Data & Geospatial Catalogs", "https://registry.opendata.aws/tag/geospatial/", ""
    ),
    DataSource(
        "AWS Open Data & Geospatial Catalogs",
        "https://registry.opendata.aws/tag/satellite-imagery/",
        "",
    ),
    DataSource(
        "AWS Open Data & Geospatial Catalogs",
        "https://registry.opendata.aws/tag/infrastructure/",
        "",
    ),
    # OpenStreetMap / OpenInfraMap / Telecom Extrakte
    DataSource("OpenStreetMap / OpenInfraMap / Telecom Extrakte", "https://openinframap.org/", ""),
    DataSource(
        "OpenStreetMap / OpenInfraMap / Telecom Extrakte", "https://zenodo.org/records/17902735", ""
    ),
    DataSource(
        "OpenStreetMap / OpenInfraMap / Telecom Extrakte",
        "https://github.com/urbica/osm-extractor",
        "",
    ),
    DataSource(
        "OpenStreetMap / OpenInfraMap / Telecom Extrakte",
        "https://geodataviewer.com/datasets/osm/",
        "",
    ),
    DataSource(
        "OpenStreetMap / OpenInfraMap / Telecom Extrakte", "https://download.geofabrik.de/", ""
    ),
    DataSource(
        "OpenStreetMap / OpenInfraMap / Telecom Extrakte",
        "https://download.geofabrik.de/europe.html",
        "",
    ),
    DataSource(
        "OpenStreetMap / OpenInfraMap / Telecom Extrakte",
        "https://download.geofabrik.de/north-america.html",
        "",
    ),
    DataSource(
        "OpenStreetMap / OpenInfraMap / Telecom Extrakte", "https://planet.openstreetmap.org/", ""
    ),
    DataSource(
        "OpenStreetMap / OpenInfraMap / Telecom Extrakte",
        "https://wiki.openstreetmap.org/wiki/HIFLD/Communications",
        "",
    ),
    DataSource(
        "OpenStreetMap / OpenInfraMap / Telecom Extrakte",
        "https://wiki.openstreetmap.org/wiki/Tag:telecom%3Ddata_center",
        "",
    ),
    DataSource(
        "OpenStreetMap / OpenInfraMap / Telecom Extrakte",
        "https://wiki.openstreetmap.org/wiki/Tag:building%3Ddata_center",
        "",
    ),
    DataSource(
        "OpenStreetMap / OpenInfraMap / Telecom Extrakte",
        "https://overpass-turbo.eu/s/XXS",
        "Beispiel-Query telecom=data_center)",
    ),
    DataSource(
        "OpenStreetMap / OpenInfraMap / Telecom Extrakte",
        "https://wiki.openstreetmap.org/wiki/Overpass_API/Sparse_Attributes",
        "",
    ),
    # RouteViews / BGP / Looking-Glass APIs (tiefe Endpunkte)
    DataSource(
        "RouteViews / BGP / Looking-Glass APIs (tiefe Endpunkte)",
        "https://api.routeviews.org/guest/",
        "",
    ),
    DataSource(
        "RouteViews / BGP / Looking-Glass APIs (tiefe Endpunkte)",
        "https://blog.apnic.net/2026/01/19/all-the-new-things-routeviews-in-2025/",
        "",
    ),
    DataSource(
        "RouteViews / BGP / Looking-Glass APIs (tiefe Endpunkte)",
        "https://stat.ripe.net/docs/02.data-api/looking-glass.html",
        "",
    ),
    DataSource(
        "RouteViews / BGP / Looking-Glass APIs (tiefe Endpunkte)",
        "https://stat.ripe.net/data/looking-glass/data.json",
        "",
    ),
    DataSource(
        "RouteViews / BGP / Looking-Glass APIs (tiefe Endpunkte)",
        "https://www.ripe.net/data-tools/stats/ris",
        "",
    ),
    # US Infrastructure & Supporting Layers (Power, Fiber, Territories)
    DataSource(
        "US Infrastructure & Supporting Layers (Power, Fiber, Territories)",
        "https://www.bakerinstitute.org/us-data-centers-and-infrastructure",
        "",
    ),
    DataSource(
        "US Infrastructure & Supporting Layers (Power, Fiber, Territories)",
        "https://hifld-geoplatform.hub.arcgis.com/datasets/geoplatform::transmission-lines-1",
        "",
    ),
    DataSource(
        "US Infrastructure & Supporting Layers (Power, Fiber, Territories)",
        "https://broadbandmap.fcc.gov/",
        "",
    ),
    DataSource(
        "US Infrastructure & Supporting Layers (Power, Fiber, Territories)",
        "https://www.eia.gov/maps/",
        "",
    ),
    DataSource(
        "US Infrastructure & Supporting Layers (Power, Fiber, Territories)",
        "https://www.eia.gov/electricity/data/browser/",
        "",
    ),
    DataSource(
        "US Infrastructure & Supporting Layers (Power, Fiber, Territories)",
        "https://datasets.wri.org/datasets/global-power-plant-database",
        "",
    ),
    DataSource(
        "US Infrastructure & Supporting Layers (Power, Fiber, Territories)",
        "https://github.com/TextureHQ/commongrid",
        "",
    ),
    DataSource(
        "US Infrastructure & Supporting Layers (Power, Fiber, Territories)",
        "https://github.com/TextureHQ/commongrid/blob/main/docs/DATA_CATALOG.md",
        "",
    ),
    DataSource(
        "US Infrastructure & Supporting Layers (Power, Fiber, Territories)",
        "https://github.com/ixty/wnm_data_raw",
        "",
    ),
    DataSource(
        "US Infrastructure & Supporting Layers (Power, Fiber, Territories)",
        "https://github.com/ixty/wnm",
        "",
    ),
    # Data-Center-spezifische Repos & Extrakte
    DataSource(
        "Data-Center-spezifische Repos & Extrakte",
        "https://github.com/JesseCallahanBryant/infrapedia-data/tree/main/data",
        "",
    ),
    DataSource(
        "Data-Center-spezifische Repos & Extrakte", "https://www.compute-atlas.com/api/schema", ""
    ),
    DataSource(
        "Data-Center-spezifische Repos & Extrakte",
        "https://github.com/stephenpadgett1/data-centers/tree/main/data",
        "",
    ),
    DataSource(
        "Data-Center-spezifische Repos & Extrakte",
        "https://github.com/stephenpadgett1/data-centers/tree/main/pipeline",
        "",
    ),
    # RIR Delegated Stats & ASN-Quellen
    DataSource(
        "RIR Delegated Stats & ASN-Quellen",
        "https://ftp.apnic.net/apnic/whois/apnic.db.aut-num.gz",
        "",
    ),
    # Weitere Geo- & Infrastruktur-Portale
    DataSource(
        "Weitere Geo- & Infrastruktur-Portale", "https://www.infrageomatics.com/products", ""
    ),
    DataSource("Weitere Geo- & Infrastruktur-Portale", "https://stacindex.org/", ""),
    DataSource(
        "Weitere Geo- & Infrastruktur-Portale",
        "https://planetarycomputer.microsoft.com/catalog",
        "",
    ),
    DataSource(
        "Weitere Geo- & Infrastruktur-Portale",
        "https://developers.google.com/earth-engine/datasets",
        "",
    ),
    DataSource("Weitere Geo- & Infrastruktur-Portale", "https://cmr.earthdata.nasa.gov/search", ""),
    DataSource(
        "Weitere Geo- & Infrastruktur-Portale",
        "https://www.maxmind.com/en/free-world-cities-database",
        "",
    ),
    DataSource(
        "Weitere Geo- & Infrastruktur-Portale",
        "http://download.maxmind.com/download/worldcities/worldcitiespop.txt.gz",
        "",
    ),
    # Tooling & Extractors
    DataSource("Tooling & Extractors", "https://github.com/opengeos", ""),
    DataSource("Tooling & Extractors", "https://github.com/giswqs", ""),
    DataSource("Tooling & Extractors", "https://leafletjs.com/", ""),
    DataSource("Tooling & Extractors", "https://github.com/Leaflet/Leaflet", ""),
    DataSource("Tooling & Extractors", "https://www.qgis.org/", ""),
    DataSource("Tooling & Extractors", "https://gdal.org/", ""),
    DataSource("Tooling & Extractors", "https://geopandas.org/", ""),
    DataSource("Tooling & Extractors", "https://osmnx.readthedocs.io/", ""),
    # Zusätzliche offizielle & Archiv-Quellen
    DataSource("Zusätzliche offizielle & Archiv-Quellen", "https://www.itu.int/", ""),
    DataSource(
        "Zusätzliche offizielle & Archiv-Quellen", "https://www.fcc.gov/reports-research/maps", ""
    ),
    DataSource(
        "Zusätzliche offizielle & Archiv-Quellen",
        "https://www.nerc.com/pa/RAPA/ra/Pages/default.aspx",
        "",
    ),
    DataSource("Zusätzliche offizielle & Archiv-Quellen", "https://www.iso-ne.com/", ""),
    DataSource("Zusätzliche offizielle & Archiv-Quellen", "https://www.pjm.com/", ""),
    DataSource("Zusätzliche offizielle & Archiv-Quellen", "https://www.misoenergy.org/", ""),
    DataSource("Zusätzliche offizielle & Archiv-Quellen", "https://www.spp.org/", ""),
    DataSource("Zusätzliche offizielle & Archiv-Quellen", "https://www.caiso.com/", ""),
    DataSource("Zusätzliche offizielle & Archiv-Quellen", "https://www.nyiso.com/", ""),
    DataSource(
        "Zusätzliche offizielle & Archiv-Quellen", "https://www.ercot.com/gridinfo/generation", ""
    ),
    # Equinix / IBX / Colocation APIs & Connectors
    DataSource("Equinix / IBX / Colocation APIs & Connectors", "https://api.equinix.com/", ""),
    DataSource(
        "Equinix / IBX / Colocation APIs & Connectors", "https://docs.equinix.com/equinix-api/", ""
    ),
    DataSource(
        "Equinix / IBX / Colocation APIs & Connectors",
        "https://docs.equinix.com/api-catalog/colocation/",
        "",
    ),
    DataSource(
        "Equinix / IBX / Colocation APIs & Connectors",
        "https://docs.equinix.com/api-catalog/colocation/crossconnectsv2/",
        "",
    ),
    DataSource(
        "Equinix / IBX / Colocation APIs & Connectors",
        "https://docs.equinix.com/api-catalog/colocation/lookupv2/",
        "",
    ),
    DataSource(
        "Equinix / IBX / Colocation APIs & Connectors",
        "https://docs.equinix.com/api-catalog/colocation/ordersv2/",
        "",
    ),
    DataSource(
        "Equinix / IBX / Colocation APIs & Connectors",
        "https://docs.equinix.com/api-catalog/colocation/shipmentsv2/",
        "",
    ),
    DataSource(
        "Equinix / IBX / Colocation APIs & Connectors",
        "https://docs.equinix.com/api-catalog/internetaccessv1/",
        "",
    ),
    DataSource(
        "Equinix / IBX / Colocation APIs & Connectors",
        "https://docs.equinix.com/api-catalog/internetaccessv2/",
        "",
    ),
    DataSource(
        "Equinix / IBX / Colocation APIs & Connectors",
        "https://docs.equinix.com/api-catalog/fabric/",
        "",
    ),
    DataSource(
        "Equinix / IBX / Colocation APIs & Connectors",
        "https://docs.equinix.com/fabric/fabric-api/creating-ports-api",
        "",
    ),
    DataSource(
        "Equinix / IBX / Colocation APIs & Connectors",
        "https://docs.equinix.com/api-catalog/dcim/",
        "",
    ),
    DataSource(
        "Equinix / IBX / Colocation APIs & Connectors",
        "https://docs.equinix.com/api-catalog/environment/",
        "",
    ),
    DataSource(
        "Equinix / IBX / Colocation APIs & Connectors",
        "https://github.com/equinix/equinix-sdk-java",
        "",
    ),
    DataSource(
        "Equinix / IBX / Colocation APIs & Connectors",
        "https://registry.terraform.io/providers/equinix/equinix/latest/docs",
        "",
    ),
    DataSource(
        "Equinix / IBX / Colocation APIs & Connectors",
        "https://www.pulumi.com/registry/packages/equinix/",
        "",
    ),
    # PeeringDB / IXP / Facility APIs & Libraries
    DataSource(
        "PeeringDB / IXP / Facility APIs & Libraries", "https://github.com/gmazoyer/peeringdb", ""
    ),
    DataSource(
        "PeeringDB / IXP / Facility APIs & Libraries",
        "https://pkg.go.dev/github.com/gmazoyer/peeringdb",
        "",
    ),
    DataSource(
        "PeeringDB / IXP / Facility APIs & Libraries", "https://www.pch.net/api/ixp/directory/", ""
    ),
    DataSource(
        "PeeringDB / IXP / Facility APIs & Libraries",
        "https://www.pch.net/api/ixp/directory/Active",
        "",
    ),
    DataSource(
        "PeeringDB / IXP / Facility APIs & Libraries", "https://www.pch.net/api/ixp/subnets/", ""
    ),
    DataSource("PeeringDB / IXP / Facility APIs & Libraries", "https://www.pch.net/ixp/data", ""),
    # OpenCellID / Cell-Tower / Mast APIs
    DataSource(
        "OpenCellID / Cell-Tower / Mast APIs", "https://docs.opencellid.org/docs/api/overview", ""
    ),
    DataSource(
        "OpenCellID / Cell-Tower / Mast APIs",
        "https://docs.opencellid.org/docs/api/cell-position",
        "",
    ),
    DataSource(
        "OpenCellID / Cell-Tower / Mast APIs",
        "https://docs.opencellid.org/docs/api/cells-in-area",
        "",
    ),
    DataSource(
        "OpenCellID / Cell-Tower / Mast APIs",
        "https://docs.opencellid.org/docs/api/add-measurement",
        "",
    ),
    DataSource("OpenCellID / Cell-Tower / Mast APIs", "https://findapis.com/en/api/opencellid", ""),
    DataSource(
        "OpenCellID / Cell-Tower / Mast APIs", "https://location.services.mozilla.com/v1/", ""
    ),
    DataSource(
        "OpenCellID / Cell-Tower / Mast APIs", "https://ichnaea.readthedocs.io/en/latest/api/", ""
    ),
    # RIPE Atlas / Telemetrie / Measurement APIs
    DataSource("RIPE Atlas / Telemetrie / Measurement APIs", "https://atlas.ripe.net/api/v2/", ""),
    DataSource(
        "RIPE Atlas / Telemetrie / Measurement APIs", "https://atlas.ripe.net/docs/apis/", ""
    ),
    DataSource(
        "RIPE Atlas / Telemetrie / Measurement APIs",
        "https://atlas.ripe.net/docs/apis/rest-api-manual/introduction",
        "",
    ),
    DataSource(
        "RIPE Atlas / Telemetrie / Measurement APIs",
        "https://atlas.ripe.net/docs/apis/streaming-api",
        "",
    ),
    DataSource(
        "RIPE Atlas / Telemetrie / Measurement APIs", "https://atlas-stream.ripe.net/stream/", ""
    ),
    DataSource(
        "RIPE Atlas / Telemetrie / Measurement APIs",
        "https://atlas.ripe.net/docs/apis/rest-api-reference/",
        "",
    ),
    DataSource(
        "RIPE Atlas / Telemetrie / Measurement APIs",
        "https://atlas.ripe.net/docs/apis/measurement-result-format/",
        "",
    ),
    # RouteViews / BGP / Looking-Glass APIs
    DataSource(
        "RouteViews / BGP / Looking-Glass APIs",
        "https://api.routeviews.org/member-area/key-management",
        "",
    ),
    # IP Geolocation / ASN / Premium-ähnliche APIs
    DataSource("IP Geolocation / ASN / Premium-ähnliche APIs", "https://ipinfo.io/developers", ""),
    DataSource("IP Geolocation / ASN / Premium-ähnliche APIs", "https://ip-api.com/docs", ""),
    DataSource(
        "IP Geolocation / ASN / Premium-ähnliche APIs",
        "https://www.maxmind.com/en/geoip2-services-and-databases",
        "",
    ),
    DataSource(
        "IP Geolocation / ASN / Premium-ähnliche APIs",
        "https://dev.maxmind.com/geoip/geolite2-free-geolocation-data",
        "",
    ),
    DataSource(
        "IP Geolocation / ASN / Premium-ähnliche APIs",
        "https://www.ip2location.com/database/ip2location",
        "",
    ),
    DataSource("IP Geolocation / ASN / Premium-ähnliche APIs", "https://db-ip.com/api/", ""),
    DataSource(
        "IP Geolocation / ASN / Premium-ähnliche APIs",
        "https://www.abstractapi.com/ip-geolocation-api",
        "",
    ),
    DataSource("IP Geolocation / ASN / Premium-ähnliche APIs", "https://ipgeolocation.io/", ""),
    DataSource("IP Geolocation / ASN / Premium-ähnliche APIs", "https://www.whoisxmlapi.com/", ""),
    # Satellite / Starlink / Ground-Station related
    DataSource("Satellite / Starlink / Ground-Station related", "https://api.starlink.com/", ""),
    DataSource(
        "Satellite / Starlink / Ground-Station related", "https://celestrak.org/NORAD/elements/", ""
    ),
    DataSource("Satellite / Starlink / Ground-Station related", "https://api.n2yo.com/", ""),
    # Model Context Protocol (MCP) & AI-Connectors für Telecom / Network / DC
    DataSource(
        "Model Context Protocol (MCP) & AI-Connectors für Telecom / Network / DC",
        "https://modelcontextprotocol.io/",
        "",
    ),
    DataSource(
        "Model Context Protocol (MCP) & AI-Connectors für Telecom / Network / DC",
        "https://github.com/modelcontextprotocol",
        "",
    ),
    DataSource(
        "Model Context Protocol (MCP) & AI-Connectors für Telecom / Network / DC",
        "https://www.subtonomy.com/post/global-telecom-architecture-how-model-context-protocol-mcp-and-agent-to-agent-a2a-are-redefinin",
        "",
    ),
    DataSource(
        "Model Context Protocol (MCP) & AI-Connectors für Telecom / Network / DC",
        "https://chatforest.com/guides/mcp-telecommunications/",
        "",
    ),
    DataSource(
        "Model Context Protocol (MCP) & AI-Connectors für Telecom / Network / DC",
        "https://diginomica.com/camaras-open-approach-makes-telecom-network-capabilities-accessible-ai-agents",
        "",
    ),
    DataSource(
        "Model Context Protocol (MCP) & AI-Connectors für Telecom / Network / DC",
        "https://www.zayo.com/",
        "DynamicLink / Agentic Networking MCP)",
    ),
    DataSource(
        "Model Context Protocol (MCP) & AI-Connectors für Telecom / Network / DC",
        "https://linuxfoundation.org/",
        "CAMARA Project + MCP)",
    ),
    DataSource(
        "Model Context Protocol (MCP) & AI-Connectors für Telecom / Network / DC",
        "https://camaraproject.org/",
        "",
    ),
    # HPC / TOP500 / Cluster related APIs & Tools
    DataSource("HPC / TOP500 / Cluster related APIs & Tools", "https://www.top500.org/lists/", ""),
    # Mapping / Geo / Infrastructure Connectors
    DataSource("Mapping / Geo / Infrastructure Connectors", "https://overpass-api.de/api/", ""),
    DataSource(
        "Mapping / Geo / Infrastructure Connectors", "https://nominatim.openstreetmap.org/", ""
    ),
    DataSource("Mapping / Geo / Infrastructure Connectors", "https://photon.komoot.io/", ""),
    DataSource("Mapping / Geo / Infrastructure Connectors", "https://geocode.earth/", ""),
    DataSource("Mapping / Geo / Infrastructure Connectors", "https://api.mapbox.com/", ""),
    DataSource(
        "Mapping / Geo / Infrastructure Connectors",
        "https://developers.google.com/maps/documentation",
        "",
    ),
    # Weitere Telecom / Network / DCIM Connectors & SDKs
    DataSource(
        "Weitere Telecom / Network / DCIM Connectors & SDKs", "https://netbox.readthedocs.io/", ""
    ),
    DataSource(
        "Weitere Telecom / Network / DCIM Connectors & SDKs",
        "https://github.com/netbox-community/netbox",
        "",
    ),
    DataSource(
        "Weitere Telecom / Network / DCIM Connectors & SDKs", "https://docs.nautobot.com/", ""
    ),
    DataSource(
        "Weitere Telecom / Network / DCIM Connectors & SDKs",
        "https://github.com/nautobot/nautobot",
        "",
    ),
    DataSource(
        "Weitere Telecom / Network / DCIM Connectors & SDKs", "https://www.tmforum.org/", ""
    ),
    DataSource(
        "Weitere Telecom / Network / DCIM Connectors & SDKs", "https://www.openapis.org/", ""
    ),
    DataSource("Weitere Telecom / Network / DCIM Connectors & SDKs", "https://swagger.io/", ""),
    DataSource(
        "Weitere Telecom / Network / DCIM Connectors & SDKs", "https://www.postman.com/", ""
    ),
    DataSource("Weitere Telecom / Network / DCIM Connectors & SDKs", "https://insomnia.rest/", ""),
    # Pipeline-Beispiele & Integration-Repos
    DataSource(
        "Pipeline-Beispiele & Integration-Repos",
        "https://registry.terraform.io/modules/equinix/fabric/equinix/latest",
        "",
    ),
    DataSource(
        "Pipeline-Beispiele & Integration-Repos", "https://github.com/peeringdb/peeringdb-py", ""
    ),
    DataSource(
        "Pipeline-Beispiele & Integration-Repos", "https://github.com/RIPE-NCC/ripe-atlas-tools", ""
    ),
    DataSource("Pipeline-Beispiele & Integration-Repos", "https://github.com/CAIDA/bgpstream", ""),
    DataSource(
        "Pipeline-Beispiele & Integration-Repos", "https://github.com/bgpkit/bgpkit-parser", ""
    ),
    # Globale Meta-Catalogs & Registries
    DataSource(
        "Globale Meta-Catalogs & Registries",
        "https://github.com/commondataio/dataportals-registry",
        "",
    ),
    DataSource("Globale Meta-Catalogs & Registries", "https://github.com/okfn/dataportals.org", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://dataportals.org/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://data.europa.eu/en", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://catalog.data.gov/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://www.data.gov/", ""),
    DataSource(
        "Globale Meta-Catalogs & Registries",
        "https://github.com/opengeos/geospatial-data-catalogs",
        "",
    ),
    DataSource(
        "Globale Meta-Catalogs & Registries", "https://github.com/opengeos/aws-open-data", ""
    ),
    DataSource("Globale Meta-Catalogs & Registries", "https://cmr.earthdata.nasa.gov/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://www.re3data.org/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://www.openaire.eu/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://www.ckan.org/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://data.gov.uk/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://data.gouv.fr/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://datos.gob.es/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://www.dati.gov.it/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://data.gov.ie/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://data.gov.be/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://data.overheid.nl/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://www.data.gv.at/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://opendata.dk/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://www.opendata.fi/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://data.norge.no/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://oppnadata.se/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://data.gov.sg/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://data.gov.au/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://catalogue.data.govt.nz/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://open.canada.ca/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://datos.gob.mx/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://dados.gov.br/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://datosabiertos.gob.ar/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://datos.gob.cl/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://datosabiertos.gob.pe/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://www.data.go.jp/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://data.gov.kr/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://data.gov.tw/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://data.gov.hk/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://data.gov.in/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://data.gov.za/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://data.gov.ng/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://data.gov.ke/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://data.gov.eg/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://data.gov.il/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://data.gov.tr/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://data.gov.ua/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://data.gov.ru/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://data.gov.cn/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://www.open.gov.cn/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://data.gov.my/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://data.gov.ph/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://data.gov.th/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://data.gov.vn/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://data.gov.id/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://data.gov.pk/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://data.gov.bd/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://data.gov.lk/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://data.gov.ae/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://data.gov.sa/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://data.gov.qa/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://data.gov.om/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://data.gov.kw/", ""),
    DataSource("Globale Meta-Catalogs & Registries", "https://data.gov.bh/", ""),
    # Geospatial & Infrastructure Catalogs
    DataSource("Geospatial & Infrastructure Catalogs", "https://www.geoportal.de/", ""),
    DataSource("Geospatial & Infrastructure Catalogs", "https://geoportal.bayern.de/", ""),
    DataSource("Geospatial & Infrastructure Catalogs", "https://geoportal.nrw/", ""),
    DataSource("Geospatial & Infrastructure Catalogs", "https://www.geoportail.gouv.fr/", ""),
    DataSource("Geospatial & Infrastructure Catalogs", "https://www.ign.fr/", ""),
    DataSource("Geospatial & Infrastructure Catalogs", "https://www.ordnancesurvey.co.uk/", ""),
    DataSource("Geospatial & Infrastructure Catalogs", "https://nationalmap.gov.au/", ""),
    DataSource("Geospatial & Infrastructure Catalogs", "https://www.naturalearthdata.com/", ""),
    DataSource("Geospatial & Infrastructure Catalogs", "https://www.openstreetmap.org/", ""),
    DataSource("Geospatial & Infrastructure Catalogs", "https://www.arcgis.com/", ""),
    DataSource("Geospatial & Infrastructure Catalogs", "https://livingatlas.arcgis.com/", ""),
    DataSource("Geospatial & Infrastructure Catalogs", "https://www.usgs.gov/products/data", ""),
    DataSource("Geospatial & Infrastructure Catalogs", "https://www.noaa.gov/data", ""),
    DataSource("Geospatial & Infrastructure Catalogs", "https://www.esa.int/", ""),
    DataSource("Geospatial & Infrastructure Catalogs", "https://earth.esa.int/", ""),
    DataSource("Geospatial & Infrastructure Catalogs", "https://www.copernicus.eu/", ""),
    DataSource("Geospatial & Infrastructure Catalogs", "https://scihub.copernicus.eu/", ""),
    DataSource("Geospatial & Infrastructure Catalogs", "https://www.earthdata.nasa.gov/", ""),
    DataSource("Geospatial & Infrastructure Catalogs", "https://search.earthdata.nasa.gov/", ""),
    DataSource("Geospatial & Infrastructure Catalogs", "https://www.ncei.noaa.gov/", ""),
    DataSource("Geospatial & Infrastructure Catalogs", "https://www.ngdc.noaa.gov/", ""),
    DataSource("Geospatial & Infrastructure Catalogs", "https://nssdc.gsfc.nasa.gov/", ""),
    # Telecom / Network / Cell / IXP / DC related Catalogs
    DataSource(
        "Telecom / Network / Cell / IXP / DC related Catalogs", "https://www.ixpdb.net/", ""
    ),
    DataSource(
        "Telecom / Network / Cell / IXP / DC related Catalogs", "https://www.caida.org/catalog/", ""
    ),
    DataSource(
        "Telecom / Network / Cell / IXP / DC related Catalogs", "https://www.ripe.net/analyse/", ""
    ),
    DataSource(
        "Telecom / Network / Cell / IXP / DC related Catalogs", "https://www.cidr-report.org/", ""
    ),
    DataSource(
        "Telecom / Network / Cell / IXP / DC related Catalogs", "https://www.potaroo.net/", ""
    ),
    DataSource(
        "Telecom / Network / Cell / IXP / DC related Catalogs", "https://www.apnic.net/", ""
    ),
    DataSource("Telecom / Network / Cell / IXP / DC related Catalogs", "https://www.arin.net/", ""),
    DataSource(
        "Telecom / Network / Cell / IXP / DC related Catalogs", "https://www.lacnic.net/", ""
    ),
    DataSource(
        "Telecom / Network / Cell / IXP / DC related Catalogs", "https://www.afrinic.net/", ""
    ),
    DataSource("Telecom / Network / Cell / IXP / DC related Catalogs", "https://www.iana.org/", ""),
    DataSource(
        "Telecom / Network / Cell / IXP / DC related Catalogs", "https://www.icann.org/", ""
    ),
    DataSource("Telecom / Network / Cell / IXP / DC related Catalogs", "https://www.3gpp.org/", ""),
    DataSource("Telecom / Network / Cell / IXP / DC related Catalogs", "https://www.etsi.org/", ""),
    DataSource(
        "Telecom / Network / Cell / IXP / DC related Catalogs",
        "https://www.postman.com/explore",
        "",
    ),
    # Scientific / HPC / Satellite / Space Catalogs
    DataSource("Scientific / HPC / Satellite / Space Catalogs", "https://www.nersc.gov/", ""),
    DataSource("Scientific / HPC / Satellite / Space Catalogs", "https://www.olcf.ornl.gov/", ""),
    DataSource("Scientific / HPC / Satellite / Space Catalogs", "https://www.alcf.anl.gov/", ""),
    DataSource("Scientific / HPC / Satellite / Space Catalogs", "https://www.tacc.utexas.edu/", ""),
    DataSource("Scientific / HPC / Satellite / Space Catalogs", "https://www.prace-ri.eu/", ""),
    DataSource("Scientific / HPC / Satellite / Space Catalogs", "https://www.hpcwire.com/", ""),
    DataSource(
        "Scientific / HPC / Satellite / Space Catalogs", "https://www.sciencedirect.com/", ""
    ),
    DataSource(
        "Scientific / HPC / Satellite / Space Catalogs", "https://www.nature.com/sdata/", ""
    ),
    DataSource(
        "Scientific / HPC / Satellite / Space Catalogs", "https://www.scientificdata.com/", ""
    ),
    DataSource(
        "Scientific / HPC / Satellite / Space Catalogs", "https://www.kaggle.com/datasets", ""
    ),
    DataSource(
        "Scientific / HPC / Satellite / Space Catalogs",
        "https://www.kaggle.com/datasets?search=satellite",
        "",
    ),
    DataSource(
        "Scientific / HPC / Satellite / Space Catalogs",
        "https://www.kaggle.com/datasets?search=cell+tower",
        "",
    ),
    DataSource(
        "Scientific / HPC / Satellite / Space Catalogs",
        "https://www.kaggle.com/datasets?search=data+center",
        "",
    ),
    # Nationale & Regionale Open-Data-Portale (Auswahl weiterer)
    DataSource(
        "Nationale & Regionale Open-Data-Portale (Auswahl weiterer)",
        "https://data.cityofnewyork.us/",
        "",
    ),
    DataSource(
        "Nationale & Regionale Open-Data-Portale (Auswahl weiterer)", "https://data.lacity.org/", ""
    ),
    DataSource(
        "Nationale & Regionale Open-Data-Portale (Auswahl weiterer)",
        "https://data.cityofchicago.org/",
        "",
    ),
    DataSource(
        "Nationale & Regionale Open-Data-Portale (Auswahl weiterer)",
        "https://data.seattle.gov/",
        "",
    ),
    DataSource(
        "Nationale & Regionale Open-Data-Portale (Auswahl weiterer)",
        "https://data.austintexas.gov/",
        "",
    ),
    DataSource(
        "Nationale & Regionale Open-Data-Portale (Auswahl weiterer)",
        "https://opendata.cityofboston.gov/",
        "",
    ),
    DataSource(
        "Nationale & Regionale Open-Data-Portale (Auswahl weiterer)",
        "https://data.london.gov.uk/",
        "",
    ),
    DataSource(
        "Nationale & Regionale Open-Data-Portale (Auswahl weiterer)", "https://data.paris.fr/", ""
    ),
    DataSource(
        "Nationale & Regionale Open-Data-Portale (Auswahl weiterer)",
        "https://opendata.paris.fr/",
        "",
    ),
    DataSource(
        "Nationale & Regionale Open-Data-Portale (Auswahl weiterer)",
        "https://www.data.gouv.fr/fr/datasets/",
        "",
    ),
    DataSource(
        "Nationale & Regionale Open-Data-Portale (Auswahl weiterer)",
        "https://opendata.berlin.de/",
        "",
    ),
    DataSource(
        "Nationale & Regionale Open-Data-Portale (Auswahl weiterer)",
        "https://opendata.hamburg.de/",
        "",
    ),
    DataSource(
        "Nationale & Regionale Open-Data-Portale (Auswahl weiterer)",
        "https://opendata.muenchen.de/",
        "",
    ),
    DataSource(
        "Nationale & Regionale Open-Data-Portale (Auswahl weiterer)",
        "https://www.opendata.swiss/",
        "",
    ),
    DataSource(
        "Nationale & Regionale Open-Data-Portale (Auswahl weiterer)",
        "https://opendata.admin.ch/",
        "",
    ),
    DataSource(
        "Nationale & Regionale Open-Data-Portale (Auswahl weiterer)",
        "https://www.data.gv.at/katalog/",
        "",
    ),
    DataSource(
        "Nationale & Regionale Open-Data-Portale (Auswahl weiterer)",
        "https://data.statistik.gv.at/",
        "",
    ),
    DataSource(
        "Nationale & Regionale Open-Data-Portale (Auswahl weiterer)",
        "https://www.statistik.at/",
        "",
    ),
    DataSource(
        "Nationale & Regionale Open-Data-Portale (Auswahl weiterer)", "https://www.destatis.de/", ""
    ),
    DataSource(
        "Nationale & Regionale Open-Data-Portale (Auswahl weiterer)", "https://www.insee.fr/", ""
    ),
    DataSource(
        "Nationale & Regionale Open-Data-Portale (Auswahl weiterer)", "https://www.ons.gov.uk/", ""
    ),
    DataSource(
        "Nationale & Regionale Open-Data-Portale (Auswahl weiterer)", "https://www.cbs.nl/", ""
    ),
    DataSource(
        "Nationale & Regionale Open-Data-Portale (Auswahl weiterer)", "https://www.scb.se/", ""
    ),
    DataSource(
        "Nationale & Regionale Open-Data-Portale (Auswahl weiterer)", "https://www.ssb.no/", ""
    ),
    DataSource(
        "Nationale & Regionale Open-Data-Portale (Auswahl weiterer)", "https://www.stat.fi/", ""
    ),
    DataSource(
        "Nationale & Regionale Open-Data-Portale (Auswahl weiterer)", "https://www.dst.dk/", ""
    ),
    DataSource(
        "Nationale & Regionale Open-Data-Portale (Auswahl weiterer)", "https://www.istat.it/", ""
    ),
    DataSource(
        "Nationale & Regionale Open-Data-Portale (Auswahl weiterer)", "https://www.ine.es/", ""
    ),
    DataSource(
        "Nationale & Regionale Open-Data-Portale (Auswahl weiterer)", "https://www.ine.pt/", ""
    ),
    DataSource(
        "Nationale & Regionale Open-Data-Portale (Auswahl weiterer)", "https://www.cso.ie/", ""
    ),
    DataSource(
        "Nationale & Regionale Open-Data-Portale (Auswahl weiterer)",
        "https://www.bfs.admin.ch/",
        "",
    ),
    DataSource(
        "Nationale & Regionale Open-Data-Portale (Auswahl weiterer)",
        "https://www.bfs.admin.ch/bfs/de/home/statistiken.html",
        "",
    ),
    # API-Catalogs & Well-Known Standards
    DataSource(
        "API-Catalogs & Well-Known Standards", "https://datatracker.ietf.org/doc/html/rfc9727", ""
    ),
    DataSource("API-Catalogs & Well-Known Standards", "https://www.openapi.org/", ""),
    DataSource("API-Catalogs & Well-Known Standards", "https://apis.guru/", ""),
    DataSource("API-Catalogs & Well-Known Standards", "https://www.programmableweb.com/", ""),
    DataSource("API-Catalogs & Well-Known Standards", "https://rapidapi.com/", ""),
    DataSource("API-Catalogs & Well-Known Standards", "https://www.api-ninjas.com/", ""),
    DataSource("API-Catalogs & Well-Known Standards", "https://www.abstractapi.com/", ""),
    DataSource("API-Catalogs & Well-Known Standards", "https://www.ip2location.com/", ""),
    DataSource("API-Catalogs & Well-Known Standards", "https://db-ip.com/", ""),
    DataSource("API-Catalogs & Well-Known Standards", "https://ip-api.com/", ""),
    DataSource("API-Catalogs & Well-Known Standards", "https://www.maxmind.com/", ""),
    # Cloud & Commercial Data Catalogs (relevante Open-Teile)
    DataSource(
        "Cloud & Commercial Data Catalogs (relevante Open-Teile)",
        "https://aws.amazon.com/opendata/",
        "",
    ),
    DataSource(
        "Cloud & Commercial Data Catalogs (relevante Open-Teile)",
        "https://azure.microsoft.com/en-us/services/open-datasets/",
        "",
    ),
    DataSource(
        "Cloud & Commercial Data Catalogs (relevante Open-Teile)",
        "https://cloud.google.com/public-datasets",
        "",
    ),
    DataSource(
        "Cloud & Commercial Data Catalogs (relevante Open-Teile)", "https://www.ibm.com/data", ""
    ),
    DataSource(
        "Cloud & Commercial Data Catalogs (relevante Open-Teile)",
        "https://www.oracle.com/big-data/",
        "",
    ),
    DataSource(
        "Cloud & Commercial Data Catalogs (relevante Open-Teile)", "https://www.snowflake.com/", ""
    ),
    DataSource(
        "Cloud & Commercial Data Catalogs (relevante Open-Teile)", "https://www.databricks.com/", ""
    ),
    # Weitere Spezial-Catalogs
    DataSource("Weitere Spezial-Catalogs", "https://www.wri.org/data", ""),
    DataSource("Weitere Spezial-Catalogs", "https://www.worldbank.org/en/about/data", ""),
    DataSource("Weitere Spezial-Catalogs", "https://data.worldbank.org/", ""),
    DataSource("Weitere Spezial-Catalogs", "https://unstats.un.org/", ""),
    DataSource("Weitere Spezial-Catalogs", "https://data.un.org/", ""),
    DataSource("Weitere Spezial-Catalogs", "https://www.oecd.org/data/", ""),
    DataSource("Weitere Spezial-Catalogs", "https://stats.oecd.org/", ""),
    DataSource("Weitere Spezial-Catalogs", "https://ec.europa.eu/eurostat/", ""),
    DataSource("Weitere Spezial-Catalogs", "https://ec.europa.eu/eurostat/data/database", ""),
    DataSource("Weitere Spezial-Catalogs", "https://www.fao.org/faostat/", ""),
    DataSource("Weitere Spezial-Catalogs", "https://www.who.int/data", ""),
    DataSource("Weitere Spezial-Catalogs", "https://www.imf.org/en/Data", ""),
    DataSource("Weitere Spezial-Catalogs", "https://www.bis.org/statistics/", ""),
    # Events & Conferences (Data Center, IXP, HPC, Telecom, Measurement)
    DataSource(
        "Events & Conferences (Data Center, IXP, HPC, Telecom, Measurement)",
        "https://baxtel.com/events/sydney-cloud-datacenter-convention-2026",
        "",
    ),
    DataSource(
        "Events & Conferences (Data Center, IXP, HPC, Telecom, Measurement)",
        "https://www.gdc-conference.com/",
        "",
    ),
    DataSource(
        "Events & Conferences (Data Center, IXP, HPC, Telecom, Measurement)",
        "https://www.techshowfrankfurt.de/",
        "",
    ),
    DataSource(
        "Events & Conferences (Data Center, IXP, HPC, Telecom, Measurement)",
        "https://www.cornelisnetworks.com/company/newsroom/events",
        "",
    ),
    DataSource(
        "Events & Conferences (Data Center, IXP, HPC, Telecom, Measurement)",
        "https://www.isc-hpc.com/",
        "",
    ),
    DataSource(
        "Events & Conferences (Data Center, IXP, HPC, Telecom, Measurement)",
        "https://sc26.supercomputing.org/",
        "",
    ),
    DataSource(
        "Events & Conferences (Data Center, IXP, HPC, Telecom, Measurement)",
        "https://pearc.acm.org/",
        "",
    ),
    DataSource(
        "Events & Conferences (Data Center, IXP, HPC, Telecom, Measurement)",
        "https://www.apricot.net/",
        "",
    ),
    DataSource(
        "Events & Conferences (Data Center, IXP, HPC, Telecom, Measurement)",
        "https://pulse.internetsociety.org/en/events/",
        "",
    ),
    DataSource(
        "Events & Conferences (Data Center, IXP, HPC, Telecom, Measurement)",
        "https://www.itu.int/itu-d/sites/projectumc/",
        "",
    ),
    DataSource(
        "Events & Conferences (Data Center, IXP, HPC, Telecom, Measurement)",
        "https://aiforgood.itu.int/event/build-a-thon-5-0-creating-innovative-agents-in-5g/",
        "",
    ),
    DataSource(
        "Events & Conferences (Data Center, IXP, HPC, Telecom, Measurement)",
        "https://aws.amazon.com/telecom/breaking-barriers/",
        "",
    ),
    DataSource(
        "Events & Conferences (Data Center, IXP, HPC, Telecom, Measurement)",
        "https://www.ocp.org/summit",
        "",
    ),
    DataSource(
        "Events & Conferences (Data Center, IXP, HPC, Telecom, Measurement)",
        "https://www.nanog.org/",
        "",
    ),
    DataSource(
        "Events & Conferences (Data Center, IXP, HPC, Telecom, Measurement)",
        "https://www.ripe.net/participate/meetings/",
        "",
    ),
    DataSource(
        "Events & Conferences (Data Center, IXP, HPC, Telecom, Measurement)",
        "https://www.apnic.net/community/events/",
        "",
    ),
    DataSource(
        "Events & Conferences (Data Center, IXP, HPC, Telecom, Measurement)",
        "https://www.lacnic.net/events/",
        "",
    ),
    DataSource(
        "Events & Conferences (Data Center, IXP, HPC, Telecom, Measurement)",
        "https://www.afrinic.net/events/",
        "",
    ),
    DataSource(
        "Events & Conferences (Data Center, IXP, HPC, Telecom, Measurement)",
        "https://www.arin.net/participate/meetings/",
        "",
    ),
    DataSource(
        "Events & Conferences (Data Center, IXP, HPC, Telecom, Measurement)",
        "https://www.ietf.org/meeting/",
        "",
    ),
    DataSource(
        "Events & Conferences (Data Center, IXP, HPC, Telecom, Measurement)",
        "https://www.gsma.com/events/",
        "",
    ),
    DataSource(
        "Events & Conferences (Data Center, IXP, HPC, Telecom, Measurement)",
        "https://www.tmforum.org/events/",
        "",
    ),
    DataSource(
        "Events & Conferences (Data Center, IXP, HPC, Telecom, Measurement)",
        "https://www.datacloud.com/",
        "",
    ),
    DataSource(
        "Events & Conferences (Data Center, IXP, HPC, Telecom, Measurement)",
        "https://www.datacenterdynamics.com/en/events/",
        "",
    ),
    DataSource(
        "Events & Conferences (Data Center, IXP, HPC, Telecom, Measurement)",
        "https://www.datacenterworld.com/",
        "",
    ),
    DataSource(
        "Events & Conferences (Data Center, IXP, HPC, Telecom, Measurement)",
        "https://www.capacitymedia.com/events",
        "",
    ),
    DataSource(
        "Events & Conferences (Data Center, IXP, HPC, Telecom, Measurement)",
        "https://www.subseaworld.com/",
        "",
    ),
    DataSource(
        "Events & Conferences (Data Center, IXP, HPC, Telecom, Measurement)",
        "https://www.ptc.org/",
        "",
    ),
    # MCP-Server & AI-Agent Connectors (Telecom / Network / BGP / Infrastructure)
    DataSource(
        "MCP-Server & AI-Agent Connectors (Telecom / Network / BGP / Infrastructure)",
        "https://www.simonpainter.com/bgp-lg-mcp",
        "",
    ),
    DataSource(
        "MCP-Server & AI-Agent Connectors (Telecom / Network / BGP / Infrastructure)",
        "https://www.subtonomy.com/",
        "",
    ),
    DataSource(
        "MCP-Server & AI-Agent Connectors (Telecom / Network / BGP / Infrastructure)",
        "https://inform.tmforum.org/",
        "",
    ),
    DataSource(
        "MCP-Server & AI-Agent Connectors (Telecom / Network / BGP / Infrastructure)",
        "https://www.anthropic.com/",
        "",
    ),
    # Zusätzliche API-Endpunkte & SDKs / Connectors
    DataSource(
        "Zusätzliche API-Endpunkte & SDKs / Connectors", "https://apis.io/providers/equinix/", ""
    ),
    DataSource(
        "Zusätzliche API-Endpunkte & SDKs / Connectors",
        "https://docs.equinix.com/api-catalog/smarthandsv1/",
        "",
    ),
    DataSource(
        "Zusätzliche API-Endpunkte & SDKs / Connectors",
        "https://docs.equinix.com/api-catalog/smartviewv2/",
        "",
    ),
    DataSource(
        "Zusätzliche API-Endpunkte & SDKs / Connectors",
        "https://docs.equinix.com/api-catalog/billing/",
        "",
    ),
    DataSource(
        "Zusätzliche API-Endpunkte & SDKs / Connectors",
        "https://registry.terraform.io/modules/equinix/fabric/equinix",
        "",
    ),
    DataSource(
        "Zusätzliche API-Endpunkte & SDKs / Connectors",
        "https://api.routeviews.org/member-area/",
        "",
    ),
    DataSource(
        "Zusätzliche API-Endpunkte & SDKs / Connectors", "https://bgpstream.caida.org/docs/", ""
    ),
    DataSource("Zusätzliche API-Endpunkte & SDKs / Connectors", "https://docs.opencellid.org/", ""),
    DataSource(
        "Zusätzliche API-Endpunkte & SDKs / Connectors", "https://ichnaea.readthedocs.io/", ""
    ),
    DataSource(
        "Zusätzliche API-Endpunkte & SDKs / Connectors", "https://developer.maxmind.com/", ""
    ),
    DataSource(
        "Zusätzliche API-Endpunkte & SDKs / Connectors",
        "https://ipinfo.io/developers/responses",
        "",
    ),
    DataSource("Zusätzliche API-Endpunkte & SDKs / Connectors", "https://ip-api.com/docs/api", ""),
    DataSource("Zusätzliche API-Endpunkte & SDKs / Connectors", "https://db-ip.com/api/doc", ""),
    DataSource(
        "Zusätzliche API-Endpunkte & SDKs / Connectors",
        "https://www.ip2location.com/web-service/ip2location",
        "",
    ),
    DataSource(
        "Zusätzliche API-Endpunkte & SDKs / Connectors", "https://geoip.starlinkisp.net/", ""
    ),
    DataSource(
        "Zusätzliche API-Endpunkte & SDKs / Connectors",
        "https://api.n2yo.com/rest/v1/satellite/",
        "",
    ),
    DataSource(
        "Zusätzliche API-Endpunkte & SDKs / Connectors",
        "https://celestrak.org/NORAD/documentation/",
        "",
    ),
    DataSource(
        "Zusätzliche API-Endpunkte & SDKs / Connectors",
        "https://www.space-track.org/documentation",
        "",
    ),
    DataSource(
        "Zusätzliche API-Endpunkte & SDKs / Connectors",
        "https://nominatim.openstreetmap.org/ui/search.html",
        "",
    ),
    DataSource("Zusätzliche API-Endpunkte & SDKs / Connectors", "https://geocode.maps.co/", ""),
    DataSource("Zusätzliche API-Endpunkte & SDKs / Connectors", "https://api.open-meteo.com/", ""),
    DataSource(
        "Zusätzliche API-Endpunkte & SDKs / Connectors", "https://openweathermap.org/api", ""
    ),
    # Catalogs & Registries (weitere)
    DataSource(
        "Catalogs & Registries (weitere)", "https://rapidapi.com/collection/telecom-apis", ""
    ),
    DataSource("Catalogs & Registries (weitere)", "https://swaggerhub.com/", ""),
    DataSource("Catalogs & Registries (weitere)", "https://www.re3data.org/search", ""),
    DataSource("Catalogs & Registries (weitere)", "https://www.openaire.eu/search/find", ""),
    DataSource(
        "Catalogs & Registries (weitere)",
        "https://zenodo.org/search?page=1&size=20&q=data%20center",
        "",
    ),
    DataSource(
        "Catalogs & Registries (weitere)", "https://figshare.com/search?q=data%20center", ""
    ),
    DataSource(
        "Catalogs & Registries (weitere)",
        "https://www.kaggle.com/datasets?search=infrastructure",
        "",
    ),
    DataSource(
        "Catalogs & Registries (weitere)", "https://huggingface.co/datasets?search=satellite", ""
    ),
    DataSource(
        "Catalogs & Registries (weitere)", "https://registry.opendata.aws/tag/networking/", ""
    ),
    DataSource("Catalogs & Registries (weitere)", "https://registry.opendata.aws/tag/telecom/", ""),
    DataSource("Catalogs & Registries (weitere)", "https://stacindex.org/catalogs", ""),
    DataSource(
        "Catalogs & Registries (weitere)",
        "https://www.earthdata.nasa.gov/engage/open-data-services-and-software",
        "",
    ),
    DataSource(
        "Catalogs & Registries (weitere)",
        "https://www.esa.int/Applications/Observing_the_Earth",
        "",
    ),
    DataSource("Catalogs & Registries (weitere)", "https://scihub.copernicus.eu/dhus/", ""),
    DataSource("Catalogs & Registries (weitere)", "https://www.copernicus.eu/en/access-data", ""),
    DataSource(
        "Catalogs & Registries (weitere)",
        "https://www.ngdc.noaa.gov/stp/satellite/satellitedata.html",
        "",
    ),
    DataSource("Catalogs & Registries (weitere)", "https://www.ncei.noaa.gov/products", ""),
    DataSource(
        "Catalogs & Registries (weitere)", "https://www.usgs.gov/products/data-and-tools", ""
    ),
    DataSource("Catalogs & Registries (weitere)", "https://livingatlas.arcgis.com/en/browse/", ""),
    DataSource("Catalogs & Registries (weitere)", "https://www.geoportal.de/Web/", ""),
    DataSource(
        "Catalogs & Registries (weitere)",
        "https://www.ordnancesurvey.co.uk/business-government/tools-support/open-data",
        "",
    ),
    DataSource(
        "Catalogs & Registries (weitere)", "https://www.naturalearthdata.com/downloads/", ""
    ),
    DataSource("Catalogs & Registries (weitere)", "https://download.geofabrik.de/index.html", ""),
    DataSource("Catalogs & Registries (weitere)", "https://openinframap.org/about", ""),
    DataSource(
        "Catalogs & Registries (weitere)", "https://hifld-geoplatform.hub.arcgis.com/search", ""
    ),
    DataSource("Catalogs & Registries (weitere)", "https://www.itu.int/en/ITU-D/Statistics/", ""),
    DataSource(
        "Catalogs & Registries (weitere)", "https://www.gsma.com/r/mobileconnectivityindex/", ""
    ),
    DataSource("Catalogs & Registries (weitere)", "https://www.gsma.com/mobileeconomy/", ""),
    DataSource("Catalogs & Registries (weitere)", "https://www.oecd.org/sti/broadband/", ""),
    DataSource("Catalogs & Registries (weitere)", "https://data.oecd.org/", ""),
    DataSource(
        "Catalogs & Registries (weitere)",
        "https://ec.europa.eu/eurostat/web/digital-economy-and-society",
        "",
    ),
    DataSource(
        "Catalogs & Registries (weitere)", "https://data.worldbank.org/topic/infrastructure", ""
    ),
    DataSource(
        "Catalogs & Registries (weitere)", "https://unstats.un.org/unsd/methodology/citydata/", ""
    ),
    DataSource("Catalogs & Registries (weitere)", "https://www.wri.org/data/datasets", ""),
    # HPC / Supercomputing & Cluster Catalogs / Events
    DataSource(
        "HPC / Supercomputing & Cluster Catalogs / Events",
        "https://www.top500.org/lists/top500/",
        "",
    ),
    DataSource(
        "HPC / Supercomputing & Cluster Catalogs / Events", "https://www.io500.org/list", ""
    ),
    DataSource(
        "HPC / Supercomputing & Cluster Catalogs / Events", "https://www.nersc.gov/systems/", ""
    ),
    DataSource(
        "HPC / Supercomputing & Cluster Catalogs / Events",
        "https://www.olcf.ornl.gov/olcf-resources/",
        "",
    ),
    DataSource(
        "HPC / Supercomputing & Cluster Catalogs / Events",
        "https://www.alcf.anl.gov/alcf-resources",
        "",
    ),
    DataSource(
        "HPC / Supercomputing & Cluster Catalogs / Events",
        "https://www.tacc.utexas.edu/systems/",
        "",
    ),
    DataSource(
        "HPC / Supercomputing & Cluster Catalogs / Events", "https://www.hpcwire.com/events/", ""
    ),
    DataSource(
        "HPC / Supercomputing & Cluster Catalogs / Events",
        "https://www.isc-hpc.com/events.html",
        "",
    ),
    # Pipeline- & Integration-Repos
    DataSource("Pipeline- & Integration-Repos", "https://github.com/equinix", ""),
    DataSource("Pipeline- & Integration-Repos", "https://github.com/peeringdb", ""),
    DataSource("Pipeline- & Integration-Repos", "https://github.com/bgpkit", ""),
    DataSource(
        "Pipeline- & Integration-Repos", "https://github.com/modelcontextprotocol/servers", ""
    ),
    # Meta-Registries & Open Catalog Platforms
    DataSource("Meta-Registries & Open Catalog Platforms", "https://dateno.io/registry/", ""),
    DataSource("Meta-Registries & Open Catalog Platforms", "https://nada.ihsn.org/", ""),
    DataSource(
        "Meta-Registries & Open Catalog Platforms",
        "https://www.github.com/unitycatalog/unitycatalog",
        "",
    ),
    DataSource(
        "Meta-Registries & Open Catalog Platforms", "https://www.dataharbor.co/agentic/catalog", ""
    ),
    DataSource(
        "Meta-Registries & Open Catalog Platforms", "https://openactive.io/data-catalogs/", ""
    ),
    DataSource(
        "Meta-Registries & Open Catalog Platforms",
        "https://openactive.io/data-catalogs/data-catalog-collection.jsonld",
        "",
    ),
    DataSource(
        "Meta-Registries & Open Catalog Platforms", "https://records.developer.ogc.org/", ""
    ),
    DataSource(
        "Meta-Registries & Open Catalog Platforms",
        "https://ohdsi.github.io/GIS/gaiaCatalog.html",
        "",
    ),
    DataSource("Meta-Registries & Open Catalog Platforms", "https://datahub.io/", ""),
    DataSource("Meta-Registries & Open Catalog Platforms", "https://ckan.org/", ""),
    DataSource("Meta-Registries & Open Catalog Platforms", "https://github.com/ckan/ckan", ""),
    DataSource(
        "Meta-Registries & Open Catalog Platforms", "https://github.com/orgs/ckan/repositories", ""
    ),
    # BGP / Network / Routing Registries & Explorers
    DataSource(
        "BGP / Network / Routing Registries & Explorers", "https://bgproutes.io/as-explorer", ""
    ),
    DataSource(
        "BGP / Network / Routing Registries & Explorers", "https://bgproutes.io/prefix-explorer", ""
    ),
    DataSource(
        "BGP / Network / Routing Registries & Explorers", "https://bgproutes.io/vp-explorer", ""
    ),
    DataSource(
        "BGP / Network / Routing Registries & Explorers", "https://bgproutes.io/ixp-explorer", ""
    ),
    DataSource(
        "BGP / Network / Routing Registries & Explorers", "https://bgproutes.io/irr-explorer", ""
    ),
    DataSource(
        "BGP / Network / Routing Registries & Explorers", "https://www.cidr-report.org/as2.0/", ""
    ),
    DataSource(
        "BGP / Network / Routing Registries & Explorers", "https://www.potaroo.net/tools/asn32/", ""
    ),
    # Geospatial & OGC Catalogs
    DataSource(
        "Geospatial & OGC Catalogs",
        "https://planetarycomputer.microsoft.com/docs/concepts/data-catalog",
        "",
    ),
    # Satellite / Space / Constellation Registries
    DataSource(
        "Satellite / Space / Constellation Registries",
        "https://ftp.funet.fi/pub/files/index/files/Historical/pub/index/files/index/internet-drafts/draft-fraire-spacerg-constellation-registry-00.html",
        "",
    ),
    DataSource("Satellite / Space / Constellation Registries", "https://www.n2yo.com/", ""),
    DataSource(
        "Satellite / Space / Constellation Registries", "https://www.satellitemap.space/", ""
    ),
    DataSource(
        "Satellite / Space / Constellation Registries",
        "https://www.ucsusa.org/resources/satellite-database",
        "",
    ),
    # Telecom / Infrastructure / Open Data Portals (weitere regionale)
    DataSource(
        "Telecom / Infrastructure / Open Data Portals (weitere regionale)",
        "https://data.europa.eu/data/datasets",
        "",
    ),
    DataSource(
        "Telecom / Infrastructure / Open Data Portals (weitere regionale)",
        "https://data.gov.jp/",
        "",
    ),
    # Connectors & Integration Platforms
    DataSource("Connectors & Integration Platforms", "https://github.com/ckan", ""),
    DataSource("Connectors & Integration Platforms", "https://github.com/unitycatalog", ""),
    DataSource(
        "Connectors & Integration Platforms", "https://www.databricks.com/product/unity-catalog", ""
    ),
    DataSource("Connectors & Integration Platforms", "https://aws.amazon.com/glue/", ""),
    DataSource("Connectors & Integration Platforms", "https://cloud.google.com/data-catalog", ""),
    DataSource(
        "Connectors & Integration Platforms",
        "https://azure.microsoft.com/en-us/products/data-catalog/",
        "",
    ),
    DataSource("Connectors & Integration Platforms", "https://www.informatica.com/", ""),
    DataSource("Connectors & Integration Platforms", "https://www.fivetran.com/", ""),
    DataSource("Connectors & Integration Platforms", "https://www.airbyte.com/", ""),
    DataSource("Connectors & Integration Platforms", "https://www.dbt.com/", ""),
    DataSource(
        "Connectors & Integration Platforms",
        "https://www.apache.org/",
        "Kafka, NiFi, Airflow etc.)",
    ),
    DataSource("Connectors & Integration Platforms", "https://nifi.apache.org/", ""),
    DataSource("Connectors & Integration Platforms", "https://airflow.apache.org/", ""),
    DataSource("Connectors & Integration Platforms", "https://kafka.apache.org/", ""),
    # Weitere spezialisierte Catalogs
    DataSource("Weitere spezialisierte Catalogs", "https://www.ckan.org/instances/", ""),
    DataSource("Weitere spezialisierte Catalogs", "https://datahub.io/search", ""),
    # 1. Schnellstart (lokale Installation)
    DataSource("1. Schnellstart (lokale Installation)", "http://localhost:9002", ""),
    DataSource("1. Schnellstart (lokale Installation)", "http://localhost:8080", ""),
    # 7. Nützliche Links
    DataSource("7. Nützliche Links", "https://docs.datahub.com/", ""),
    DataSource("7. Nützliche Links", "https://docs.datahub.com/docs/quickstart", ""),
    DataSource("7. Nützliche Links", "https://github.com/datahub-project/datahub", ""),
    DataSource(
        "7. Nützliche Links", "https://docs.datahub.com/docs/metadata-ingestion/as-a-library", ""
    ),
    DataSource("7. Nützliche Links", "https://docs.datahub.com/docs/api/graphql/overview", ""),
    DataSource("7. Nützliche Links", "https://docs.datahub.com/docs/api/datahub-apis", ""),
)


def categories() -> list[str]:
    """Alle Kategorien des Katalogs in Dokumentationsreihenfolge."""
    seen: list[str] = []
    for src in DATA_SOURCES:
        if src.category not in seen:
            seen.append(src.category)
    return seen


def search(query: str, *, category: str | None = None) -> list[DataSource]:
    """Suche im Katalog nach URL- oder Beschreibungsteilen (case-insensitive).

    Args:
        query: Suchbegriff (z. B. "peeringdb", "atlas", "top500").
        category: Optionale Kategorie-Einschränkung (Teilstring).
    """
    q = query.lower()
    result: list[DataSource] = []
    for src in DATA_SOURCES:
        if category and category.lower() not in src.category.lower():
            continue
        if q in src.url.lower() or q in src.note.lower():
            result.append(src)
    return result


def by_category(category: str) -> list[DataSource]:
    """Alle Quellen einer Kategorie (Teilstring-Match, case-insensitive)."""
    c = category.lower()
    return [s for s in DATA_SOURCES if c in s.category.lower()]


def count() -> int:
    """Anzahl der kuratierten Quellen."""
    return len(DATA_SOURCES)


def main() -> None:
    """CLI: Katalogstatistik und Beispielsuche ausgeben."""
    import json

    cats = categories()
    print(
        json.dumps(
            {
                "total_sources": count(),
                "total_categories": len(cats),
                "categories": {c: len(by_category(c)) for c in cats[:10]},
                "sample_search_peeringdb": [s.url for s in search("peeringdb")[:5]],
            },
            indent=2,
            ensure_ascii=False,
        )
    )


if __name__ == "__main__":
    main()
