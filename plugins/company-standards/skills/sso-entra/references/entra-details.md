# Entra ID technical details

## Flow
1. The browser opens a protected page. `src/proxy.ts` finds no session cookie and redirects to `/sign-in`.
2. "Sign in with your company account" calls `authClient.signIn.social({ provider: "microsoft" })`.
3. Better Auth runs the OIDC authorization-code flow against
   `https://login.microsoftonline.com/<ENTRA_TENANT_ID>/v2.0`.
4. On callback (`/api/auth/callback/microsoft`) Better Auth decodes the ID token, and
   `mapProfileToUser` copies the **`roles` claim** (the app roles assigned to the user) into `user.roles`.
   `overrideUserInfoOnSignIn: true` refreshes name, email and roles at **every** sign-in, so a role removed
   in Entra is gone after the next sign-in (session lifetime: 8 hours).
5. The session is stored in the app database (`session` table) with an HttpOnly, SameSite=Lax cookie that is
   `Secure` in production.

## Why app roles and not groups
- The `roles` claim contains only this app's roles, which is small and stable. Group claims can overflow
  (more than 200 groups) and expose unrelated group IDs.
- IT can still grant roles to groups: assign a group to an app role in the Enterprise application.

## Configuration (env)
| Variable | Meaning |
|---|---|
| `ENTRA_TENANT_ID` | Directory (tenant) ID; makes the app single-tenant |
| `ENTRA_CLIENT_ID` | Application (client) ID |
| `ENTRA_CLIENT_SECRET` | Client secret (secret store only) |
| `BETTER_AUTH_URL` | Public URL, used to build the redirect URI |
| `BETTER_AUTH_SECRET` | ≥32 random characters; signs cookies |

When `ENTRA_CLIENT_ID` is empty, the Microsoft button is hidden. Locally, `AUTH_DEV_LOGIN=true` provides
test personas instead.

## Signing out
`authClient.signOut()` ends the app session. It does not sign the person out of Microsoft, which is the
expected behaviour for internal SSO apps.
