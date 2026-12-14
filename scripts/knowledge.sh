#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
cli=$(command -v graphify)
python=$(sed -n '1s/^#!//p' "$cli")
exec "$python" scripts/knowledge.py "$@"
