try {
  if (localStorage.getItem("portfolio-theme") === "light")
    document.documentElement.dataset.theme = "light";
} catch {
  /* Storage can be unavailable in a private browsing context. */
}
