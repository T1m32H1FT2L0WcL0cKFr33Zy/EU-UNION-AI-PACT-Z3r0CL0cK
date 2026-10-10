# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Tinkerbell provisioning function-proof tool.

Generates and validates the Tinkerbell artifacts (hardware definition,
iPXE/rufio workflow templates, docker-compose stack, Rufio Machine CR)
derived from the Gemini chat log, dry-runs the ``tink`` CLI commands and
produces a PROOF.md / proof.json evidence report.
"""

from tinkerbell_proof.models import BmcConfig, HardwareSpec, ImageSpec, NetworkConfig

__all__ = ["BmcConfig", "HardwareSpec", "ImageSpec", "NetworkConfig"]
