---
name: deploy-readiness
description: Make a company app ready for the internal platform - Dockerfile, app.yaml descriptor, health endpoint, environment variable names, database migrations, owner and data classification. Use when an app is finished, before handing it over, when adding settings or environment variables, or when the user asks how to publish, deploy, share or "put the app live".
---

# Ready for deployment

Citizen developers never deploy. The platform team deploys every app the same way, from its
`Dockerfile` and `app.yaml`. This skill makes sure both are correct, so the handover is one step.

## Already in the template (keep it working)
- `Dockerfile`: multi-stage build, standalone Next.js server, non-root user, port 3000.
- `/api/health`: returns 200 when the app and database work (public, no data).
- Migrations in `drizzle/` run automatically at start; production refuses to start with missing settings.

## What to fill in or update
1. **`app.yaml`**
   - `name`: short kebab-case (also the URL: `<name>.<apps-domain>`)
   - `owner`: the business owner's email, from the requirements conversation
   - `dataClassification`: highest class from skill `data-privacy`
   - `env` / `secrets`: **names only**. Add every new setting here and to `.env.example` with a comment.
     Secrets (passwords, keys, client secrets) go under `secrets`.
   - `resources`: keep the default unless SPEC.md expects heavy use.
2. **Migrations**: every schema change has a generated file in `drizzle/`, committed.
   Never edit an already-committed migration; generate a new one.
3. **No local-only shortcuts**: nothing may depend on `.data/`, local files, `AUTH_DEV_LOGIN`, or `localhost` URLs.
4. **README.md**: the first lines say what the app does (from SPEC.md).
5. **IT request**: `IT-REQUEST.md` exists (skill `sso-entra`).

## Optional local proof (when Docker is available)
`docker build -t <name> .` must succeed. Do not push images or deploy anywhere.

## What the user does next (put this in the handover)
1. Send `IT-REQUEST.md` to IT (Entra sign-in setup).
2. Ask the platform team to publish the app (TODO(company): link to the request form or channel), giving
   them the app folder or repository.

## Done when
- [ ] `app.yaml` complete (name, owner, dataClassification, every env/secret name)
- [ ] `.env.example` lists the same names with comments and no values
- [ ] All migrations committed; `npm run build` passes (part of `npm run check`)
- [ ] `IT-REQUEST.md` and README.md present
