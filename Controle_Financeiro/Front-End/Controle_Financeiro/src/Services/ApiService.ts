import axios, { AxiosError } from "axios";
import { definirEmailPendente } from "../Utils/emailPendente";
import { limparSessao } from "../Utils/sessao";
import { guardarTelaDepoisDoLogin } from "../Utils/telaDepoisDoLogin";
import { tokenExpirado } from "../Utils/token";
import { descartarRespostas } from "./respostasRecentes";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

let redirecionandoParaLogin = false;

function redirecionarParaLogin(): void {
  limparSessao();

  const { pathname, search } = window.location;
  if (pathname === "/login") return;

  // A cada recusa, porque o limparSessao acima também esquece a tela.
  guardarTelaDepoisDoLogin({ caminho: pathname + search, loginTerminou: true });

  if (!redirecionandoParaLogin) {
    redirecionandoParaLogin = true;
    window.location.href = "/login";
  }
}

const ROTAS_PUBLICAS_DE_AUTH = ["/auth/login", "/auth/google", "/auth/register", "/auth/esqueci-senha", "/auth/redefinir-senha", "/auth/confirmar-email", "/lembretes/desligar", "/contato"];

// Rotas de autenticação que funcionam sem login: não levam o token salvo
// e um erro nelas não manda para a tela de login.
export function ehRotaPublicaDeAuth(url?: string): boolean {
  if (!url) return false;

  let caminho: string;
  try {
    caminho = new URL(url, api.defaults.baseURL || window.location.origin).pathname;
  } catch {
    caminho = url;
  }

  caminho = caminho.replace(/\/+$/, "").toLowerCase();
  return ROTAS_PUBLICAS_DE_AUTH.some((rota) => caminho.endsWith(rota));
}

/** Uma gravação pode mudar qualquer lista, então todas são buscadas de novo depois dela. */
function descartarSeGravou(metodo?: string) {
  if (metodo?.toLowerCase() !== "get") descartarRespostas();
}

api.interceptors.request.use(
  (config) => {
    descartarSeGravou(config.method);
    const token = localStorage.getItem("token");

    if (!token || ehRotaPublicaDeAuth(config.url)) {
      return config;
    }

    if (tokenExpirado(token)) {
      redirecionarParaLogin();

      return Promise.reject(new axios.CanceledError("Token expirado"));
    }

    config.headers.Authorization = `Bearer ${token}`;

    return config;
  },
  (error) => Promise.reject(error),
);

api.interceptors.response.use(
  (response) => {
    descartarSeGravou(response.config.method);
    return response;
  },
  (error: AxiosError<{ codigo?: string }>) => {
    // Mesmo com erro: a gravação pode ter dado certo e só a resposta se perdeu.
    descartarSeGravou(error.config?.method);

    if (error.response?.status === 401 && !ehRotaPublicaDeAuth(error.config?.url)) {
      redirecionarParaLogin();
    }

    // Quem já estava logado: abre o modal e mantém a sessão. A tela que fez o pedido sai do ar,
    // então ele fica sem resposta, para ela não mostrar um aviso de erro por cima do modal.
    if (error.response?.status === 403 && error.response.data?.codigo === "EMAIL_NAO_CONFIRMADO") {
      definirEmailPendente(true);
      // Este pedido nunca termina, então ninguém mais pode esperar por ele.
      descartarRespostas();
      return new Promise<never>(() => {});
    }

    return Promise.reject(error);
  },
);
