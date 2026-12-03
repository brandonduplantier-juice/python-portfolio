function exclusive(buttons, selected) {
  buttons.forEach((b) =>
    b.setAttribute("aria-pressed", String(b === selected)),
  );
}
const stages = document.querySelectorAll("[data-stage]");
function showStage(button) {
  exclusive(stages, button);
  document.querySelectorAll("[data-stage-panel]").forEach((panel, index) => {
    panel.inert = index !== Number(button.dataset.stage);
    panel.setAttribute("aria-hidden", String(panel.inert));
  });
}
stages.forEach((b) => b.addEventListener("click", () => showStage(b)));
showStage(stages[0]);
const units = document.querySelectorAll("[data-unit]");
units.forEach((button) =>
  button.addEventListener("click", () => {
    exclusive(units, button);
    const unit = button.dataset.unit;
    document.querySelectorAll("#traffic b").forEach((label, i) => {
      const visits = [927, 3020][i];
      const value =
        unit === "index"
          ? Math.round((visits / 927) * 100)
          : unit === "growth"
            ? visits - 927
            : visits;
      label.textContent = value.toLocaleString("en-US");
      const max =
        unit === "growth" ? 3020 - 927 : unit === "index" ? 326 : 3020;
      label.parentElement
        .querySelector("i")
        .style.setProperty("--bar", (100 * value) / max + "%");
    });
  }),
);
const steps = Array.from(document.querySelectorAll("#workflow li"));
const advance = document.getElementById("advance");
const fault = document.getElementById("fault");
const runState = document.getElementById("run-state");
const messages = [
  "Ready to execute the plan.",
  "Execution produced a sample result.",
  "Checking the sample result.",
  "Validation passed. The result is ready for review.",
  "Review complete. The simulated result is accepted.",
];
let stage = 0;
function updateWorkflow(message) {
  steps.forEach((item, i) => {
    if (i === stage) item.setAttribute("aria-current", "step");
    else item.removeAttribute("aria-current");
  });
  runState.textContent = message || messages[stage];
  advance.disabled = stage === steps.length - 1;
  fault.disabled = stage > 2;
  advance.textContent = stage === 2 ? "Validate result →" : "Next step →";
}
advance.addEventListener("click", () => {
  if (stage === 2 && fault.checked) {
    updateWorkflow(
      "Validation stopped. Clear the simulated fault and validate again.",
    );
  } else if (stage < steps.length - 1) {
    stage++;
    updateWorkflow();
  }
});
document.getElementById("restart").addEventListener("click", () => {
  stage = 0;
  fault.checked = false;
  updateWorkflow();
});
