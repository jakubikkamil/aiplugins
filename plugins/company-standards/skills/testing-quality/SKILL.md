---
name: testing-quality
description: What "finished" means for a company app - required unit and browser tests, the npm run check standards gate, and how to verify each user role works. Use whenever finishing a feature or an app, fixing a bug, before telling the user something works, or when a check or test fails.
---

# Testing and the definition of done

Nothing is "done" because the code looks right. It is done when it was **run and checked**.
Citizen developers can't review code, so the tests and `npm run check` are what protect them.

## The gate: `npm run check`
Runs `scripts/check-standards.sh`:
1. required files exist
2. no secrets
3. every page, route and action checks the user
4. no unsafe patterns (browser storage for data, raw HTML, raw SQL, eval, debug logging)
5. lint (including accessibility), types, unit tests
6. dependency audit
7. production build

It must end with `ALL STANDARDS CHECKS PASSED`. If it fails, read the named log in `/tmp/check-*.log`,
fix the cause (never weaken the check, delete tests or add ignore comments), and run it again.

## Tests to write
| What | Where | Required |
|---|---|---|
| Business rules: calculations, validation schemas, permission helpers, date and limit logic | `tests/unit/*.test.ts` (Vitest) | One test file per rule-heavy module. Pure functions: move logic out of pages into `src/lib/` so it can be tested. |
| Each role's main journey: sign in as the persona, do the main task, check that forbidden things are refused | `tests/e2e/*.spec.ts` (Playwright) | One spec per main feature. Pattern: `app-stack/references/patterns.md` §6 |
| Server-side validation: the form submitted with browser checks switched off is still rejected | e2e | For every form |

Run the browser tests when possible: `npx playwright install chromium && npm run test:e2e`.
If the environment cannot download browsers, say so in the handover. Never claim browser tests passed when
they did not run.

## Manual check before handover
Start `npm run dev` and, for **each test persona** (employee, manager, admin):
- sign in, complete the main task, and confirm the result is shown;
- try something this role must not do (open a manager URL as employee) and confirm "No access";
- try bad input (empty, too long, negative) and confirm a friendly message.

## Bugs
When the user reports a problem: first write a test that fails because of it, then fix it, then run
`npm run check`. Tell the user what was wrong in one plain sentence.

## Done when
- [ ] `npm run check` → `ALL STANDARDS CHECKS PASSED` (output actually seen, in this session)
- [ ] Unit tests cover the business rules; e2e specs cover each role's main journey
- [ ] Manual check done for every persona
- [ ] Anything that could not be run is stated honestly in the handover
