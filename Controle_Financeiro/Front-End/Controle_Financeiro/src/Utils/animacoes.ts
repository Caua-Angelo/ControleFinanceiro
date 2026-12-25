/** Falso quando a pessoa desligou as animações no aparelho, ou quando o navegador não sabe dizer o que está na tela. */
export function animacoesLigadas(): boolean {
  if (typeof IntersectionObserver === "undefined") return false;
  return !window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
}
