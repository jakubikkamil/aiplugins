---
name: change-app
description: Safely change, extend or fix an existing company app for a non-developer - new fields, screens, roles, rules, wording or bug fixes - keeping it within company standards. Use when someone asks to add, change, remove or fix something in an app that has SPEC.md and AGENTS.md (an app built from the company template), or reports that something in their app does not work.
---

# Change an existing app

## First, orient yourself
1. Read `SPEC.md` and `AGENTS.md` in the app folder. If they are missing, this is not a standards-based app:
   tell the user plainly and suggest rebuilding with the `build-app` skill instead of patching it.
2. Run `npm install` if needed, then `npm run check` **before** changing anything. If it already fails, tell the user
   ("The app had a problem before my change; I'll fix that first.") and fix it first.

## Classify the request
| Request | What to do |
|---|---|
| Wording, labels, layout | Change it, apply `ui-accessibility`, and check the result. No SPEC update unless the screens change. |
| New field, screen, rule or export | Update SPEC.md (Data, Screens, Rules) → short confirmation from the user → build with the `app-stack` patterns, then apply `data-privacy` and `security-baseline` |
| New role, or a change to who sees what | Update SPEC.md "Who uses it" and "Who sees what" → confirm → update `ROLES`, `DEV_PERSONAS`, the queries and tests → regenerate `IT-REQUEST.md` and tell the user IT must add the new role |
| Bug ("it doesn't work") | Ask for what they did and what they saw, in plain words. Reproduce it, write a failing test, fix it, and explain the cause in one sentence |
| Forbidden by standards | Explain once, offer an allowed alternative (see `build-app` scope rules) |

## Rules
- Database changes: edit `src/db/schema.ts`, then `npm run db:generate`. Never edit existing files in `drizzle/`.
  Removing a field that holds data: confirm with the user that the data may be deleted.
- Keep the change small and in the existing style. Don't refactor unrelated code.
- After the change: `npm run check` must pass, run the relevant e2e spec (or say it couldn't run), and commit
  with a plain message ("Change: managers can now export by month").

## Tell the user
Use the `explain-and-handover` format, short version: what changed, how to try it, anything they or IT need to do.

## Done when
- [ ] SPEC.md reflects the change (if behaviour changed) and the user confirmed it
- [ ] Tests added or updated; `npm run check` → `ALL STANDARDS CHECKS PASSED`
- [ ] User told what changed and how to try it
