import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { InternalAxiosRequestConfig } from "axios";
import { AxiosError, AxiosHeaders } from "axios";
import { api, ehRotaPublicaDeAuth } from "./ApiService";
import { reaproveitar, temRespostaRecente } from "./respostasRecentes";
import { lerTelaDepoisDoLogin } from "../Utils/telaDepoisDoLogin";
import { lerEmailPendente } from "../Utils/emailPendente";
import { erroDaApi } from "../test/erroDaApi";
import { chavesGuardadas, entrarComDadosGuardados, entrarNaConta } from "../test/sessao";

function jwtVencido(): string {
  const payload = btoa(JSON.stringify({ exp: 1 })).replace(/=+$/, "");
  return `cabecalho.${payload}.assinatura`;
}

describe("ApiService: rotas públicas de autenticação", () => {
  const hrefOriginal = window.location.href;

  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
    window.history.replaceState(null, "", hrefOriginal);
  });

  it("reconhece as rotas públicas de autenticação", () => {
    expect(ehRotaPublicaDeAuth("/auth/redefinir-senha")).toBe(true);
    expect(ehRotaPublicaDeAuth("/auth/esqueci-senha")).toBe(true);
    expect(ehRotaPublicaDeAuth("/auth/login")).toBe(true);
    expect(ehRotaPublicaDeAuth("/auth/confirmar-email")).toBe(true);
    expect(ehRotaPublicaDeAuth("/lembretes/desligar")).toBe(true);
    expect(ehRotaPublicaDeAuth("/contato")).toBe(true);
    expect(ehRotaPublicaDeAuth("/auth/enviar-confirmacao")).toBe(false);
    expect(ehRotaPublicaDeAuth("/categorias")).toBe(false);
  });

  it("não manda o token salvo nem redireciona quando ele está vencido numa rota pública", async () => {
    localStorage.setItem("token", jwtVencido());
    let configEnviada: InternalAxiosRequestConfig | undefined;

    await api.post("/auth/redefinir-senha", {}, {
      adapter: async (config) => {
        configEnviada = config;
        return { data: null, status: 204, statusText: "", headers: {}, config };
      },
    });

    expect(configEnviada?.headers.Authorization).toBeUndefined();
    expect(localStorage.getItem("token")).not.toBeNull();
  });

  it("um 401 em /auth/redefinir-senha não leva para o login", async () => {
    window.history.replaceState(null, "", "/redefinir-senha");

    await expect(
      api.post("/auth/redefinir-senha", {}, {
        adapter: async (config) => {
          throw new AxiosError("401", "ERR_BAD_REQUEST", config, null, {
            data: {},
            status: 401,
            statusText: "",
            headers: new AxiosHeaders(),
            config,
          });
        },
      }),
    ).rejects.toBeInstanceOf(AxiosError);

    expect(window.location.pathname).toBe("/redefinir-senha");
  });
});

describe("ApiService: e-mail não confirmado", () => {
  const jwtValido = `cabecalho.${btoa(JSON.stringify({ exp: Date.now() / 1000 + 3600 }))}.assinatura`;

  it("abre o modal, mantém a sessão e não entrega o erro à tela", async () => {
    localStorage.setItem("token", jwtValido);
    const naTela = vi.fn();

    api
      .get("/categorias", { adapter: async () => Promise.reject(erroDaApi(403, "Confirme seu e-mail.", { codigo: "EMAIL_NAO_CONFIRMADO" })) })
      .then(naTela, naTela);

    await vi.waitFor(() => expect(lerEmailPendente()).toBe(true));
    await Promise.resolve();
    expect(naTela).not.toHaveBeenCalled();
    expect(localStorage.getItem("token")).toBe(jwtValido);
  });

  it("outro 403 continua chegando à tela, sem modal", async () => {
    localStorage.setItem("token", jwtValido);

    await expect(api.get("/categorias", { adapter: async () => Promise.reject(erroDaApi(403, "Proibido.")) })).rejects.toBeInstanceOf(AxiosError);

    expect(lerEmailPendente()).toBe(false);
  });
});

