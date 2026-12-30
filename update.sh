#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

git pull --ff-only
node build.mjs

if [[ "${1:-}" == "--serve" ]]; then
  node build.mjs --serve
fi
