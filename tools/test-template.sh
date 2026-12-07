#!/usr/bin/env bash
# Proves the app template works: installs it in a throwaway Docker container (nothing is installed on
# this machine), adds the documented example feature (tests/template-example), then runs the
# standards gate and the browser tests. CI runs the same steps (.github/workflows/validate.yml).
#
#   tools/test-template.sh
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TEMPLATE="$ROOT/plugins/company-standards/skills/app-stack/assets/template"
EXAMPLE="$ROOT/tests/template-example"
PLAYWRIGHT_VERSION="$(sed -nE 's/.*"@playwright\/test": "\^?([0-9.]+)".*/\1/p' "$TEMPLATE/package.json")"

docker run --rm --ipc=host \
  -v "$TEMPLATE":/src:ro -v "$EXAMPLE":/ex:ro -v "$ROOT/tools":/tools:ro \
  "mcr.microsoft.com/playwright:v${PLAYWRIGHT_VERSION}-noble" \
  bash /tools/template-steps.sh /src /ex