describe("ApiService: fim da sessão", () => {
  // Já no login, para o jsdom não tentar trocar de página.
  beforeEach(() => window.history.replaceState(null, "", "/login"));
  afterEach(() => window.history.replaceState(null, "", "/"));

  it("um 401 apaga o login e os últimos dados guardados", async () => {
    entrarComDadosGuardados();

    await expect(api.get("/transacoes", { adapter: async () => Promise.reject(erroDaApi(401, "Sessão encerrada.")) })).rejects.toBeInstanceOf(AxiosError);

    expect(localStorage.getItem("token")).toBeNull();
    expect(chavesGuardadas()).toEqual([]);
  });

  it("o login vencido apaga os últimos dados guardados, sem chamar a API", async () => {
    entrarComDadosGuardados();
    localStorage.setItem("token", jwtVencido());
    const adapter = vi.fn();

    await expect(api.get("/transacoes", { adapter })).rejects.toThrow("Token expirado");

    expect(adapter).not.toHaveBeenCalled();
    expect(chavesGuardadas()).toEqual([]);
  });
});

describe("ApiService: tela para depois do login", () => {
  afterEach(() => window.history.replaceState(null, "", "/"));

  it("guarda a tela em que a pessoa estava, mesmo com dois pedidos recusados", async () => {
    // O jsdom não troca de página e avisa isso no console.
    vi.spyOn(console, "error").mockImplementation(() => {});
    window.history.replaceState(null, "", "/?aba=cartoes&fatura=2026-11");
    entrarNaConta("1");
    const recusar = () => api.get("/transacoes", { adapter: async () => Promise.reject(erroDaApi(401, "Sessão encerrada.")) }).catch(() => {});

    await Promise.all([recusar(), recusar()]);
    expect(lerTelaDepoisDoLogin()).toEqual({ caminho: "/?aba=cartoes&fatura=2026-11", loginTerminou: true });
  });

  it("um 401 já no login não guarda nada", async () => {
    window.history.replaceState(null, "", "/login");
    entrarNaConta("1");
    await api.get("/transacoes", { adapter: async () => Promise.reject(erroDaApi(401, "Sessão encerrada.")) }).catch(() => {});
    expect(lerTelaDepoisDoLogin()).toBeNull();
  });
});

describe("ApiService: respostas recentes", () => {
  const responder = async (config: InternalAxiosRequestConfig) => ({ data: {}, status: 200, statusText: "", headers: {}, config });
  const guardarMetas = () => reaproveitar("/metas", async () => []);

  beforeEach(async () => {
    entrarNaConta("1");
    await guardarMetas();
  });

  it("uma leitura não descarta nada", async () => {
    await api.get("/transacoes", { adapter: responder });

    expect(temRespostaRecente("/metas")).toBe(true);
  });

  it.each(["post", "put", "patch", "delete"])("um %s descarta tudo, inclusive o que chegou enquanto ele era gravado", async (method) => {
    await api.request({
      url: "/transacoes/1",
      method,
      adapter: async (config) => {
        expect(temRespostaRecente("/metas")).toBe(false);
        await guardarMetas();
        return responder(config);
      },
    });

    expect(temRespostaRecente("/metas")).toBe(false);
  });

  it("uma gravação que falha também descarta", async () => {
    const adapter = async (config: InternalAxiosRequestConfig) => {
      await guardarMetas();
      throw new AxiosError("caiu a conexão", "ERR_NETWORK", config);
    };
    await expect(api.post("/transacoes", {}, { adapter })).rejects.toBeInstanceOf(AxiosError);

    expect(temRespostaRecente("/metas")).toBe(false);
  });

  it("um pedido parado por falta de e-mail confirmado não segura os próximos", async () => {
    const consultar = () =>
      reaproveitar("/transacoes", () => api.get("/transacoes", { adapter: async () => Promise.reject(erroDaApi(403, "Confirme.", { codigo: "EMAIL_NAO_CONFIRMADO" })) }));
    void consultar();
    await vi.waitFor(() => expect(lerEmailPendente()).toBe(true));

    expect(await reaproveitar("/transacoes", async () => ["agora"])).toEqual(["agora"]);
  });
});
