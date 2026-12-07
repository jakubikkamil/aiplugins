# Feature security checklist (OWASP ASVS 5.0 level 1, condensed for company apps)

Review this for each new or changed page, server action and route handler. Items marked (T) are
already handled by the template; just don't break them.

## Access control
- [ ] Starts with `requireUser()` / `requireRole()`
- [ ] Reads return only rows this user may see (owner filter or role check in the `where`)
- [ ] Writes and deletes include the permission in the `where` clause (not a separate earlier read)
- [ ] IDs from URLs and forms are validated (`z.uuid()`) and re-checked against the user
- [ ] Admin/manager features check the role on the server, not only in the menu

## Input and output
- [ ] Every input parsed with a Zod schema (types, min/max, enums, lengths)
- [ ] Error messages are plain language and reveal nothing internal
- [ ] No `dangerouslySetInnerHTML`, `eval`, `sql.raw`, string-built SQL
- [ ] User-provided links validated as `https://` URLs and rendered with `rel="noopener noreferrer"`
- [ ] CSV/Excel exports use `toCsv` (formula neutralisation)

## Sessions and auth (T)
- [ ] Sign-in only through Entra (test personas only when `AUTH_DEV_LOGIN=true` outside production)
- [ ] Session cookie HttpOnly, SameSite=Lax, Secure in production; 8-hour lifetime
- [ ] Server actions are POST-only with origin checks (built into Next.js), so no extra CSRF tokens are needed

## Data protection
- [ ] Personal data classified and handled per skill `data-privacy`
- [ ] `audit()` called for create/update/delete/export of personal or confidential data
- [ ] No personal data in logs, URLs (use POST or IDs) or error messages
- [ ] `Cache-Control: no-store` on responses with personal data that are not pages (exports, APIs)

## Configuration (T)
- [ ] Secrets only in env; `.env*` files not committed; `.env.example` has names only
- [ ] Security headers (CSP, nosniff, Referrer-Policy, HSTS) unchanged in `next.config.ts`
- [ ] Production refuses to start with missing settings or test sign-in enabled (`src/lib/env.ts`)
- [ ] Container runs as non-root (`Dockerfile`)

## Dependencies
- [ ] No new package, or the new package meets the `app-stack` rules
- [ ] `npm audit --omit=dev --audit-level=high` clean
