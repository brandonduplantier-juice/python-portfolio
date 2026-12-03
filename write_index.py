"""Refresh the static project cards in the portfolio from project-evidence.json.

Run without arguments to update the home, archive and six career pathways.
Use --check to detect stale content without modifying pages.
"""
import argparse
import json
import re
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parent
REGION = re.compile(
    r'<!-- project-copy: ([a-z0-9-]+) -->.*?<!-- end project-copy -->',
    re.DOTALL,
)


def card_copy(project):
    display = project["presentation"]
    name = escape(display["name"])
    target = escape(project["file"], quote=True)
    links = []
    for skill in display["skill_links"][:3]:
        href = escape(skill["href"], quote=True)
        links.append(f'    <a class="skill" href="{href}">{escape(skill["name"])}</a>')
    return "\n".join([
        f'<!-- project-copy: {project["id"]} -->',
        '<div class="project-copy">',
        '  <div class="project-meta">',
        f'    <span>{escape(display["industry"])}</span>',
        f'    <span>{escape(display["status"])}</span>',
        '  </div>',
        f'  <h3><a class="stretch" href="{target}">{name} <span aria-hidden="true">↗</span></a></h3>',
        f'  <p>{escape(display["question"])}</p>',
        f'  <p class="result">{escape(display["result"])}</p>',
        '  <div class="skills">',
        *links,
        '  </div>',
        '</div>',
        '<!-- end project-copy -->',
    ])


def refresh(check):
    projects = json.loads((ROOT / "project-evidence.json").read_bytes())
    catalog = {project["id"]: project for project in projects}
    stale = []
    for page in [ROOT / "index.html", ROOT / "work.html", *sorted(ROOT.glob("pathway-*.html"))]:
        original = page.read_text(encoding="utf-8")
        ids = REGION.findall(original)
        if not ids or len(ids) != len(set(ids)):
            raise ValueError(f"Missing or repeated project cards in {page.name}")
        if page.name == "work.html" and set(ids) != set(catalog):
            raise ValueError("Archive and evidence manifest differ")
        rendered = REGION.sub(lambda match: card_copy(catalog[match[1]]), original)
        if original != rendered:
            stale.append(page.name)
            if not check:
                page.write_text(rendered, encoding="utf-8")
    if check and stale:
        raise SystemExit("Stale project cards in " + ", ".join(stale))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    refresh(parser.parse_args().check)
