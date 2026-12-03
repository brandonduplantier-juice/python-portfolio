const skillDescriptions = {
  "all": "Explore paid work, independent development, research and coursework. The skill index explains scope and links supporting evidence.",
  "longevity": "Research on aging measurements and interventions, with population and evidence limitations.",
  "bioinformatics": "Computational analysis of biological data with documented methods and nonclinical boundaries.",
  "python": "Python data processing and current integration work. Professional Python integration work began in May 2026.",
  "sql": "Relational queries using joins, aggregation, CTEs and window functions.",
  "r": "Statistical programming represented in portfolio analysis.",
  "ml": "Model fitting and held-out evaluation in independent analytical research.",
  "power-bi": "Dashboard/reporting artifacts, without claiming production administration.",
  "tableau": "Interactive analytical dashboards and visual exploration.",
  "flask": "Python web applications and integration projects.",
  "pipelines": "Connecting systems while validating identifiers, inputs and failures.",
  "digital": "Website and campaign measurement with attribution limits.",
  "operational": "Record accuracy, workflow design, privacy and operational reporting.",
  "healthcare": "Public-data healthcare analysis and documented integration work, not clinical decision-making."
};
const form = document.getElementById("explorer");
const query = form.elements.q;
const facets = Array.from(form.querySelectorAll("select"));
const quickFilters = Array.from(form.querySelectorAll("button[data-filter]"));
const zones = Array.from(document.querySelectorAll(".zone"));
const projects = Array.from(
  document.querySelectorAll(".card[data-facets]"),
  (node) => ({
    node,
    tags: node.dataset.tags.split(" "),
    facets: JSON.parse(node.dataset.facets),
    search: (
      node.textContent +
      " " +
      Object.values(JSON.parse(node.dataset.facets)).flat().join(" ")
    ).toLowerCase(),
  }),
);
let technology = "all";
const statusText = document.getElementById("filter-status");
function render() {
  const words = query.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  let count = 0;
  for (const project of projects) {
    const show =
      (technology === "all" || project.tags.includes(technology)) &&
      words.every((word) => project.search.includes(word)) &&
      facets.every(
        (select) =>
          !select.value || project.facets[select.name].includes(select.value),
      );
    project.node.hidden = !show;
    if (show) count++;
  }
  for (const zone of zones)
    zone.hidden = !zone.querySelector(".card:not([hidden])");
  quickFilters.forEach((button) =>
    button.setAttribute(
      "aria-pressed",
      String(button.dataset.filter === technology),
    ),
  );
  statusText.textContent =
    "Showing " + count + " of " + projects.length + " projects";
  document.getElementById("empty").hidden = count !== 0;
  document.getElementById("skill-description").textContent = skillDescriptions[technology];
}
function saveFilters(replace = false) {
  const url = new URL(location.href);
  for (const [key, value] of new FormData(form)) {
    if (value.trim()) url.searchParams.set(key, value.trim());
    else url.searchParams.delete(key);
  }
  if (technology !== "all") url.searchParams.set("tag", technology);
  else url.searchParams.delete("tag");
  if (url.href !== location.href)
    history[replace ? "replaceState" : "pushState"](null, "", url);
  render();
}
function restore() {
  const params = new URLSearchParams(location.search);
  query.value = params.get("q") || "";
  for (const select of facets) select.value = params.get(select.name) || "";
  technology = quickFilters.some((b) => b.dataset.filter === params.get("tag"))
    ? params.get("tag")
    : "all";
  if (facets.some((select) => select.value))
    form.querySelector("details").open = true;
  render();
}
let editingSearch = false;
query.addEventListener("input", () => {
  saveFilters(editingSearch);
  editingSearch = true;
});
query.addEventListener("blur", () => {
  editingSearch = false;
});
form.addEventListener("submit", (event) => {
  event.preventDefault();
  saveFilters();
});
for (const select of facets)
  select.addEventListener("change", () => saveFilters());
for (const button of quickFilters)
  button.addEventListener("click", () => {
    technology = button.dataset.filter;
    saveFilters();
  });
function clearFilters() {
  technology = "all";
  query.value = "";
  facets.forEach((select) => {
    select.value = "";
  });
  saveFilters();
}
form.addEventListener("reset", (event) => {
  event.preventDefault();
  clearFilters();
});
document.querySelector(".portfolio-nav").addEventListener("click", (event) => {
  if (event.target.closest("a")) clearFilters();
});
window.addEventListener("popstate", restore);
restore();
