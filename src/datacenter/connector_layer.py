# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
""":mod:`datacenter.connector_layer` — Connector-Layer der realen Internet-Infrastruktur.

Schicht 1 des Schichtenmodells: Logische Abbildung der realen Welt als
adressierbare Objekte. Verbindungen zwischen Data Centers, IBXs, IXPs,
Internet-Knoten, digitalen Masten, Telemetrie-Empfängern, Satellite-Links
und HPC-Clustern werden als erstklassige Objekte modelliert.

Jeder physische Steckplatz und Port (Schicht 0, Bare-Metal) kann sowohl
isoliert als auch in Cross-Verbindungen genutzt werden.
"""

from __future__ import annotations

import hashlib
import json
from dataclasses import dataclass, field
from enum import Enum
from typing import Any


class NodeType(str, Enum):
    """Typen der Infrastruktur-Knoten im Connector-Layer."""

    DATA_CENTER = "data_center"
    IBX = "ibx"  # Equinix Internet Exchange
    IXP = "ixp"  # Internet Exchange Point
    INTERNET_NODE = "internet_node"
    CELL_TOWER = "cell_tower"
    TELEMETRY_PROBE = "telemetry_probe"
    SATELLITE_GROUND_STATION = "satellite_ground_station"
    SATELLITE = "satellite"
    HPC_CLUSTER = "hpc_cluster"
    SUBSEA_CABLE = "subsea_cable"
    CABLE_LANDING_STATION = "cable_landing_station"


class ConnectorKind(str, Enum):
    """Arten der Verbindungen zwischen Knoten."""

    CROSS_CONNECT = "cross_connect"  # physischer Cross-Connect im IBX/DC
    PEERING = "peering"  # IXP-Peering
    BACKHAUL = "backhaul"  # Mast-/Tower-Backhaul
    SATELLITE_LINK = "satellite_link"  # Satellite-Ground-Station-Link
    SUBSEA_LINK = "subsea_link"  # Unterseekabel
    INTERCONNECT = "interconnect"  # HPC-Cluster-Interconnection
    FIBER = "fiber"  # Terrestrial Fiber


class PortState(str, Enum):
    """Zustand eines physischen Ports/Steckplatzes (Schicht 0)."""

    INVENTARIZED = "inventarized"  # inventarisiert, noch nicht belegt
    ISOLATED = "isolated"  # isoliert genutzt
    CROSS_CONNECTED = "cross_connected"  # in Cross-Verbindung
    FAULT = "fault"  # Störung


@dataclass
class Port:
    """Ein adressierbarer physischer Port oder Steckplatz (Schicht 0)."""

    port_id: str
    node_id: str
    kind: str  # z. B. "sfp28", "qsfp28", "pcie_slot", "bmc"
    state: PortState = PortState.INVENTARIZED
    speed_gbps: float = 0.0


@dataclass
class InfrastructureNode:
    """Ein Knoten der realen Infrastruktur (Data Center, IXP, Mast, ...)."""

    node_id: str
    node_type: NodeType
    name: str
    location: str = ""  # z. B. "Frankfurt, DE"
    coordinates: tuple[float, float] | None = None  # (lat, lon)
    ports: list[Port] = field(default_factory=list)
    attributes: dict[str, Any] = field(default_factory=dict)

    def add_port(self, port: Port) -> None:
        """Port diesem Knoten zuordnen."""
        port.node_id = self.node_id
        self.ports.append(port)

    def to_dict(self) -> dict[str, Any]:
        """Serialisierung für die virtuelle Datenbank."""
        return {
            "node_id": self.node_id,
            "node_type": self.node_type.value,
            "name": self.name,
            "location": self.location,
            "coordinates": self.coordinates,
            "ports": [
                {
                    "port_id": p.port_id,
                    "kind": p.kind,
                    "state": p.state.value,
                    "speed_gbps": p.speed_gbps,
                }
                for p in self.ports
            ],
            "attributes": self.attributes,
        }


@dataclass
class Connector:
    """Eine Verbindung zwischen zwei Knoten (Cross-Connect, Peering, ...)."""

    connector_id: str
    kind: ConnectorKind
    source_id: str
    target_id: str
    bandwidth_gbps: float = 0.0
    isolated: bool = False  # True = isoliert, False = Cross-Verbindung
    attributes: dict[str, Any] = field(default_factory=dict)

    def fingerprint(self) -> str:
        """Stabile Finger-Print-Hash über die Verbindung (Provenance)."""
        canonical = json.dumps(
            {
                "kind": self.kind.value,
                "source": min(self.source_id, self.target_id),
                "target": max(self.source_id, self.target_id),
                "bandwidth_gbps": self.bandwidth_gbps,
            },
            sort_keys=True,
            ensure_ascii=False,
        )
        return hashlib.sha256(canonical.encode("utf-8")).hexdigest()[:16]


