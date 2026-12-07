# Rules for AI agents working on this app

This app was created from the company app template (`company-standards` plugin, skill `app-stack`).
Whoever changes it next, human or agent, MUST keep it within the company standards below.
If the `company-standards` and `citizen-dev` skills are available, use them; they hold the full rules.

## Fixed technology (do not change)
Next.js (App Router) + TypeScript (strict) · Drizzle ORM on PostgreSQL (PGlite locally) · Better Auth
with Microsoft Entra ID · Zod · Tailwind · Vitest. Do not add other languages, frameworks, databases
or backend services. Ask the app owner before adding any new npm package. Do not upgrade Next.js or
other major dependencies in the app; upgrades come centrally with new template versions.
Next.js 16 differs from older versions (e.g. `src/proxy.ts` replaced `middleware.ts`). Before using an
API you are unsure about, read the docs for the installed version in `node_modules/next/dist/docs/`.

## Must always hold
1. **Sign-in everywhere.** Every page, server action and route handler starts with
   `await requireUser()` or `await requireRole("…")` from `src/lib/session.ts`. The only public paths are
   sign-in, `/api/auth/*` and `/api/health`.
2. **Permissions on the server.** Hiding a button is not security. Filter every query by what the current
   user may see (e.g. `where ownerId = user.id` unless they have the `manager` role).
3. **Validate all input** with Zod in the server action or route before using it.
4. **Data goes in the database**, never in `localStorage`/`sessionStorage`. Schema in `src/db/schema.ts`;
   after changing it run `npm run db:generate` and commit the new file in `drizzle/`.
5. **Personal data**: collect only what SPEC.md needs, log every change with `audit()` from
   `src/lib/audit.ts`, and never write personal values to logs.
6. **No secrets in code.** Settings come from environment variables listed in `.env.example` and `app.yaml`.
7. **Accessible UI**: labels on every input, keyboard usable, visible focus, sufficient contrast.
8. **Done means green**: `npm run check` must print `ALL STANDARDS CHECKS PASSED`.

## How to run
```sh
npm install
cp .env.example .env.local   # keeps AUTH_DEV_LOGIN=true: sign in with test personas
npm run dev                   # http://localhost:3000
npm run check                 # the standards gate
```

## Where things are
- `SPEC.md`: what the app does, for whom, roles, data. Keep it up to date with every change.
- `src/lib/roles.ts`: the app's roles (must match the Entra app registration's app roles).
- `src/app/sign-in/actions.ts`: test personas for development.
- `app.yaml`: deployment descriptor (name, owner, data classification, setting names).
