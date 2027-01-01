// Ida ao Google e volta, com código de autorização e PKCE. Nenhum script do Google roda no site.

const CHAVE = "login-google";
const PAGINA_DO_GOOGLE = "https://accounts.google.com/o/oauth2/v2/auth";
export const TELA_DE_VOLTA = "/entrar-google";

interface Ida {
  state: string;
  nonce: string;
  verificador: string;
  manterConectado: boolean;
}

/** O que a API precisa para descobrir quem é a pessoa. */
export interface VoltaDoGoogle {
  codigo: string;
  verificador: string;
  nonce: string;
  site: string;
  manterConectado: boolean;
}

/** O código público do Octapod no Google. Sem ele, o botão não aparece. */
export function clienteDoGoogle(): string | undefined {
  return import.meta.env.VITE_GOOGLE_CLIENT_ID || undefined;
}

function base64Url(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes)).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

const aleatorio = () => base64Url(crypto.getRandomValues(new Uint8Array(32)));

/** Guarda os segredos deste pedido nesta aba e devolve o endereço da página do Google. */
export async function prepararIdaAoGoogle(cliente: string, manterConectado: boolean): Promise<string> {
  const ida: Ida = { state: aleatorio(), nonce: aleatorio(), verificador: aleatorio(), manterConectado };
  const desafio = base64Url(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ida.verificador))));
  sessionStorage.setItem(CHAVE, JSON.stringify(ida));

  const parametros = new URLSearchParams({
    client_id: cliente,
    redirect_uri: window.location.origin + TELA_DE_VOLTA,
    response_type: "code",
    scope: "openid email profile",
    state: ida.state,
    nonce: ida.nonce,
    code_challenge: desafio,
    code_challenge_method: "S256",
    prompt: "select_account",
  });
  return `${PAGINA_DO_GOOGLE}?${parametros}`;
}

/** Nulo quando a pessoa desistiu ou quando a volta não é de um pedido feito nesta aba. */
export function lerVoltaDoGoogle(busca: string): VoltaDoGoogle | null {
  const parametros = new URLSearchParams(busca);
  const codigo = parametros.get("code");
  try {
    const ida = JSON.parse(sessionStorage.getItem(CHAVE) ?? "null") as Ida | null;
    if (!codigo || !ida?.state || parametros.get("state") !== ida.state) return null;
    return { codigo, verificador: ida.verificador, nonce: ida.nonce, site: window.location.origin, manterConectado: ida.manterConectado };
  } catch {
    return null;
  }
}

/** Cada pedido vale uma vez. Também tira o código do endereço, para ele não ficar no histórico. */
export function esquecerIdaAoGoogle() {
  try {
    sessionStorage.removeItem(CHAVE);
  } catch {
    // Nada foi guardado.
  }
  window.history.replaceState(window.history.state, "", window.location.pathname);
}
