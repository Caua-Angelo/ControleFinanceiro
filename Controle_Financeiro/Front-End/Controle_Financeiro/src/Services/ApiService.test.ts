import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { InternalAxiosRequestConfig } from "axios";
import { AxiosError, AxiosHeaders } from "axios";
import { api, ehRotaPublicaDeAuth } from "./ApiService";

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
