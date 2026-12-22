#!/usr/bin/env bash
set -euo pipefail

free -g
if [[ $(free -g | awk '/^Mem:/ {print $7}') -lt 8 ]]; then
  echo 'Need 8 GiB available memory before starting kryv-heavy.' >&2
  exit 75
fi

exec "$HOME/.local/bin/kryv-heavy" --memory-mib 6144 -- "$@"
