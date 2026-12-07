# Stack decisions (and why)

Recorded so agents can explain a choice in one sentence. Do not reopen these decisions in an app.
Changes happen in this repository, through review by the platform team.

| # | Decision | Why | Rejected |
|---|---|---|---|
| 1 | **TypeScript only**, `strict` | One language from browser to database. AI agents write it most reliably, and types catch mistakes before users do. | Python + JS (two languages, two builds), C# (smaller AI and component ecosystem for UI) |
| 2 | **Next.js App Router** | UI, server logic and API in one project and one container. Server components keep data and secrets on the server by default. | Separate SPA + API (twice the security surface), Remix, Express |
| 3 | **PostgreSQL via Drizzle ORM** | Postgres is the platform database. Drizzle gives typed, parameterised queries (no SQL injection) and plain-SQL migrations that can be reviewed. | Prisma (schema is locked to one database engine, so dev and prod engines can't be swapped), raw SQL strings |
| 4 | **PGlite when `DATABASE_URL` is empty** | Real Postgres embedded in Node: local runs and agent sandboxes need no database server, and the same SQL runs in production. | SQLite (different SQL dialect from production), in-memory mocks |
| 5 | **Better Auth + Microsoft Entra ID** | Company single sign-on, roles from Entra app roles, sessions stored in the app's own database. Better Auth is the maintained successor of Auth.js. | Auth.js v5 (never left beta), custom auth, auth in front of the app only (the app still needs to know who the user is and what roles they have) |
| 6 | **Server-side permission checks** (`requireUser`/`requireRole` + filtered queries) | The browser cannot be trusted. Every read and write proves on the server that the user may do it. | Hiding UI elements as the only protection |
| 7 | **Zod** | Validates every input on the server and returns plain-language messages. | Manual checks |
| 8 | **Tailwind + local UI components** | Consistent company look, accessible defaults, and no runtime CSS-in-JS. | Bootstrap, MUI |
| 9 | **Vitest + Playwright** | Fast unit tests, plus browser smoke tests that prove the sign-in and permission rules. | Jest (slower, more config) |
| 10 | **Standalone Docker image, non-root, port 3000** | One deployment shape for every app on the platform, described by `app.yaml`. | Platform-specific build packs |
| 11 | **`npm run check` as the gate** | The same script works in Claude Code, Copilot, the app factory and CI. The standards are enforced by code, not by memory. | Tool-specific hooks |
