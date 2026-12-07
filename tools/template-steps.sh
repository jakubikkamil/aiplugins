#!/usr/bin/env bash
# Steps shared by tools/test-template.sh (Docker) and CI: template-steps.sh <template-dir> <example-dir>
set -euo pipefail
SRC="$1"; EX="$2"; WORK="$(mktemp -d)/app"

echo "== 1. Untouched template passes the standards gate"
cp -R "$SRC" "$WORK"; cd "$WORK"
npm ci --no-fund --no-audit
CHECK_TEMPLATE=1 npm run check

echo "== 2. Template + example feature (patterns.md) passes the gate"
sed -i.bak 's/import { boolean, index, jsonb, pgTable, text, timestamp }/import { boolean, date, index, integer, jsonb, pgTable, text, timestamp }/' src/db/schema.ts
rm src/db/schema.ts.bak
cat "$EX/schema-addition.ts" >> src/db/schema.ts
cp -R "$EX/src/app/." src/app/
cp "$EX"/tests/e2e/*.spec.ts tests/e2e/
npx drizzle-kit generate --name example
CHECK_TEMPLATE=1 npm run check

echo "== 3. Browser tests (sign-in, roles, validation, export)"
npx playwright test --reporter=line
