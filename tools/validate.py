#!/usr/bin/env python3
"""Validate the standards repo: Agent Skills spec, plugin manifests, links. Stdlib only.

Usage: python3 tools/validate.py
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NAME_RE = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")
ALLOWED_KEYS = {"name", "description", "license", "compatibility", "metadata", "allowed-tools"}
PORTABLE_KEYS = {"name", "description", "license", "compatibility", "metadata"}
LINK_RE = re.compile(r"\]\(([^)#\s]+)(?:#[^)]*)?\)")
MAX_SKILL_LINES = 500

errors: list[str] = []
warnings: list[str] = []


def rel(p: Path) -> str:
    return str(p.relative_to(ROOT))


def parse_frontmatter(text: str) -> dict[str, str] | None:
    if not text.startswith("---\n"):
        return None
    end = text.find("\n---", 4)
    if end == -1:
        return None
    data: dict[str, str] = {}
    for line in text[4:end].splitlines():
        if not line.strip() or line.startswith((" ", "\t")):
            continue  # nested metadata values are not inspected
        key, sep, value = line.partition(":")
        if not sep:
            return None
        data[key.strip()] = value.strip().strip('"').strip("'")
    return data


def check_links(md: Path) -> None:
    for target in LINK_RE.findall(md.read_text()):
        if re.match(r"^[a-z]+:", target):
            continue  # URLs
        if not (md.parent / target).exists():
            errors.append(f"{rel(md)}: broken link -> {target}")


def check_skill(skill_dir: Path) -> None:
    md = skill_dir / "SKILL.md"
    if not md.is_file():
        errors.append(f"{rel(skill_dir)}: missing SKILL.md")
        return
    text = md.read_text()
    fm = parse_frontmatter(text)
    if fm is None:
        errors.append(f"{rel(md)}: missing or invalid YAML frontmatter")
        return
    for key in fm:
        if key not in ALLOWED_KEYS:
            errors.append(f"{rel(md)}: frontmatter key '{key}' is not in the Agent Skills spec")
        elif key not in PORTABLE_KEYS:
            warnings.append(f"{rel(md)}: '{key}' is tool-specific; avoid it for portability")
    name = fm.get("name", "")
    if not NAME_RE.match(name) or len(name) > 64:
        errors.append(f"{rel(md)}: name '{name}' must be lowercase-hyphenated, max 64 chars")
    if name != skill_dir.name:
        errors.append(f"{rel(md)}: name '{name}' must equal the folder name '{skill_dir.name}'")
    desc = fm.get("description", "")
    if not desc:
        errors.append(f"{rel(md)}: description is required")
    elif len(desc) > 1024:
        errors.append(f"{rel(md)}: description is {len(desc)} chars (max 1024)")
    elif "use " not in desc.lower():
        warnings.append(f"{rel(md)}: description should say when to use the skill ('Use when/whenever ...')")
    lines = text.count("\n") + 1
    if lines > MAX_SKILL_LINES:
        warnings.append(f"{rel(md)}: {lines} lines; move detail into references/ (target <{MAX_SKILL_LINES})")
    if "## Done when" not in text and skill_dir.name != "explain-and-handover":
        warnings.append(f"{rel(md)}: no '## Done when' checklist")
    for doc in [md, *skill_dir.glob("references/*.md")]:
        check_links(doc)


def load_json(path: Path) -> dict | None:
    try:
        return json.loads(path.read_text())
    except (OSError, json.JSONDecodeError) as e:
        errors.append(f"{rel(path)}: invalid JSON ({e})")
        return None


def main() -> int:
    market = load_json(ROOT / ".claude-plugin" / "marketplace.json")
    skill_names: dict[str, str] = {}
    if market:
        for key in ("name", "owner", "plugins"):
            if key not in market:
                errors.append(f".claude-plugin/marketplace.json: missing '{key}'")
        listed = set()
        for entry in market.get("plugins", []):
            pname = entry.get("name", "")
            listed.add(pname)
            pdir = (ROOT / entry.get("source", "")).resolve()
            manifest = load_json(pdir / ".claude-plugin" / "plugin.json")
            if not manifest:
                continue
            if manifest.get("name") != pname:
                errors.append(f"{rel(pdir)}: plugin.json name '{manifest.get('name')}' != marketplace '{pname}'")
            if manifest.get("version") != entry.get("version"):
                errors.append(f"{rel(pdir)}: version {manifest.get('version')} != marketplace {entry.get('version')}")
            skills = sorted(p for p in (pdir / "skills").iterdir() if p.is_dir())
            if not skills:
                errors.append(f"{rel(pdir)}: no skills")
            for s in skills:
                if s.name in skill_names:
                    errors.append(f"skill name '{s.name}' used twice ({skill_names[s.name]}, {pname}); names must be unique across plugins")
                skill_names[s.name] = pname
                check_skill(s)
        for pdir in (ROOT / "plugins").iterdir():
            if pdir.is_dir() and pdir.name not in listed:
                errors.append(f"plugins/{pdir.name}: not listed in marketplace.json")

    for doc in [ROOT / "README.md", ROOT / "AGENTS.md"]:
        if doc.exists():
            check_links(doc)

    for w in warnings:
        print(f"warning: {w}")
    for e in errors:
        print(f"ERROR:   {e}")
    print(f"\n{len(skill_names)} skills checked, {len(errors)} error(s), {len(warnings)} warning(s)")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
