import { readFileSync, existsSync, readdirSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";

const root = new URL("../", import.meta.url);
const read = (name) => readFileSync(new URL(name, root), "utf8");
const studies = JSON.parse(read("project-evidence.json"));
const home = read("index.html");
const archive = read("work.html");
// Folded studies stay published and are linked from their parent study, but are not listed or counted.
const listed = studies.filter((p) => !p.folded);

test("complete evidence, stable URLs and six targeted PDF resumes", () => {
  assert.equal(studies.length, 48);
  assert.equal(new Set(studies.map((p) => p.file)).size, studies.length);
  for (const project of studies) {
    const page = read(project.file);
    if (!project.study_record) {
      for (let i = 0; i < 16; i++) assert.ok(page.includes('id="section-' + i + '"'), project.file);
    }
    assert.ok(page.includes('href="index.html#projects"'), project.file);
    if (project.folded) {
      const parent = studies.find((s) => s.id === project.companion_to);
      assert.ok(read(parent.file).includes('href="' + project.file + '"'), project.file);
      assert.ok(!archive.includes('href="' + project.file + '"'), project.file);
    } else assert.ok(archive.includes('href="' + project.file + '"'), project.file);
  }
  const pathways = readdirSync(root).filter(
    (x) => x.startsWith("pathway-") && x.endsWith(".html"),
  );
  assert.equal(pathways.length, 6);
  for (const file of pathways) {
    const pdf = "resumes/" + file.slice(8, -5) + ".pdf";
    assert.ok(read(file).includes('href="' + pdf + '"'));
    assert.equal(read(pdf).slice(0, 4), "%PDF");
    assert.ok(home.includes('href="' + file + '"'));
  }
});

test("all local navigation, assets, page headings and fragments resolve", () => {
  const pages = new Map(
    readdirSync(root)
      .filter((f) => f.endsWith(".html"))
      .map((f) => [f, read(f)]),
  );
  for (const [file, html] of pages) {
    assert.equal([...html.matchAll(/<h1\b/g)].length, 1, file);
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length, "Duplicate ID in " + file);
    for (const [, href] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (/^(https?:|mailto:|data:)/.test(href)) continue;
      const [path, fragment] = href.split("#");
      const target = path || file;
      assert.ok(existsSync(new URL(target, root)), file + " links " + href);
      if (fragment && pages.has(target))
        assert.ok(
          pages.get(target).includes('id="' + fragment + '"'),
          file + " links " + href,
        );
    }
  }
});

test("curated home, complete archive, categories, technology and capability routes", () => {
  assert.equal([...home.matchAll(/<article class="project(?: [^"]*)?"/g)].length, 3);
  assert.equal([...archive.matchAll(/class="card project"/g)].length, listed.length);
  assert.equal([...archive.matchAll(/data-filter="/g)].length, 14);
  for (const id of [
    "engineering",
    "development",
    "research",
    "client-work",
    "foundations",
  ]) {
    assert.ok(
      archive.includes('id="' + id + '"') &&
        archive.includes('href="#' + id + '"'),
    );
  }
  for (const name of [
    "q",
    "role",
    "industry",
    "kind",
    "status",
    "skill",
    "area",
    "capability",
  ])
    assert.ok(archive.includes('name="' + name + '"'));
  const capabilities = JSON.parse(read("studio/capabilities.json"));
  assert.equal(capabilities.length, 8);
  capabilities.forEach((c, i) => {
    assert.ok(home.includes('data-cap="' + i + '"'));
    for (const project of c.projects)
      assert.ok(studies.some((s) => s.file === project.href));
  });
});

test("the homepage directory has exactly one link to every case, open by default", () => {
  const region = home.split("<!-- directory -->")[1].split("<!-- end directory -->")[0];
  for (const p of studies) assert.equal(region.split('href="' + p.file + '"').length, p.folded ? 1 : 2, p.file);
  assert.equal(listed.length, 41);
  assert.equal([...region.matchAll(/<details open>/g)].length, 10);
  assert.equal(listed.filter(p => !p.companion_to).length, 37);
});


test("recruiter entry points are prominent and the lead selection is intentional",()=>{
 assert.ok(home.includes('Senior Software Engineer')); assert.ok(home.includes('At Nalaquq, LLC'));
 for(const target of ['lab.html#work-samples','resume-viewer.html?resume=general','case-study-look-studio.html','case-study-portfolio-intelligence.html','case-study-field-atlas.html'])assert.ok(home.includes('href="'+target+'"'),target);
 const selected=[...home.matchAll(/<!-- project-copy: ([a-z0-9-]+) -->/g)].map(m=>m[1]);
 assert.deepEqual(selected,['building-for-a-search-and-rescue-team-in-western-alaska','life-revised-money-body-and-life-app','omega']);
 assert.ok(home.indexOf('id="sample-entry"')<home.indexOf('id="selected-heading"'));
});
