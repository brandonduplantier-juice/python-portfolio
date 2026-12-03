const artifact = document.body.hasAttribute("data-artifact-viewer");
const parameter = artifact ? "artifact" : "resume";
const select = document.getElementById(artifact ? "artifact-choice" : "resume-choice");
const requested = new URLSearchParams(location.search).get(parameter) || select.options[0].value;
const key = [...select.options].some(option => option.value === requested) ? requested : select.options[0].value;
select.value = key;
const file = artifact ? `samples/${key}.pdf` : key === "general" ? "resume.pdf" : `resumes/${key}.pdf`;
const label = select.selectedOptions[0].textContent;
document.title = `${label} — Brandon Duplantier`;
document.querySelector("h1").textContent = label;
for (const id of ["pdf-native", "pdf-download"]) document.getElementById(id).href = file;
select.addEventListener("change", () => { location.href = `${artifact ? "artifact-viewer" : "resume-viewer"}.html?${parameter}=${select.value}`; });
const status = document.getElementById("pdf-status");
try {
  const { getDocument, GlobalWorkerOptions } = await import("./pdf.mjs");
  GlobalWorkerOptions.workerSrc = new URL("./pdf.worker.mjs", import.meta.url).href;
  const pdf = await getDocument({ url: file, isEvalSupported: false }).promise;
  const pages = document.getElementById("pdf-pages");
  const transcript = document.querySelector("#pdf-text div");
  for (let number = 1; number <= pdf.numPages; number++) {
    const page = await pdf.getPage(number);
    const viewport = page.getViewport({ scale: 1.65 });
    const figure = document.createElement("figure");
    const canvas = document.createElement("canvas");
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", `${label}, page ${number}. Full text follows below.`);
    const caption = document.createElement("figcaption");
    caption.textContent = `Page ${number} of ${pdf.numPages}`;
    figure.append(canvas, caption);
    pages.append(figure);
    await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
    canvas.dataset.rendered = "true";
    const text = await page.getTextContent();
    const paragraph = document.createElement("p");
    paragraph.textContent = text.items.map(item => item.str + (item.hasEOL ? "\n" : " ")).join("");
    transcript.append(paragraph);
  }
  document.getElementById("pdf-text").hidden = false;
  status.textContent = `${pdf.numPages} readable PDF ${pdf.numPages === 1 ? "page" : "pages"}. Download the original for printing or sharing.`;
  document.documentElement.dataset.pdfReady = "true";
} catch (error) {
  console.warn("Resume renderer unavailable:", error.message);
  status.textContent = "Inline viewing is unavailable in this browser. Use Download PDF above, or Open original PDF in your browser’s viewer.";
  document.documentElement.dataset.pdfReady = "error";
}
