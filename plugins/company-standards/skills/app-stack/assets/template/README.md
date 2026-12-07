# Company App

An internal company app. What it does and who it is for: see [SPEC.md](SPEC.md).

## Try it on your computer
1. Install Node.js 24 or newer.
2. In this folder run `npm install`, then `cp .env.example .env.local`, then `npm run dev`.
3. Open http://localhost:3000 and pick a test person to sign in as.

## Before it can go live
- IT must create a Microsoft Entra ID app registration (the request text is in `IT-REQUEST.md` once the
  app is built).
- The platform team deploys it using `Dockerfile` and `app.yaml`.

Technical rules for anyone changing this app: [AGENTS.md](AGENTS.md).
