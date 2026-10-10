# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Universeller Orchestrierer fuer regulierte Datenstroeme.

Liest den Architektur-Katalog (``catalog/architecture_catalog.yaml``) als
Single Source of Truth und erzeugt daraus auditierbare, kryptografisch
abgesicherte Datenstroeme entlang der Sechs-Schichten-Kette:

    Connection -> Connectivity -> Validation -> Production ID
    -> Archive & Registry -> MCP-Exposition

Sicherheitsprofil: lokal und nicht-destruktiv. Externe Endpunkte werden
deklariert, aber nicht automatisch aufgerufen; Secrets werden nur als
Referenzen (``env:NAME``) gehalten und niemals serialisiert.
"""

from .catalog import ArchitectureCatalog, CatalogError, DataStream, load_catalog
from .orchestrator import PipelineOrchestrator, RunReport

__all__ = [
    "ArchitectureCatalog",
    "CatalogError",
    "DataStream",
    "PipelineOrchestrator",
    "RunReport",
    "load_catalog",
]
