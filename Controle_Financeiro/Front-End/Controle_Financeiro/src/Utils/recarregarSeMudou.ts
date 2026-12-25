const CHAVE = "recarregou-por-versao";
const INTERVALO = 60_000;

/**
 * Depois de uma publicação, uma aba aberta pede telas que não existem mais. Recarregar busca a versão nova.
 * Só uma vez por minuto: sem internet, recarregar não resolve e viraria um laço.
 */
export function recarregarSeMudou(recarregar = () => window.location.reload()) {
  window.addEventListener("vite:preloadError", (evento) => {
    if (Date.now() - Number(sessionStorage.getItem(CHAVE) ?? 0) < INTERVALO) return;
    sessionStorage.setItem(CHAVE, String(Date.now()));
    evento.preventDefault();
    recarregar();
  });
}
