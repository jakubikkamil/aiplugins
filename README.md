# aiplugins: company standards for AI agents

Describe the app you need in plain words, and an AI agent builds it the company way: company sign-in,
secure by default, personal data handled correctly, accessible, tested and ready for the platform.
You don't choose any technology. The standards in this repository decide it for you.

The same standards work in **Claude Code / Claude Desktop**, **GitHub Copilot** (CLI and VS Code) and
the **OpenAgentic app factory**, because they use open formats:
[Agent Skills](https://agentskills.io) (`SKILL.md`), a plugin marketplace (`.claude-plugin/marketplace.json`)
and [AGENTS.md](https://agents.md).

## What's inside
| Plugin | For | Skills |
|---|---|---|
| **company-standards** | every app, every persona | `app-stack` (fixed stack + app template), `sso-entra`, `security-baseline`, `data-privacy`, `ui-accessibility`, `testing-quality`, `deploy-readiness` |
| **citizen-dev** | people who don't code | `build-app` (start here), `discover-requirements`, `change-app`, `explain-and-handover` |
| *pro-dev* (planned) | professional developers | see [personas/pro-dev](personas/pro-dev/README.md) |

Install **both** `company-standards` and `citizen-dev`.

## Install
**Claude Code** (terminal, VS Code extension or Desktop):
```
/plugin marketplace add jakubikkamil/aiplugins
/plugin install company-standards@aiplugins
/plugin install citizen-dev@aiplugins
```
For a local checkout use the path instead: `/plugin marketplace add /path/to/aiplugins`.

**GitHub Copilot CLI**:
```
copilot plugin marketplace add jakubikkamil/aiplugins
copilot plugin install company-standards@aiplugins
copilot plugin install citizen-dev@aiplugins
```

**VS Code with Copilot Chat** (agent mode): if your VS Code offers agent plugins, add this repository as
a plugin marketplace. Otherwise link the skills into your personal skills folder:
```sh
tools/install-local.sh                  # links into ~/.copilot/skills
tools/install-local.sh --project ../app # or copies into a project's .github/skills
```

## Use it (citizen developers)
Open an empty folder in your tool and say what you need, for example:
> I need a simple app where my team records the hours they worked each day, and I can download a monthly overview.

The agent asks a few business questions, shows you a one-page summary to confirm, builds the app,
checks it against the company standards, and tells you how to try it and what to send to IT.

## What every app gets, without asking
- Sign-in with the company Microsoft account (Entra ID); roles such as employee, manager and admin.
- Permissions checked on the server for every page and action.
- Personal data classified, minimised, audited, with retention and "About your data".
- Security headers, input validation, no secrets in code, safe Excel exports.
- Accessible UI (WCAG 2.2 AA) that works on phones.
- Tests, plus a standards gate (`npm run check`) that must pass before the agent says "done".
- `Dockerfile` + `app.yaml` for the platform team, and an `IT-REQUEST.md` for the Entra setup.

## For maintainers
- Rules for changing this repo (human or agent): [AGENTS.md](AGENTS.md)
- Validate skills and manifests: `python3 tools/validate.py`
- Prove the app template and documented patterns work (Docker, nothing installed locally): `tools/test-template.sh`
- Scenario evaluations: [evals/citizen-dev](evals/citizen-dev/README.md)
- Changes: [CHANGELOG.md](CHANGELOG.md)
