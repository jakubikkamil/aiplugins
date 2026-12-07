#!/usr/bin/env bash
# Fallback install for tools without plugin-marketplace support (e.g. VS Code Copilot Chat):
# links every skill of the chosen plugins into a skills folder those tools read.
#
#   tools/install-local.sh                       # -> ~/.copilot/skills (personal, all projects)
#   tools/install-local.sh --target ~/.claude/skills
#   tools/install-local.sh --project ../my-app   # copies into ../my-app/.github/skills (shared via git)
#   tools/install-local.sh --uninstall
#
# Prefer the plugin marketplace where available (Claude Code, Copilot CLI): it handles versions and updates.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PLUGINS=(company-standards citizen-dev)
TARGET="$HOME/.copilot/skills"
MODE=link

while [[ $# -gt 0 ]]; do
  case "$1" in
    --target) TARGET="$2"; shift 2 ;;
    --project) TARGET="$2/.github/skills"; MODE=copy; shift 2 ;;
    --uninstall) MODE=uninstall; shift ;;
    *) echo "unknown option: $1" >&2; exit 2 ;;
  esac
done

mkdir -p "$TARGET"
for plugin in "${PLUGINS[@]}"; do
  for skill in "$ROOT/plugins/$plugin/skills"/*/; do
    name="$(basename "$skill")"
    dest="$TARGET/$name"
    case "$MODE" in
      uninstall)
        [[ -L "$dest" ]] && rm "$dest" && echo "removed $dest" ;;
      link)
        if [[ -e "$dest" && ! -L "$dest" ]]; then echo "skip $dest (exists, not a link)"; continue; fi
        ln -sfn "${skill%/}" "$dest" && echo "linked $dest" ;;
      copy)
        rm -rf "$dest" && cp -R "${skill%/}" "$dest" && echo "copied $dest" ;;
    esac
  done
done
[[ "$MODE" == copy ]] && echo "Commit $TARGET in that project to share the skills with everyone who opens it."
exit 0
