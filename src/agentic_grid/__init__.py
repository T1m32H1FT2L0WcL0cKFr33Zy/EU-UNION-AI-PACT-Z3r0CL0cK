# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Agentic Execution Grid.

A control plane that indexes, deploys, tests and heals the open-source agent /
browser / workspace / deployment / observability tools catalogued in the
"Agentic Assistent - Deployment via Chat Assistent" research file.

Everything the grid claims is backed by a recorded command, exit code and
output (see ``agentic_grid.evidence``). No fixture data is ever synthesised.
"""

from agentic_grid.registry import Check, Registry, Tool, load_registry

GRID_SIZE = 111

__all__ = ["GRID_SIZE", "Check", "Registry", "Tool", "load_registry"]
