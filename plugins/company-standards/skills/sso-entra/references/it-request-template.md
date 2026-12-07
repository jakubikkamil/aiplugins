# Request to IT: Entra ID app registration for "<App name>"

Hello IT team,

please create a Microsoft Entra ID app registration for a new internal app.

| | |
|---|---|
| App name | <App name> |
| Purpose | <one sentence from SPEC.md> |
| Business owner | <name, email> |
| Data classification | <public / internal / confidential / personal> |
| Production URL | `https://<app-name>.<apps-domain>` (from the platform team) |

## Settings
1. **Supported account types**: accounts in this organizational directory only (single tenant).
2. **Redirect URI** (Web): `https://<app-name>.<apps-domain>/api/auth/callback/microsoft`
3. **Client secret**: create one. Deliver it to the platform team's secret store, **not** to the app owner.
4. **API permissions**: Microsoft Graph, delegated: `openid`, `profile`, `email`, `User.Read`.
5. **App roles** (Allowed member types: Users/Groups):

| Display name | Value | Description |
|---|---|---|
<one row per role in src/lib/roles.ts, except "user">

6. **Enterprise application → Properties**: *Assignment required* = **Yes**, so only assigned people can sign in.
7. **Users and groups**: assign:
   - everyone who should use the app (default access): <group or people>
<one line per role: role → group or people>

## Please send back
- To the platform team's secret store: `ENTRA_TENANT_ID`, `ENTRA_CLIENT_ID`, `ENTRA_CLIENT_SECRET`.
- To me: confirmation that the assignments are done.

Thank you!
