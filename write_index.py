"""Refresh the static project cards in the portfolio from project-evidence.json.

Run without arguments to update the home, archive and six career pathways.
Use --check to detect stale content without modifying pages.
"""
import argparse
import json
import re
from html import escape, unescape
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


def listed(projects):
    """Folded studies stay published and linked from their parent, but are not listed or counted."""
    return [p for p in projects if not p.get("folded")]


def directory_html(projects):
    projects = listed(projects)
    categories = list(dict.fromkeys(c for p in projects for c in p["categories"]))
    families = sum(not p.get("companion_to") for p in projects)
    companions = len(projects) - families
    lines = [
        '<section class="frame band project-directory" id="projects" aria-labelledby="directory-title">',
        '<div class="directory-heading"><div><p class="eyeline">PROJECT DIRECTORY</p>',
        '<h2 id="directory-title">All <em>projects.</em></h2></div>',
        f'<p>{families} projects · {companions} companion studies</p></div>',
        '<form class="directory-tools" role="search" aria-label="Project directory" hidden>',
        '<label>Search projects<input name="search" type="search" placeholder="Try Python, fisheries or readmissions"></label>',
        '<label>Category<select name="category"><option value="">All categories</option>',
    ]
    for category in sorted(categories):
        lines.append(f'<option>{escape(category)}</option>')
    lines.extend(['</select></label><button class="clear" type="reset">Clear filters</button></form>',
                  f'<p role="status" class="directory-total">Showing all {len(projects)} case studies</p>',
                  '<p class="no-results" hidden>No matching projects. Try a shorter search or clear the filters.</p>',
                  '<div class="directory-groups">'])
    for category in categories:
        members = sorted((p for p in projects if p["categories"][0] == category),
                         key=lambda p: p["presentation"]["name"].casefold())
        if not members:
            continue
        lines.extend(['<details open>', f'<summary>{escape(category)} <span class="category-count">{len(members)}</span></summary>', '<ul>'])
        for p in members:
            d = p["presentation"]
            words = " ".join([p["title"], d["question"], d["result"], *p["skills"], *p["tags"], *p["categories"], *p.get("aliases", [])])
            label = "Companion study" if p.get("companion_to") else d["status"]
            lines.append(f'<li data-categories="{escape(json.dumps(p["categories"], ensure_ascii=False))}" data-search="{escape(words)}">'
                         f'<a href="{escape(p["file"])}"><span>{escape(d["name"])}</span><small>{escape(label)}</small>'
                         '<span aria-hidden="true">→</span></a></li>')
        lines.extend(['</ul>', '</details>'])
    lines.extend(['</div><a class="textlink" href="work.html">Advanced project filters →</a></section>'])
    return "\n".join(lines)
def capability_panels():
    """Reserve every natural panel size without duplicating the content source."""
    capabilities = json.loads((ROOT / "studio/capabilities.json").read_bytes())
    panels = []
    for index, item in enumerate(capabilities):
        links = [*item["projects"], {"href": item["role"]["href"],
                 "name": item["role"]["name"] + " pathway →"}]
        anchors = "".join(f'<a href="{escape(link["href"])}">{escape(link["name"])}</a>'
                          for link in links)
        state = ' inert aria-hidden="true"' if index else ''
        panels.append(f'<div class="map-panel" data-panel="{index}"{state}><div>'
                      f'<strong>{escape(item["title"])}</strong><p>{escape(item["description"])}</p>'
                      f'</div><div class="map-links">{anchors}</div></div>')
    return '<div id="map-detail" class="map-detail" aria-live="polite">' + "".join(panels) + '</div>'


def refresh(check):
    projects = json.loads((ROOT / "project-evidence.json").read_bytes())
    catalog = {project["id"]: project for project in projects}
    stale = []
    for page in [ROOT / "index.html", ROOT / "work.html", *sorted(ROOT.glob("pathway-*.html"))]:
        original = page.read_text(encoding="utf-8")
        ids = REGION.findall(original)
        if not ids or len(ids) != len(set(ids)):
            raise ValueError(f"Missing or repeated project cards in {page.name}")
        if page.name == "work.html" and set(ids) != {p["id"] for p in listed(projects)}:
            raise ValueError("Archive and evidence manifest differ")
        rendered = REGION.sub(lambda match: card_copy(catalog[match[1]]), original)
        def card_metadata(match):
            tag = match[1]
            project = catalog[match[2]]
            if 'data-facets=' not in tag:
                return tag
            facets_match = re.search(r'data-facets="([^"]*)"', tag)
            facets = json.loads(unescape(facets_match[1]))
            role_names = {'software-engineering': 'Software engineering', 'software-qa': 'Software quality assurance',
                          'ai-automation': 'AI and automation', 'data-analytics': 'Data analytics',
                          'business-operations': 'Business and data operations', 'bioinformatics': 'Bioinformatics and computational biology'}
            facets.update(role=[role_names[v] for v in project['pathways']], skill=project['skills'],
                          kind=[project['presentation']['kind']], status=[project['presentation']['status']])
            tag = re.sub(r'data-facets="[^"]*"', lambda _: 'data-facets="'+escape(json.dumps(facets, ensure_ascii=False))+'"', tag)
            return re.sub(r'data-tags="[^"]*"', lambda _: 'data-tags="'+' '.join(project['tags'])+'"', tag)
        rendered = re.sub(r'(<article\b[^>]*>\s*)(?=<!-- project-copy: ([a-z0-9-]+) -->)', card_metadata, rendered)
        if page.name == "index.html":
            rendered = re.sub(r'<div id="map-detail".*?(?=<a class="atlas-index")',
                              lambda _: capability_panels(), rendered, flags=re.DOTALL)
            start, end = "<!-- directory -->", "<!-- end directory -->"
            before, remaining = rendered.split(start)
            _, after = remaining.split(end)
            rendered = before + start + "\n" + directory_html(projects) + "\n" + end + after
        families = sum(not p.get("companion_to") for p in listed(projects))
        companions = len(listed(projects)) - families
        if page.name == "index.html":
            rendered = re.sub(r'(<p class="index-size">).*?(</p>)',
                              rf'\g<1>{families} projects · {companions} companion studies\g<2>', rendered)
        if page.name == "work.html":
            rendered = re.sub(r"Browse \d+ projects and \d+ companion studies",
                              f"Browse {families} projects and {companions} companion studies", rendered)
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
