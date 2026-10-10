# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""``python -m tinkerbell_proof`` entry point."""

import sys

from tinkerbell_proof.cli import main

if __name__ == "__main__":
    sys.exit(main())
