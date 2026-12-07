---
name: app-stack
description: The one approved technology stack and starter template for internal company web apps (Next.js + TypeScript, Drizzle/PostgreSQL, Better Auth with Microsoft Entra ID). Use whenever creating a new internal app, tool, form, tracker or dashboard, choosing a language, framework, database or library, or adding a dependency to an existing company app. Technology is never chosen by the user.
---

# App stack: one way to build internal apps

Every internal app uses the same stack and starts from the same template. Why: one stack means
every app is secure by default, every agent and engineer can maintain every app, and the platform
can run all of them the same way.

**The user never chooses technology.** Do not ask about language, framework, database, hosting or
libraries. If the user asks for a different stack, explain in one sentence that company apps use a
standard setup so they stay secure and supported, then continue with this stack.

## The stack (fixed)
| Need | Use | Not allowed |
|---|---|---|
| Language | TypeScript, `strict` | JavaScript files, Python, other languages |
| Web framework | Next.js App Router: server components, server actions, route handlers | separate API servers, Express, other frameworks |
| Data | Drizzle ORM on PostgreSQL. Locally/sandbox: PGlite (embedded Postgres) when `DATABASE_URL` is empty | localStorage/sessionStorage/IndexedDB for business data, SQLite, JSON files, other databases |
| Sign-in | Better Auth + Microsoft Entra ID (skill `sso-entra`) | custom passwords, other identity providers |
| Validation | Zod, on the server | trusting form or URL input |
| UI | Tailwind + components in `src/components/ui` (shadcn/ui style) | other CSS frameworks or UI kits |
| Tests | Vitest (unit), Playwright (browser smoke) | |

Rationale for each choice: [references/decisions.md](references/decisions.md).

## Start a new app
1. Copy the whole template: `assets/template/` (relative to this skill) to the new app folder, including
   dot-files (`.gitignore`, `.env.example`, `.dockerignore`, `.prettierrc.json`).
   Do not scaffold with `create-next-app` or invent a structure. The template is already wired for
   sign-in, security headers, database, audit log, health check, Docker and the standards check.
2. In the app folder: `git init`, `npm install`, `cp .env.example .env.local` (keeps `AUTH_DEV_LOGIN=true`).
3. Set the app's identity: `name` in `package.json` and `app.yaml` (short kebab-case, e.g. `team-hours`),
   `owner` and `dataClassification` in `app.yaml`, `title`/`description` in `src/app/layout.tsx`,
   `appName` in `src/lib/auth.ts`.
4. Run `npm run dev` (serves on `0.0.0.0:3000`) and sign in with a test persona to confirm it works.
5. Commit: "Start from company app template".

## Build features: patterns to follow
Concrete code for each pattern is in [references/patterns.md](references/patterns.md):
- **Table**: add to `src/db/schema.ts` (id, owner column, createdAt, updatedAt), then `npm run db:generate`.
  Migrations apply automatically at start.
- **Page**: `src/app/<route>/page.tsx` is a server component and starts with `await requireUser()`/`requireRole()`.
  It reads data on the server, filtered to what this user may see.
- **Change data**: a server action in `src/app/<route>/actions.ts`. In order: `requireUser()`, rate-limit,
  Zod-validate, check permission on the row, write, `audit()`, `revalidatePath()`.
- **Form**: a client component posts to the server action and shows field errors next to the fields.
- **Export (CSV)**: a route handler with `requireRole`, which calls `audit({action: "export"})`.

## Dependencies
- The template already has everything a typical internal app needs. Prefer writing 20 lines over adding a package.
- When a package is truly needed: it must be widely used (>100k weekly downloads), actively maintained,
  MIT/Apache/BSD/ISC licensed, and `npm audit` must stay clean. Explain the addition in the commit message.
- Never add packages for: auth, database access, HTTP servers, state management.

## Done when
- [ ] App started from `assets/template/`, identity fields set (no `company-app` left)
- [ ] All data lives in PostgreSQL through Drizzle; schema changes have a migration in `drizzle/`
- [ ] No new language, framework or database introduced
- [ ] `npm run check` prints `ALL STANDARDS CHECKS PASSED`
