/** Falso quando a pessoa desligou as animações no aparelho, ou quando o navegador não sabe dizer o que está na tela. */
export function animacoesLigadas(): boolean {
  if (typeof IntersectionObserver === "undefined") return false;
  return !window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
}

/** Quanto dura o círculo que espalha o modo novo pela tela (BotaoTema), em milissegundos. */
export const DURACAO_TROCA_DE_TEMA = 400;

/** Raio que cobre a tela inteira a partir do ponto (x, y): a distância até o canto mais longe. */
export function raioAteOCanto(x: number, y: number, largura: number, altura: number) {
  return Math.hypot(Math.max(x, largura - x), Math.max(y, altura - y));
}
