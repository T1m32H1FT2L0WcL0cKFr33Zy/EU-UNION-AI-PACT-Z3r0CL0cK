# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Intent-to-Production-Architektur („Idee → KI schreibt Code → fertig.“).

Versionierter semantischer Graph über 8 Schichten (L0–L4, inkl. 2A/2B/2C/2D)
mit Traceability, Impact Analysis und Digital Thread.
"""

from .project_model import Layer, NodeKind, ProjectModel, ProjectNode

__all__ = ["Layer", "NodeKind", "ProjectModel", "ProjectNode"]
