#!/usr/bin/env bash
# Company standards gate. The app is NOT done until this prints "ALL STANDARDS CHECKS PASSED".
# Run with: npm run check
# CHECK_TEMPLATE=1 allows the untouched template placeholders (used only by the standards repo CI).
set -uo pipefail
cd "$(dirname "$0")/.."

failures=()
pass() { printf '  \033[32m✔\033[0m %s\n' "$1"; }
fail() { printf '  \033[31m✘\033[0m %s\n' "$1"; failures+=("$1"); }
section() { printf '\n\033[1m%s\033[0m\n' "$1"; }

SRC_FILES=$(find src -type f \( -name '*.ts' -o -name '*.tsx' \))

section "1. Required files"
for f in AGENTS.md SPEC.md README.md Dockerfile app.yaml .env.example package-lock.json src/lib/auth.ts src/proxy.ts; do
  [[ -f "$f" ]] && pass "$f exists" || fail "$f is missing"
done
if [[ "${CHECK_TEMPLATE:-}" != "1" ]]; then
  grep -q '<!-- template -->' SPEC.md 2>/dev/null && fail "SPEC.md still contains the template placeholder: describe the app"
  grep -qE '^name: *company-app' app.yaml && fail "app.yaml: set 'name' to the app's short kebab-case name"
  grep -q '"name": "company-app"' package.json && fail "package.json: set 'name' to the app's short kebab-case name"
fi

section "2. No secrets in the code"
if git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  tracked_env=$(git ls-files | grep -E '(^|/)\.env' | grep -v '\.env\.example$' || true)
  [[ -z "$tracked_env" ]] && pass "no .env files committed" || fail "committed env files: $tracked_env"
fi
secret_hits=$(grep -rnIE \
  -e '-----BEGIN [A-Z ]*PRIVATE KEY-----' \
  -e 'AKIA[0-9A-Z]{16}' \
  -e '(ghp|gho|ghs|github_pat)_[A-Za-z0-9_]{20,}' \
  -e 'sk-[A-Za-z0-9_-]{20,}' \
  -e 'xox[abpr]-[A-Za-z0-9-]{10,}' \
  -e 'postgres(ql)?://[^:/ ]+:[^@/ ]{3,}@' \
  -e '(secret|password|passwd|token|api[_-]?key|client[_-]?secret)["'"'"']?\s*[:=]\s*["'"'"'][A-Za-z0-9/+_.~-]{16,}["'"'"']' \
  --exclude-dir=node_modules --exclude-dir=.next --exclude-dir=.data --exclude-dir=.git \
  --exclude=package-lock.json --exclude=check-standards.sh . || true)
[[ -z "$secret_hits" ]] && pass "no secret patterns found" || fail "possible secrets in code:
$secret_hits"

section "3. Sign-in and permissions enforced"
unguarded=()
while IFS= read -r f; do
  [[ -z "$f" ]] && continue
  grep -qE 'requireUser\(|requireRole\(|[Pp]ublic by design' "$f" || unguarded+=("$f")
done < <(find src/app \( -name 'page.tsx' -o -name 'route.ts' \) -type f; grep -rlE "^['\"]use server['\"]" src || true)
[[ ${#unguarded[@]} -eq 0 ]] && pass "every page, route and server action checks the user" \
  || fail "these files do not call requireUser()/requireRole(): ${unguarded[*]}"
grep -q 'getSessionCookie' src/proxy.ts && pass "sign-in redirect (src/proxy.ts) in place" || fail "src/proxy.ts no longer redirects signed-out people"

section "4. Safe coding rules"
check_absent() { # pattern message
  local hits; hits=$(grep -nE "$1" $SRC_FILES || true)
  [[ -z "$hits" ]] && pass "$2" || fail "$2. Found:
$hits"
}
check_absent 'localStorage|sessionStorage|indexedDB' "business data is not stored in the browser"
check_absent 'dangerouslySetInnerHTML' "no raw HTML injection"
check_absent 'sql\.raw\(|\.unsafe\(' "no raw SQL string building"
check_absent '\beval\(|new Function\(' "no eval"
check_absent 'console\.(log|info|debug)\(' "no debug logging (it can leak personal data)"

section "5. Lint, types, tests"
npm run --silent lint >/tmp/check-lint.log 2>&1 && pass "lint" || fail "lint (see /tmp/check-lint.log)"
npm run --silent typecheck >/tmp/check-types.log 2>&1 && pass "typecheck" || fail "typecheck (see /tmp/check-types.log)"
npm run --silent test >/tmp/check-test.log 2>&1 && pass "unit tests" || fail "unit tests (see /tmp/check-test.log)"
test_count=$(find tests/unit -name '*.test.ts' | wc -l | tr -d ' ')
[[ "$test_count" -ge 1 ]] && pass "$test_count unit test file(s)" || fail "no unit tests in tests/unit"

section "6. Dependencies"
if npm audit --omit=dev --audit-level=high >/tmp/check-audit.log 2>&1; then
  pass "no high/critical vulnerabilities"
elif grep -qiE 'ENOTFOUND|ECONNREFUSED|EAI_AGAIN|network' /tmp/check-audit.log; then
  pass "audit skipped (offline). CI runs it again"
else
  fail "vulnerable dependencies (see /tmp/check-audit.log; try npm audit fix)"
fi

section "7. Production build"
npm run --silent build >/tmp/check-build.log 2>&1 && pass "next build" || fail "build (see /tmp/check-build.log)"

echo
if [[ ${#failures[@]} -eq 0 ]]; then
  printf '\033[32mALL STANDARDS CHECKS PASSED\033[0m\n'
else
  printf '\033[31m%d STANDARDS CHECK(S) FAILED\033[0m. Fix them before telling the user the app is ready.\n' "${#failures[@]}"
  exit 1
fi
