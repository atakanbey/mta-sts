#!/usr/bin/env bash
# Install ServerBox agent as a systemd service
# Usage: sudo PORT=9090 API_KEY=mysecret bash install.sh
set -euo pipefail

PORT="${PORT:-9090}"
API_KEY="${API_KEY:-}"
INSTALL_DIR="/opt/serverbox-agent"
SVC="serverbox-agent"

if [[ $EUID -ne 0 ]]; then
  echo "Run as root: sudo bash install.sh"
  exit 1
fi

echo "==> Installing dependencies"
python3 -m pip install psutil --quiet

echo "==> Copying agent"
mkdir -p "$INSTALL_DIR"
cp "$(dirname "$0")/stats_agent.py" "$INSTALL_DIR/"
chmod 755 "$INSTALL_DIR/stats_agent.py"

KEY_ARG=""
[[ -n "$API_KEY" ]] && KEY_ARG="--api-key $API_KEY"

cat > "/etc/systemd/system/${SVC}.service" <<EOF
[Unit]
Description=ServerBox Stats Agent
After=network.target

[Service]
Type=simple
User=nobody
ExecStart=/usr/bin/python3 $INSTALL_DIR/stats_agent.py --port $PORT $KEY_ARG
Restart=always
RestartSec=5
NoNewPrivileges=yes

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
systemctl enable "$SVC"
systemctl restart "$SVC"

echo "==> Done! Agent running on port $PORT"
echo "==> Status: systemctl status $SVC"
