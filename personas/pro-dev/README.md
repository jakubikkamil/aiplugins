# pro-dev persona (planned)

A plugin for professional developers. It reuses `company-standards` unchanged (same stack, sign-in,
security, privacy and gate), but talks and works differently from `citizen-dev`:

| | citizen-dev | pro-dev |
|---|---|---|
| Questions | business only, ≤5 | technical trade-offs welcome (data model, performance, integrations) |
| Decisions | agent decides everything technical | agent proposes, developer decides within the standards |
| Output | plain-language handover | design notes, ADRs, PR descriptions |
| Scope | small internal apps from the template | also extending existing services, integrations, migrations |

Candidate skills: `design-review` (architecture/ADR), `integration-patterns` (approved APIs, Graph, messaging),
`code-review` (standards-aware review), `upgrade-app` (move an app to a newer template version),
`observability` (logs, metrics, tracing on the platform).

To create it: add `plugins/pro-dev/` with its own `.claude-plugin/plugin.json`, list it in
`.claude-plugin/marketplace.json`, and follow [AGENTS.md](../../AGENTS.md).
