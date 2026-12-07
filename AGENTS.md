# Working on this repository (for agents and maintainers)

This repo holds the company's standards for AI coding agents as **Agent Skills** grouped into
**plugins**. It is consumed by Claude Code, GitHub Copilot (CLI, VS Code) and the OpenAgentic app
factory. Everything here must stay **tool-neutral**.

## Layout
- `.claude-plugin/marketplace.json`: the plugin catalogue (Claude Code and Copilot CLI read it).
- `plugins/<plugin>/.claude-plugin/plugin.json` + `plugins/<plugin>/skills/<skill>/SKILL.md`.
- `company-standards` = WHAT every app must do (persona-neutral). `citizen-dev` (later `pro-dev`) = HOW to
  serve a persona. Persona plugins refer to standards skills by name. They never copy their rules.
- `plugins/company-standards/skills/app-stack/assets/template/`: the app template. It is real code, and CI tests it.
- `tests/template-example/`: the feature shown in `app-stack/references/patterns.md`, tested in CI.

## Writing skills
- Follow the [Agent Skills spec](https://agentskills.io/specification): frontmatter `name` (= folder name,
  lowercase-hyphenated) and `description` (≤1024 chars). Optional: `license`, `compatibility`, `metadata`.
  **No tool-specific fields** (`allowed-tools`, hooks, model names).
- `description` says **what** and **when** ("Use whenever …"), with the words users actually say. It is
  the only thing an agent sees before deciding to load the skill.
- Body under 500 lines. Put long detail in `references/`, files to copy in `assets/`, runnable helpers in `scripts/`.
  Link them with relative paths.
- Rules are imperative ("MUST …") with a short **why**. End with a `## Done when` checklist an agent can verify.
- Company-specific values that are still unknown are marked `TODO(company)`.
- Skill names are unique across all plugins.

## Changing the template or patterns
- Keep `patterns.md` code identical to `tests/template-example/` (copy, don't retype).
- Run `tools/test-template.sh`, which needs Docker and installs nothing locally. It must end with the
  browser tests passing.
- Upgrading dependencies: update `package.json`, regenerate `package-lock.json` inside the container, and
  keep the Playwright image tag in `.github/workflows/validate.yml` in step with the template's `@playwright/test`.

## Before committing
1. `python3 tools/validate.py` has no errors.
2. `tools/test-template.sh` passes if anything under `app-stack/assets/template` or `tests/` changed.
3. Bump `version` in **both** the plugin's `plugin.json` and `marketplace.json` (semver: a new or changed rule
   that makes apps fail the gate is a minor bump before 1.0), and add a line to `CHANGELOG.md`.
