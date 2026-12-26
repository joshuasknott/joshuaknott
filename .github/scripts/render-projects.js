// Keep index.html deployable as-is. Edit #project-data, then run this file once.
const { readFileSync, writeFileSync } = require("node:fs");
const { join } = require("node:path");

const symbols = {
  arrow: "M5 19 19 5M5 5h14v14",
  down: "m6 9 6 6 6-6",
  play: "M8 5v14l11-7Z",
  photo: "M3 4h18v16H3zM3 16l5-5 5 5 3-3 5 5M16 8h.01",
};
const esc = (s) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
const svg = (id) => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${symbols[id]}"/></svg>`;
const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
function render(project, position) {
  const { id, date, category, icon } = project;
  const [year, month, day] = date.split("-");
  const label = `${day ? Number(day) + " " : ""}${months[Number(month) - 1]} ${year}`;
  const destination = project.visit || project.source;
  const name = esc(project.name);
  const hasNote = !destination && !project.poster;
  const brand = icon.includes(".");
  const path = brand ? "brand/" + icon : "studies/" + icon + ".svg";
  const mark = `<img src="assets/${path}" alt="" width="44" height="44"${position > 9 ? ' loading="lazy"' : ""}>`;
  const iconClass = brand ? "brand" : "art";
  const preview = `href="${esc(project.video || project.poster || "")}" data-project="${id}" aria-haspopup="dialog"`;
  const ext = `target="_blank" rel="noopener noreferrer"`;
  const picture = `<span class="mark ${iconClass}">${mark}</span>`;
  const title = `<span class="copy"><strong>${name}</strong><span>${esc(project.description)}</span></span>`;
  const main = hasNote ? title : `<a class="primary" ${destination ? `href="${esc(destination)}" ${ext}` : preview}>${title}</a>`;
  const source = project.showSource ? `<a class="utility" href="${esc(project.source)}" ${ext} aria-label="${name} source on GitHub" title="Source on GitHub"><img alt="" src="assets/icons/github.svg" width="17" height="17"></a>` : "";
  const action = project.poster && destination ?
    `<a class="utility project-card__visual" ${preview} aria-label="Preview ${name}" title="${project.video ? "Watch walkthrough" : "View screenshot"}">${svg(project.video ? "play" : "photo")}</a>` : "";
  const arrow = svg(hasNote ? "down" : destination ? "arrow" : "play");
  const content = `<span class="metadata"><time datetime="${date}">${label}</time><span class="kind">${esc(project.kind)}</span></span>
          ${picture}
          ${main}
          <span class="tools">${source}${action}<span class="direction">${arrow}</span></span>`;
  const inner = hasNote ?
    `<details><summary class="row">${content}</summary><p class="note">${esc(project.detail)}</p></details>` :
    `<div class="row">${content}</div>`;
  return `        <li class="project-card" id="${id}" data-category="${category}">
          ${inner}
        </li>`;
}
const pattern = /<script type="application\/json" id="project-data">([\s\S]+?)<\/script>/;
function renderPage(page) {
  const projects = JSON.parse(page.match(pattern)[1]);
  const rows = projects.map(render).join("\n");
  return page.replace(/<!-- projects:start -->[\s\S]+?<!-- projects:end -->/,
    `<!-- projects:start -->\n${rows}\n        <!-- projects:end -->`)
    .replace(/(<span id="total">)\d+(<\/span>)/, `$1${projects.length}$2`);
}
if (require.main === module) {
  const path = join(__dirname, "../..", "index.html");
  const page = readFileSync(path, "utf8");
  writeFileSync(path, renderPage(page));
}
module.exports = { renderPage, pattern };
