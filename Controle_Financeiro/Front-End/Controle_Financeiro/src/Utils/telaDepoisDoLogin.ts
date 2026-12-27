const CHAVE = "depois-do-login";

export interface TelaGuardada {
  caminho: string;
  /** O login deixou de valer no meio do uso. Falso quando a pessoa só abriu um link sem estar logada. */
  loginTerminou: boolean;
}

/** Só aceita telas do próprio site, para um link não levar a pessoa a outro endereço. */
function caminhoInterno(caminho: unknown): caminho is string {
  if (typeof caminho !== "string" || !caminho.startsWith("/")) return false;
  try {
    const endereco = new URL(caminho, window.location.origin);
    return endereco.origin === window.location.origin && endereco.pathname !== "/login";
  } catch {
    return false;
  }
}

/** Guarda, só nesta aba do navegador, a tela que o login deve abrir. */
export function guardarTelaDepoisDoLogin(tela: TelaGuardada) {
  try {
    sessionStorage.setItem(CHAVE, JSON.stringify(tela));
  } catch {
    // Sem sessionStorage, o login abre a tela de sempre.
  }
}

export function lerTelaDepoisDoLogin(): TelaGuardada | null {
  try {
    const tela = JSON.parse(sessionStorage.getItem(CHAVE) ?? "null") as TelaGuardada | null;
    return tela && caminhoInterno(tela.caminho) ? tela : null;
  } catch {
    return null;
  }
}

export function esquecerTelaDepoisDoLogin() {
  try {
    sessionStorage.removeItem(CHAVE);
  } catch {
    // Nada foi guardado.
  }
}
