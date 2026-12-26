const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { pattern, renderPage } = require("./render-projects");

const root = path.join(__dirname, "../..");
const page = fs.readFileSync(path.join(root, "index.html"), "utf8").replaceAll("\r\n", "\n");
const projects = JSON.parse(page.match(pattern)[1]);

test("the static list matches project data and works without scripts", () => {
  assert.equal(renderPage(page), page, "Run node .github/scripts/render-projects.js");
  const rows = [...page.matchAll(/<li class="project-card" id="([^"]+)"[^>]*>([\s\S]+?)<\/li>/g)];
  assert.deepEqual(rows.map(r => r[1]), projects.map(p => p.id));
  assert.equal(new Set(projects.map(p => p.id)).size, projects.length);
  const dates = projects.map(p => p.date);
  assert.deepEqual(dates, [...dates].sort().reverse());
  for (const [index, project] of projects.entries()) {
    const row = rows[index][2];
    assert.match(project.id, /^[a-z0-9-]+$/);
    assert.match(project.date, /^\d{4}-(0[1-9]|1[012])(-[0-3]\d)?$/);
    assert.ok(page.includes(`data-filter="${project.category}"`));
    assert.ok(project.name && project.description && project.kind);
    for (const link of [project.visit, project.source].filter(Boolean)) {
      const url = new URL(link);
      assert.equal(url.protocol, "https:");
      assert.ok(!url.username && !url.password && !url.search);
      assert.ok(row.includes(`href="${link}"`), link);
    }
    if (!project.source && !project.visit && !project.poster) {
      assert.ok(project.detail);
      assert.match(row, /<details><summary/);
    }
    for (const file of [project.poster, project.preview, project.video].filter(Boolean)) {
      assert.ok(fs.existsSync(path.join(root, file)), file);
    }
  }
  for (const [, src] of page.matchAll(/(?:src|data-src)="(assets\/[^"]+)"/g)) {
    assert.ok(fs.existsSync(path.join(root, src)), src);
  }
});

test("each project has a distinct local logo in the static list", () => {
  const images = [...page.matchAll(/<span class="mark (?:brand|art)"><img src="(assets\/(?:brand|studies)\/[^"]+)" alt=""/g)];
  assert.equal(images.length, projects.length);
  const paths = images.map(match => match[1]);
  assert.equal(new Set(paths).size, projects.length);
  for (const src of paths) assert.ok(fs.statSync(path.join(root, src)).size > 0, src);
});

test("seven public games and studies retain their original dates and destinations", () => {
  const sites = {
    "riftbrawl": "2026-12-21",
    "azure-flight-jk72": "2026-12-14",
    "shoal-sea-turtle": "2026-12-12",
    "palmeraie-camel-ride-jk": "2026-12-12",
    "drift-whale-shark-journey": "2026-12-12",
    "poppy-shark": "2026-12-05",
    "mantaray-anatomy": "2026-09-09",
  };
  for (const [slug, date] of Object.entries(sites)) {
    const url = `https://${slug}.joshuasknott.chatgpt.site`;
    assert.deepEqual(projects.filter(p => p.visit === url).map(p => p.date), [date]);
  }
});

test("each society has a direct link to its own source", () => {
  for (const name of ["ai", "business", "neurotech"]) {
    const project = projects.find(p => p.id === "surrey-" + name);
    assert.equal(project.source, "https://github.com/joshuasknott/surrey" + name);
  }
});
