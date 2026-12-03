const directory = document.querySelector("#projects");
const form = directory.querySelector("form");
const search = form.elements.search;
const category = form.elements.category;
const groups = Array.from(directory.querySelectorAll("details"));
const entries = Array.from(directory.querySelectorAll("[data-categories]"), (row) => ({
  row,
  categories: JSON.parse(row.dataset.categories),
  words: (row.textContent + " " + row.dataset.search).toLocaleLowerCase(),
}));
const previousOpen = new Map();
let filtered = false;

function applyDirectoryFilters() {
  const terms = search.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const active = Boolean(terms.length || category.value);
  if (active && !filtered) {
    groups.forEach((group) => previousOpen.set(group, group.open));
  }
  let count = 0;
  for (const entry of entries) {
    const matches = (!category.value || entry.categories.includes(category.value))
      && terms.every((term) => entry.words.includes(term));
    entry.row.hidden = !matches;
    if (matches) count++;
  }
  for (const group of groups) {
    const visible = group.querySelectorAll("li:not([hidden])").length;
    group.hidden = visible === 0;
    group.querySelector(".category-count").textContent = String(visible);
    if (active && visible) group.open = true;
    else if (!active && filtered) group.open = previousOpen.get(group) ?? true;
  }
  filtered = active;
  directory.querySelector("[role=status]").textContent =
    count === entries.length ? "Showing all " + count + " case studies" : count + " of " + entries.length + " case studies";
  directory.querySelector(".no-results").hidden = count !== 0;
}
form.hidden = false;
form.addEventListener("submit", (event) => event.preventDefault());
search.addEventListener("input", applyDirectoryFilters);
category.addEventListener("change", applyDirectoryFilters);
form.addEventListener("reset", (event) => {
  event.preventDefault();
  search.value = "";
  category.value = "";
  applyDirectoryFilters();
  search.focus();
});
window.addEventListener("pageshow", applyDirectoryFilters);
