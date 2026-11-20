#!/usr/bin/env bash
# Shid app-ka: ./start.sh  →  http://localhost:8080
cd "$(dirname "$0")" || exit 1
exec python3 -m http.server 8080 --bind 0.0.0.0
