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
async function enableAtlas() {
  const response = await fetch("studio/capabilities.json");
  if (!response.ok) throw new Error("Atlas unavailable");
  const capabilities = await response.json();
  const detail = document.getElementById("map-detail");
  let current = 0;
  let pinned = false;
  function select(index) {
    if (index === current) return;
    current = index;
    const item = capabilities[index];
    detail.querySelector("strong").textContent = item.title;
    detail.querySelector("p").textContent = item.description;
    detail.querySelector(".map-links").replaceChildren(
      ...[
        ...item.projects,
        { href: item.role.href, name: item.role.name + " pathway →" },
      ].map((project) => {
        const anchor = document.createElement("a");
        anchor.href = project.href;
        anchor.textContent = project.name;
        return anchor;
      }),
    );
    pins.forEach((pin, i) => {
      pin.setAttribute("aria-pressed", String(i === index));
      pin.tabIndex = i === index ? 0 : -1;
    });
  }
  pins.forEach((pin, i) => {
    pin.tabIndex = i === 0 ? 0 : -1;
    pin.addEventListener("click", () => {
      select(i);
      pinned = true;
    });
    pin.addEventListener("keydown", (event) => {
      const offsets = {
        ArrowRight: 1,
        ArrowDown: 1,
        ArrowLeft: -1,
        ArrowUp: -1,
      };
      if (!(event.key in offsets) && !["Home", "End"].includes(event.key))
        return;
      event.preventDefault();
      let next = (i + (offsets[event.key] || 0) + pins.length) % pins.length;
      if (event.key === "Home") next = 0;
      if (event.key === "End") next = pins.length - 1;
      pinned = true;
      pins[next].focus();
    });
    pin.addEventListener("focus", () => select(i));
    pin.addEventListener("pointerenter", (event) => {
      if (
        !pinned &&
        event.pointerType === "mouse" &&
        !document.querySelector(".atlas :focus")
      )
        select(i);
    });
  });
}
if (pins.length)
  enableAtlas().catch(() => {
    document.querySelector(".atlas-bar span:last-child").textContent =
      "Use the skills index below";
    pins.forEach((pin) => {
      pin.disabled = true;
    });
  });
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
