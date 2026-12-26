// Põe o modo claro ou escuro antes de a página aparecer, para não haver clarão. A mesma conta está em src/Utils/tema.ts.
(function () {
  var tema = null;
  try {
    tema = localStorage.getItem("tema");
  } catch {
    // Sem localStorage, vale o modo do aparelho.
  }
  if (tema !== "claro" && tema !== "escuro") tema = matchMedia("(prefers-color-scheme: dark)").matches ? "escuro" : "claro";
  document.documentElement.dataset.tema = tema;
  if (tema === "escuro") document.querySelector('meta[name="theme-color"]').setAttribute("content", "#0E1927");
})();
