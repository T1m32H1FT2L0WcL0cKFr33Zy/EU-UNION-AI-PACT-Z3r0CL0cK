#!/usr/bin/env bash
# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
set -Eeuo pipefail

# AI Skill Fabric installer for EndeavourOS / Arch Linux.
# Usage: sudo bash deploy/install.sh

if [[ $EUID -ne 0 ]]; then
    echo "ERROR: Run with sudo"
    exit 1
fi

APP="ai-skill-fabric"
VERSION="1.0.0"
ROOT="/opt/$APP"
DATA="/var/lib/$APP"
CONF="/etc/$APP"
USER_NAME="$APP"
GROUP_NAME="$APP"

HOST="${AI_SKILL_FABRIC_HOST:-127.0.0.1}"
PORT="${AI_SKILL_FABRIC_PORT:-8787}"
BASE_VARIANTS="${BASE_VARIANTS:-10000000}"
PROCESSING_STAGES="${PROCESSING_STAGES:-3}"
MASTER_CONFIGS="${MASTER_CONFIGS:-6}"

echo "Installing AI Skill Fabric $VERSION..."

pacman -Syu --needed --noconfirm python curl jq openssl sqlite nfs-utils || true

getent group "$GROUP_NAME" >/dev/null 2>&1 || groupadd --system "$GROUP_NAME"
id "$USER_NAME" >/dev/null 2>&1 || useradd --system --gid "$GROUP_NAME" --home-dir "$DATA" --create-home --shell /usr/bin/nologin "$USER_NAME"

mkdir -p "$ROOT/app" "$DATA/database" "$DATA/skills/candidates" "$DATA/skills/validated" "$DATA/plans/master" "$DATA/pipelines/artifacts" "$DATA/registry" "$DATA/logs/audit" "$CONF"
chmod 0755 "$ROOT"
chmod 0750 "$DATA" "$CONF"

API_TOKEN="$(openssl rand -hex 32)"
cat > "$CONF/environment" <<EOF
AI_SKILL_FABRIC_VERSION=$VERSION
AI_SKILL_FABRIC_HOST=$HOST
AI_SKILL_FABRIC_PORT=$PORT
AI_SKILL_FABRIC_API_TOKEN=$API_TOKEN
BASE_VARIANTS=$BASE_VARIANTS
PROCESSING_STAGES=$PROCESSING_STAGES
MASTER_CONFIGS=$MASTER_CONFIGS
EOF
chmod 0640 "$CONF/environment"

cp -r src/ai_skill_fabric "$ROOT/app/"
cat > "$ROOT/app/run_server.py" <<'PYEOF'
import sys
sys.path.insert(0, "/opt/ai-skill-fabric/app")
from ai_skill_fabric.server import main
if __name__ == "__main__":
    main()
PYEOF
chmod 0755 "$ROOT/app/run_server.py"

cat > "/usr/local/bin/skillctl" <<'PYEOF'
#!/usr/bin/env python3
import sys
sys.path.insert(0, "/opt/ai-skill-fabric/app")
from ai_skill_fabric.cli import main
sys.exit(main())
PYEOF
chmod 0755 /usr/local/bin/skillctl

cat > "/etc/systemd/system/$APP.service" <<EOF
[Unit]
Description=AI Skill Fabric Network Pipeline
After=network-online.target

[Service]
Type=simple
User=$USER_NAME
Group=$GROUP_NAME
EnvironmentFile=$CONF/environment
WorkingDirectory=$ROOT
ExecStart=/usr/bin/python3 $ROOT/app/run_server.py
Restart=on-failure
RestartSec=3
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ProtectHome=true
ProtectKernelTunables=true
ProtectKernelModules=true
ProtectControlGroups=true
RestrictSUIDSGID=true
LockPersonality=true
RestrictAddressFamilies=AF_UNIX AF_INET AF_INET6
ReadWritePaths=$DATA

[Install]
WantedBy=multi-user.target
EOF

chown -R "$USER_NAME:$GROUP_NAME" "$ROOT" "$DATA"
chown root:"$GROUP_NAME" "$CONF/environment"
chmod 0640 "$CONF/environment"

systemctl daemon-reload
systemctl enable --now "$APP.service"

echo "Installed. API token in $CONF/environment"
echo "Health: curl http://$HOST:$PORT/health"
