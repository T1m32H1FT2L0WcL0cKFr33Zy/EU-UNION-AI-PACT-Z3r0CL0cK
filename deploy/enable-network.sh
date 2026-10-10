#!/usr/bin/env bash
# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
set -Eeuo pipefail
sed -i 's/^AI_SKILL_FABRIC_HOST=.*/AI_SKILL_FABRIC_HOST=0.0.0.0/' /etc/ai-skill-fabric/environment
systemctl restart ai-skill-fabric
echo "Network listening enabled on 0.0.0.0:8787. Restrict TCP/8787 with your firewall."
