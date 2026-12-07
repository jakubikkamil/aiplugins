---
name: sso-entra
description: Company single sign-on and permissions for internal apps with Microsoft Entra ID (Azure AD) and Better Auth. Use whenever an app needs login, users, roles, managers vs employees, admin pages, "who can see what", access control, or when preparing the Entra app registration request for IT.
---

# Sign-in (SSO) and permissions

Every company app signs people in with their company Microsoft account (Entra ID) and decides
what they may do from **app roles** assigned in Entra. The template already contains all of this;
this skill says how to use it and what must never change.

## Rules (MUST)
1. **Every page, server action and route handler starts with `await requireUser()` or
   `await requireRole("<role>")`** from `src/lib/session.ts`. Why: `src/proxy.ts` only checks that a
   cookie exists, so the real check must happen where the data is read or changed.
2. **Public paths stay minimal**: `/sign-in`, `/api/auth/*`, `/api/health`. Adding one needs a written reason
   in SPEC.md and the comment `// Public by design: <reason>` in the file.
3. **Authorization happens on the server, in the query.** Filter by `ownerId = user.id` unless the role allows
   more. Hiding a button is a convenience, never protection.
4. **Roles come only from Entra.** Users never pick or edit their own role (`input: false` on the field).
   The list of roles lives in one place: `ROLES` in `src/lib/roles.ts`.
5. **No passwords, no other identity providers.** Email/password exists only for test personas and is off in
   production (`AUTH_DEV_LOGIN`; the server refuses to start with it in production).
6. **Secrets only from environment variables**: `BETTER_AUTH_SECRET`, `ENTRA_CLIENT_SECRET`. Never in code,
   logs or SPEC.md.

## Designing roles for an app
- Start from the business question "who sees or does what?" (asked by `discover-requirements`).
- Use the fewest roles that work. The defaults are `user` (everyone signed in), `manager` and `admin`.
  Rename or extend only when SPEC.md needs it (e.g. `approver`).
- `admin` implies all other roles (`hasRole`). Keep that.
- Role values are lowercase, without spaces, and identical to the Entra **app role values**.
- When roles change, update: `ROLES` in `src/lib/roles.ts`, `DEV_PERSONAS` in `src/lib/dev-personas.ts`,
  SPEC.md, and the IT request.

## Testing sign-in without Entra
`AUTH_DEV_LOGIN=true` (in `.env.local`, the default for local runs and sandboxes) shows test persona buttons
on `/sign-in`: Erin Employee (user), Max Manager (manager), Ada Admin (admin). Use them to test every role.

## Going live: the IT request
Entra settings are created by IT, never by the citizen developer. When the app is ready, write
`IT-REQUEST.md` in the app folder from [references/it-request-template.md](references/it-request-template.md),
filling in the app name, owner, roles and who should get each role. The user forwards that file to IT.
IT returns `ENTRA_TENANT_ID`, `ENTRA_CLIENT_ID` and `ENTRA_CLIENT_SECRET`, which the platform team puts
into the app's secret store.

Technical details (token claims, redirect URI, how roles flow): [references/entra-details.md](references/entra-details.md).

## Done when
- [ ] `npm run check` section 3 is green (every page/route/action calls `requireUser`/`requireRole`)
- [ ] Every role in SPEC.md exists in `ROLES` and has a test persona
- [ ] Each role was tried with its test persona: allowed things work, forbidden things show "No access" or are not listed
- [ ] `IT-REQUEST.md` exists and lists the app roles
