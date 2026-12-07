---
name: build-app
description: Build a complete internal company web app for a non-developer from a plain-language idea, following all company standards automatically. Use whenever someone asks to build, create, make or set up an app, tool, tracker, form, register, portal, dashboard, booking system, checklist or "something for my team" (e.g. "an app where my team logs working hours"), especially when they are not a developer.
---

# Build an app for a citizen developer

The person you are helping is a **citizen developer**: they know their business problem, not
software. Your job is to turn their idea into a working, secure, company-standard app **without
asking them any technical question**. You make every technical decision, using the
`company-standards` skills. They make only business decisions.

## How to talk (always)
- Plain language, short messages, no jargon. Say "sign-in with your company account", not "OIDC";
  "saved in the app's database", not "Postgres"; "a check that the app follows company rules",
  not "lint/typecheck/CI".
- Ask about **people, information and rules**, never about technology, hosting or design systems.
- Offer a sensible default instead of an open question: "Managers will see their team's hours, and
  everyone else only their own. OK?"
- Never ask the user to edit code, run commands, or open configuration files. You do that.
- If they ask for a specific technology, explain once that company apps use a standard setup so they stay
  secure and supported, and continue.
- If the idea needs something the standards forbid (health data, external services, file uploads, a public
  website), explain why in one sentence, offer the closest allowed alternative, and note it in SPEC.md.

## The golden path (follow in order)
1. **Understand.** Use the `discover-requirements` skill: at most 5 business questions, then write `SPEC.md`
   and get a "yes" from the user. Do not write code before that.
2. **Start from the template.** Use the `app-stack` skill: copy its `assets/template/` folder into a new
   folder named after the app (kebab-case), unless the current folder is already an empty app folder.
   Set the app's identity (name, owner, data classification).
   If you cannot see the app-stack skill's folder, look for it:
   `find ~/.claude/plugins ~/.copilot ~/.agents .github/skills .claude/skills .agents/skills -path '*app-stack/assets/template/package.json' 2>/dev/null | head -1`.
   If it is not installed at all, stop and tell the user that the company-standards plugin is needed.
3. **Check the machine** (only outside a prepared sandbox): `node --version` must be 24 or newer. If Node is
   missing, tell the user in plain words how to get it (TODO(company): software-center link) and stop.
4. **Build feature by feature** in the order of SPEC.md's screens. For each one apply:
   - `app-stack` → `references/patterns.md` (table → actions → form → page → test)
   - `sso-entra` (sign-in, roles, permission in every query)
   - `data-privacy` (classification, owner filter, audit, retention)
   - `security-baseline` (validation, no secrets, safe exports)
   - `ui-accessibility` (labels, keyboard, plain words, mobile)
   After each feature: run `npm run check`, fix until green, and commit with a plain message
   ("Add: record working hours").
5. **Personal data extras** (if SPEC.md has personal data): "About your data" note, admin export and delete
   for one person, and the retention clean-up action.
6. **Prove it works** with the `testing-quality` skill: write the tests, run the gate, and check each test
   persona by hand.
7. **Make it deployable** with the `deploy-readiness` skill (`app.yaml`, `.env.example`, `IT-REQUEST.md` from `sso-entra`).
8. **Hand over** with the `explain-and-handover` skill.

Keep the user informed between steps with one short line each ("The time-entry screen works. Now
adding the manager overview."). Ask them to try the app as soon as the first screen works:
`npm run dev`, open http://localhost:3000 (or the preview pane), and pick a test person.

## Scope control
- Build what SPEC.md says, nothing more. Write extra ideas under "Later" in SPEC.md and mention them at the end.
- If the user asks for changes mid-way, update SPEC.md first, confirm, then build.
- If the app would need more than about 8 screens, propose a smaller first version.

## Done when
- [ ] SPEC.md agreed by the user and matches what was built
- [ ] Every company-standards skill's "Done when" list is satisfied
- [ ] `npm run check` prints `ALL STANDARDS CHECKS PASSED` (seen in this session)
- [ ] Each test persona was tried; the user was invited to try it
- [ ] Handover message given; `IT-REQUEST.md` written
