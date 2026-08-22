#!/usr/bin/env bash
set -Eeuo pipefail
sed -i 's/^AI_SKILL_FABRIC_HOST=.*/AI_SKILL_FABRIC_HOST=0.0.0.0/' /etc/ai-skill-fabric/environment
systemctl restart ai-skill-fabric
echo "Network listening enabled on 0.0.0.0:8787. Restrict TCP/8787 with your firewall."
