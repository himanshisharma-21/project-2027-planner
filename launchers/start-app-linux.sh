#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
if command -v python3 >/dev/null 2>&1; then
  python3 launch_desktop.py
elif command -v python >/dev/null 2>&1; then
  python launch_desktop.py
else
  xdg-open "../index.html" 2>/dev/null || open "../index.html"
fi
