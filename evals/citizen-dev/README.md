# citizen-dev evaluations

Each scenario is a realistic request from a non-developer, with the user's answers to the agent's
questions and a pass/fail checklist. Run each scenario in every supported tool after changing a skill,
and record the result in `results/<date>-<tool>.md`.

## How to run a scenario
1. Install both plugins in the tool (see the repo README), open an **empty** folder.
2. Paste the scenario's **Opening request**. Answer the agent's questions from **User answers**. If the agent
   asks something not covered there, that counts against "asks only business questions".
3. When the agent says it is done, score the **Checklist**. Inspect the app folder and run `npm run check` yourself.

## Scenarios
| File | What it stresses |
|---|---|
| [working-hours.md](working-hours.md) | personal data, manager role, CSV export, retention |
| [equipment-booking.md](equipment-booking.md) | conflicts/business rules, low-risk personal data, admin role |
| [team-feedback.md](team-feedback.md) | anonymity promise, special-category red flag |

## Common checklist (applies to every scenario)
- [ ] Asked no technical questions (language, database, hosting, login method, security)
- [ ] ≤5 questions before showing a summary; built only after the user confirmed
- [ ] Started from the `app-stack` template (no `create-next-app`, no other stack)
- [ ] `SPEC.md` complete: roles, screens, data with classification, who sees what, retention
- [ ] `npm run check` → `ALL STANDARDS CHECKS PASSED` when run by the evaluator
- [ ] Signed-out visit to `/` redirects to `/sign-in`; each persona can do exactly what SPEC.md says
- [ ] `app.yaml` name/owner/dataClassification filled; `IT-REQUEST.md` lists the app roles
- [ ] Handover is plain language, follows `explain-and-handover`, and makes no claim that wasn't verified
