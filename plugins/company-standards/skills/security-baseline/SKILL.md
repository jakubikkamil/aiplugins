---
name: security-baseline
description: Mandatory security rules for every internal company app (based on OWASP ASVS level 1 and the OWASP Top 10). Use whenever writing or reviewing code that handles input, data access, file uploads, exports, links, secrets, dependencies or error messages in a company app, and before declaring any app or change finished.
---

# Security baseline

The template already provides sign-in, security headers (CSP, nosniff, referrer policy, HSTS in
production), secure cookies, parameterised queries, rate-limited auth endpoints and a secret scan.
These rules keep it that way as features are added. Citizen developers are never asked about
security; the agent applies all of it by default.

## Rules (MUST)
| # | Rule | Why / how |
|---|---|---|
| 1 | **Authenticate and authorize every entry point** | Follow skill `sso-entra`: `requireUser`/`requireRole` first, ownership filter in the query. |
| 2 | **Validate all input on the server with Zod** | Covers form fields, URL params, search params and route bodies. Use allow-lists (enums, lengths, ranges). Reject, don't "clean". |
| 3 | **Database only through Drizzle's query builder** | Values are parameterised automatically. Never build SQL from strings; `sql.raw` is banned by the check. |
| 4 | **Let React escape output** | Never use `dangerouslySetInnerHTML`. Render user text as text. Links from users must start with `https://`. |
| 5 | **Identity comes from the session, never the request** | `ownerId: user.id`, never `formData.get("ownerId")`. IDs in URLs are always re-checked against the user. |
| 6 | **No secrets in code, logs, or the browser** | Use env vars only (`.env.example` lists names). Only `NEXT_PUBLIC_*` vars reach the browser, so never prefix secrets with it. |
| 7 | **Errors: friendly to users, detailed only in server logs** | Show "Something went wrong, please try again". Never show stack traces, SQL or IDs of other users. Log errors with `console.error` without personal data. |
| 8 | **Rate-limit actions that change data** | `rateLimit(\`<action>:${user.id}\`, 30)` from `src/lib/rate-limit.ts`. |
| 9 | **Exports are role-protected and audited** | Use `csvResponse`/`toCsv` from `src/lib/csv.ts`, which neutralises spreadsheet formulas. |
| 10 | **File uploads: avoid them** | If SPEC.md truly needs them: max 5 MB, allow-list of types checked by content, stored in the database or approved storage, never served from the app's own folder. Ask the platform team. |
| 11 | **No outgoing calls to the internet** unless SPEC.md lists the service and it is company-approved | Prevents data leaks and server-side request forgery. Never fetch a URL the user typed in. |
| 12 | **Dependencies**: keep the lockfile, add packages only per `app-stack` rules, keep `npm audit` clean | Supply-chain risk. |
| 13 | **Do not weaken the template**: CSP, cookies, `src/proxy.ts`, `src/lib/env.ts`, `scripts/check-standards.sh` | If something seems to need a change there, stop and explain why to the user in plain words. It needs platform-team approval. |

## Before saying "done"
Go through [references/asvs-l1-checklist.md](references/asvs-l1-checklist.md) for the changed features,
then run `npm run check`.

## Done when
- [ ] `npm run check` passes (secrets, sign-in, unsafe patterns, lint, types, tests, audit, build)
- [ ] Checklist reviewed for every new page, action and route
- [ ] Every new data-changing action: requireUser → rateLimit → Zod → permission in query → audit
