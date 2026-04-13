#!/usr/bin/env bash

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"

ACTION="${1:-start}"
if [[ $# -gt 0 ]]; then
  shift
fi

cd "${REPO_DIR}/apps/backend"
exec bash ./scripts/local-stack.sh "${ACTION}" "$@"
