// Keep index.html deployable as-is. Edit #project-data, then run this file once.
const { readFileSync, writeFileSync } = require("node:fs");
const { join } = require("node:path");

const symbols = {
  plug: "M8 3v5m8-5v5M5 8h14v3a7 7 0 0 1-14 0ZM12 18v3",
  paper: "M4 5h14v14H5a2 2 0 0 1-2-2V5Zm14 4h3v8a2 2 0 0 1-2 2h-2M7 9h7M7 12h3m3 0h1M7 15h3m3 0h1",
  cube: "m3 7 9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5m-9 5v10",
  frame: "M3 4h18v16H3zM3 9h18M7 4v5m2 5 2 2 4-4",
  network: "M9 4h6v5H9zM3 15h6v5H3zm12 0h6v5h-6zM12 9v3m-6 3v-3h12v3",
  book: "M12 6C8 4 6 4 3 5v14c3-1 5-1 9 1 4-2 6-2 9-1V5c-3-1-5-1-9 1Zm0 0v14",
  layers: "m2 8 10-5 10 5-10 5ZM2 12l10 5 10-5M2 16l10 5 10-5",
  spark: "m10 4 2.4 6.6L19 13l-6.6 2.4L10 22l-2.4-6.6L1 13l6.6-2.4ZM19 2v6m-3-3h6",
  moon: "M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14ZM17 3v6m-3-3h6",
  calendar: "M4 5h16v15H4zM4 10h16M8 3v4m8-4v4m-8 7h2m4 0h2",
  planet: "M18 8A7 7 0 0 0 5 13m1 3a7 7 0 0 0 13-5M7 8C-6 18 6 19 17 12c9-6 4-8 0-6",
  code: "m7 8-5 4 5 4m10-8 5 4-5 4m-3-12-4 16",
  film: "M3 5h18v14H3zM7 5v14M17 5v14M3 10h4m-4 4h4m10-4h4m-4 4h4",
  pen: "m4 15 12-12 5 5L9 20l-6 1ZM13 6l5 5M4 15l5 5",
  ball: "M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0ZM12 8l4 3-1.5 5h-5L8 11Zm0 0V3m4 8 4-2M8 11 4 9m5 7-2 3m8-3 2 3",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6",
  lock: "M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3m-4 4v3",
  bag: "M5 8h14l1 13H4zM9 11V6a3 3 0 0 1 6 0v5",
  terminal: "M3 4h18v16H3zM7 9l3 3-3 3m6 0h4",
  voice: "M3 10v4m4-8v12m5-15v18m5-14v10m4-7v4",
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
  const mark = symbols[icon] ? svg(icon) :
    `<img src="assets/${path}" alt="" width="44" height="44"${position > 9 ? ' loading="lazy"' : ""}>`;
  const iconClass = symbols[icon] ? "glyph" : brand ? "brand" : "art";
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
