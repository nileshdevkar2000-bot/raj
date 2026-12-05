#!/bin/bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
CORE="$ROOT/offline-core"
cleanup(){
  [[ -n "${CORE_PID:-}" ]] && kill "$CORE_PID" 2>/dev/null || true
}
trap cleanup EXIT INT TERM
cd "$CORE"
if ! python3 -c 'import sys; assert sys.version_info >= (3,10)' 2>/dev/null; then
  echo "Python 3.10 or newer is required. Install Python, then run this file again."
  read -r -p "Press Return to close..."
  exit 1
fi
PYTHONPATH="$CORE" python3 -m neo_core.server &
CORE_PID=$!
sleep 1
cd "$ROOT"
echo "NEO local website: http://127.0.0.1:8787"
echo "NEO evidence API:   http://127.0.0.1:8765"
echo "Both services are loopback-only. Keep this window open while using NEO."
node server/server.js
