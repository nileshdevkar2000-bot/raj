#!/bin/bash
set -euo pipefail
BASE="${1:-http://127.0.0.1:8765}"
WEB="${2:-http://127.0.0.1:8787}"
echo "Checking offline core..."
curl -fsS "$BASE/health"
echo
echo "Checking indexed corpus..."
curl -fsS "$BASE/demo-stats"
echo
echo "Checking evidence search..."
curl -fsS "$BASE/search?q=deviation%20OOS%20CAPA"
echo
echo "Checking website agent endpoint..."
curl -fsS -X POST "$WEB/api/agent" -H 'Content-Type: application/json' -d '{"message":"deviation OOS CAPA","department":"QA","role":"QA"}'
echo
echo "Smoke checks complete."
