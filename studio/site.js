const themeControl = document.querySelector(".theme");
function themeLabel() {
  const next =
    document.documentElement.dataset.theme === "light" ? "dark" : "light";
  themeControl.setAttribute("aria-label", "Switch to " + next + " theme");
  themeControl.title = themeControl.getAttribute("aria-label");
}
themeControl.hidden = false;
themeLabel();
themeControl.addEventListener("click", () => {
  const current = document.documentElement.dataset.theme;
  const next = current === "light" ? "dark" : "light";
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem("portfolio-theme", next);
  } catch {
    /* The theme still works for this visit. */
  }
  themeLabel();
});
const menu = document.querySelector(".menu-toggle");
const navigation = document.getElementById("main-nav");
const mobile = matchMedia("(max-width:760px)");
function toggleMenu(open) {
  navigation.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
}
function resizeMenu() {
  menu.hidden = !mobile.matches;
  toggleMenu(false);
}
resizeMenu();
mobile.addEventListener("change", resizeMenu);
menu.addEventListener("click", () =>
  toggleMenu(menu.getAttribute("aria-expanded") === "false"),
);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navigation.classList.contains("open")) {
    toggleMenu(false);
    menu.focus();
  }
});
navigation.addEventListener("click", () => toggleMenu(false));

const pins = Array.from(document.querySelectorAll("[data-cap]"));
function enableAtlas() {
  const panels = [...document.querySelectorAll(".map-panel")];
  const connections = [...document.querySelectorAll(".connections path")];
  let current = 0;
  function select(index) {
    if (index === current) return;
    current = index;
    panels.forEach((panel, i) => {
      panel.inert = i !== index;
      panel.setAttribute("aria-hidden", String(i !== index));
    });
    pins.forEach((pin, i) => {
      pin.setAttribute("aria-pressed", String(i === index));
      pin.tabIndex = i === index ? 0 : -1;
      connections[i]?.classList.toggle("selected", i === index);
    });
  }
  connections[0]?.classList.add("selected");
  pins.forEach((pin, i) => {
    pin.tabIndex = i === 0 ? 0 : -1;
    pin.addEventListener("click", () => select(i));
    pin.addEventListener("focus", () => select(i));
    pin.addEventListener("pointerenter", (event) => {
      // Never let a passing pointer replace the links a keyboard user is reading.
      if (event.pointerType === "mouse" && !document.querySelector(".atlas :focus")) select(i);
    });
    pin.addEventListener("keydown", (event) => {
      const offsets = {ArrowRight:1, ArrowDown:1, ArrowLeft:-1, ArrowUp:-1};
      if (!(event.key in offsets) && !["Home", "End"].includes(event.key)) return;
      event.preventDefault();
      let next = (i + (offsets[event.key] || 0) + pins.length) % pins.length;
      if (event.key === "Home") next = 0;
      if (event.key === "End") next = pins.length - 1;
      pins[next].focus();
    });
  });
}
if (pins.length) enableAtlas();
function revealFragment() {
  const hash = location.hash.slice(1);
  if (!hash) return;
  if (
    pins.length &&
    [
      "engineering",
      "development",
      "research",
      "client-work",
      "foundations",
      "filter-label",
      "filter-status",
      "skill-description",
    ].includes(hash)
  ) {
    location.replace("work.html#" + hash);
    return;
  }
  const target = document.getElementById(hash);
  const panel = target?.closest("details");
  if (panel && !panel.open) {
    panel.open = true;
    target.scrollIntoView();
  }
}
window.addEventListener("hashchange", revealFragment);
revealFragment();
