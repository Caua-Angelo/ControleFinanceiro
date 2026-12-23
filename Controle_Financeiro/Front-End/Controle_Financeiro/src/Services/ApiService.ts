import axios, { AxiosError } from "axios";
import { definirEmailPendente } from "../Utils/emailPendente";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

let redirecionandoParaLogin = false;

function tokenExpirado(token: string): boolean {
  try {
    const partes = token.split(".");

    if (partes.length !== 3) {
      return true;
    }

    // Converte Base64URL para Base64 antes de decodificar.
    const payloadBase64 = partes[1].replace(/-/g, "+").replace(/_/g, "/");

    const payloadDecodificado = atob(payloadBase64.padEnd(payloadBase64.length + ((4 - (payloadBase64.length % 4)) % 4), "="));

    const payload = JSON.parse(payloadDecodificado);

    if (typeof payload.exp !== "number") {
      return true;
    }

    // Margem de 30 segundos para evitar requisições no limite da expiração.
    return payload.exp * 1000 <= Date.now() + 30_000;
  } catch {
    return true;
  }
}

function limparSessao(): void {
  localStorage.removeItem("token");
}

function redirecionarParaLogin(): void {
  limparSessao();

  if (window.location.pathname !== "/login" && !redirecionandoParaLogin) {
    redirecionandoParaLogin = true;
    window.location.href = "/login";
  }
}

const ROTAS_PUBLICAS_DE_AUTH = ["/auth/login", "/auth/register", "/auth/esqueci-senha", "/auth/redefinir-senha", "/auth/confirmar-email"];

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

api.interceptors.request.use(
  (config) => {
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
  (response) => response,
  (error: AxiosError<{ codigo?: string }>) => {
    if (error.response?.status === 401 && !ehRotaPublicaDeAuth(error.config?.url)) {
      redirecionarParaLogin();
    }

    // Quem já estava logado: abre o modal e mantém a sessão. A tela que fez o pedido sai do ar,
    // então ele fica sem resposta, para ela não mostrar um aviso de erro por cima do modal.
    if (error.response?.status === 403 && error.response.data?.codigo === "EMAIL_NAO_CONFIRMADO") {
      definirEmailPendente(true);
      return new Promise<never>(() => {});
    }

    return Promise.reject(error);
  },
);