class ConnectorLayer:
    """Schicht 1: Logische Abbildung der realen Welt als Graph.

    Knoten (InfrastructureNode) und Verbindungen (Connector) bilden einen
    Graphen, der die tatsächliche Topologie und den Zustand der
    Internet-Infrastruktur kennt, nachweist und aktiv nutzen kann.
    """

    def __init__(self) -> None:
        self._nodes: dict[str, InfrastructureNode] = {}
        self._connectors: dict[str, Connector] = {}

    def add_node(self, node: InfrastructureNode) -> None:
        """Knoten in den Connector-Layer aufnehmen."""
        self._nodes[node.node_id] = node

    def add_connector(self, connector: Connector) -> None:
        """Verbindung aufnehmen; Existenz beider Endpunkte wird geprüft."""
        for endpoint in (connector.source_id, connector.target_id):
            if endpoint not in self._nodes:
                raise KeyError(f"Unbekannter Knoten: {endpoint}")
        self._connectors[connector.connector_id] = connector

    def node(self, node_id: str) -> InfrastructureNode:
        """Knoten nach ID abrufen."""
        return self._nodes[node_id]

    def neighbors(self, node_id: str) -> list[InfrastructureNode]:
        """Alle direkt verbundenen Nachbarknoten."""
        ids: set[str] = set()
        for c in self._connectors.values():
            if c.source_id == node_id:
                ids.add(c.target_id)
            elif c.target_id == node_id:
                ids.add(c.source_id)
        return [self._nodes[i] for i in sorted(ids)]

    def paths_between(self, start_id: str, end_id: str, max_hops: int = 6) -> list[list[str]]:
        """Alle Pfade zwischen zwei Knoten (BFS, begrenzt auf max_hops)."""
        if start_id not in self._nodes or end_id not in self._nodes:
            return []
        found: list[list[str]] = []
        stack: list[tuple[str, list[str]]] = [(start_id, [start_id])]
        while stack:
            current, path = stack.pop()
            if len(path) > max_hops:
                continue
            if current == end_id:
                found.append(path)
                continue
            for neighbor in self.neighbors(current):
                if neighbor.node_id not in path:
                    stack.append((neighbor.node_id, path + [neighbor.node_id]))
        return found

    def cross_connects(self) -> list[Connector]:
        """Alle Cross-Verbindungen (nicht isoliert)."""
        return [c for c in self._connectors.values() if not c.isolated]

    def stats(self) -> dict[str, Any]:
        """Statistik des Connector-Layers."""
        by_type: dict[str, int] = {}
        for n in self._nodes.values():
            by_type[n.node_type.value] = by_type.get(n.node_type.value, 0) + 1
        by_kind: dict[str, int] = {}
        for c in self._connectors.values():
            by_kind[c.kind.value] = by_kind.get(c.kind.value, 0) + 1
        return {
            "nodes": len(self._nodes),
            "connectors": len(self._connectors),
            "cross_connects": len(self.cross_connects()),
            "nodes_by_type": by_type,
            "connectors_by_kind": by_kind,
        }


def main() -> None:
    """CLI: Beispiel-Topologie (Frankfurt IBX) aufbauen und Statistik ausgeben."""
    import json as _json

    layer = ConnectorLayer()
    ibx = InfrastructureNode(
        node_id="ibx-fra1",
        node_type=NodeType.IBX,
        name="Equinix IBX Frankfurt 1",
        location="Frankfurt, DE",
        coordinates=(50.1109, 8.6821),
    )
    ibx.add_port(Port("fra1-port-01", "ibx-fra1", "qsfp28", PortState.CROSS_CONNECTED, 100.0))
    dc1 = InfrastructureNode(
        node_id="dc-fra-hyperscale",
        node_type=NodeType.DATA_CENTER,
        name="Hyperscale DC Frankfurt",
        location="Frankfurt, DE",
    )
    ixp = InfrastructureNode(
        node_id="ixp-de-cix",
        node_type=NodeType.IXP,
        name="DE-CIX",
        location="Frankfurt, DE",
    )
    tower = InfrastructureNode(
        node_id="tower-fra-001",
        node_type=NodeType.CELL_TOWER,
        name="Cell Tower Frankfurt 001",
        location="Frankfurt, DE",
    )
    hpc = InfrastructureNode(
        node_id="hpc-juelich",
        node_type=NodeType.HPC_CLUSTER,
        name="Jülich HPC Cluster",
        location="Jülich, DE",
    )
    for node in (ibx, dc1, ixp, tower, hpc):
        layer.add_node(node)

    layer.add_connector(
        Connector("cc-001", ConnectorKind.CROSS_CONNECT, "ibx-fra1", "dc-fra-hyperscale", 100.0)
    )
    layer.add_connector(Connector("cc-002", ConnectorKind.PEERING, "ibx-fra1", "ixp-de-cix", 400.0))
    layer.add_connector(
        Connector("cc-003", ConnectorKind.BACKHAUL, "tower-fra-001", "ibx-fra1", 10.0)
    )
    layer.add_connector(
        Connector("cc-004", ConnectorKind.INTERCONNECT, "hpc-juelich", "dc-fra-hyperscale", 200.0)
    )

    print(
        _json.dumps(
            {
                "stats": layer.stats(),
                "paths_hpc_to_ixp": layer.paths_between("hpc-juelich", "ixp-de-cix"),
                "connector_fingerprints": [c.fingerprint() for c in layer._connectors.values()],
            },
            indent=2,
            ensure_ascii=False,
        )
    )


if __name__ == "__main__":
    main()
