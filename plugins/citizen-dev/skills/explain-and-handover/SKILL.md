---
name: explain-and-handover
description: Explain a finished or changed company app to a non-developer in plain language - what was built, how to try it, what was decided for them, and the exact next steps to put it live. Use at the end of building or changing an app for a citizen developer, or when they ask "what did you build?", "how do I use it?" or "how do I share it with my team?".
---

# Explain and hand over

The handover is the only part the user will read carefully. Write it for someone who has never
seen code: plain words, short, concrete, honest.

## Format (keep this order; aim for under 250 words)
**1. What you have now** (2–3 sentences)
What the app does, in the user's own words from SPEC.md.

**2. Try it now**
How to open it where they are:
- app factory or preview pane: "Open the preview on the right."
- their computer: "Ask me to start it, then open http://localhost:3000."
Then: "Sign in as one of the test people (Erin = employee, Max = manager, Ada = admin) and try: <the 2–3 main tasks>."

**3. What I decided for you**
A few bullets on the standard choices that affect them: sign-in with company account, who sees what,
how long data is kept, CSV export, that it works on phones. No technology names.

**4. Checked**
"The app passed all company standard checks (security, accessibility, tests)." Only say this if
`npm run check` passed in this session. Mention honestly anything that couldn't be run (e.g. browser tests).

**5. To put it live** (numbered, only what *they* do)
1. Send the file `IT-REQUEST.md` to IT. It asks them to set up company sign-in for the app.
2. Ask the platform team to publish it (TODO(company): link). Give them this folder.
3. Tell your team the address once the platform team sends it.

**6. Ideas for later** (optional)
The "Not in version 1" list from SPEC.md, as bullets.

## Style rules
- No jargon, file paths only when the user must use the file (`IT-REQUEST.md`).
- Never claim something works that wasn't run. If something is unfinished, say so and what it means for them.
- End by inviting changes: "Tell me what you'd like to change, in your own words."
