import { beforeEach, describe, expect, it, vi } from "vitest";

const post = vi.fn();
vi.mock("./ApiService", () => ({ api: { post: (...args: unknown[]) => post(...args) } }));

import { confirmarEmail, enviarConfirmacao, login, loginGoogle, logout, pedirRecuperacaoSenha, redefinirSenha } from "./AuthService";
import { chavesGuardadas, entrarComDadosGuardados, entrarNaConta } from "../test/sessao";
import { reaproveitar, temRespostaRecente } from "./respostasRecentes";
import { lerEmailPendente } from "../Utils/emailPendente";

describe("AuthService: recuperação de senha", () => {
  beforeEach(() => {
    post.mockReset();
  });

  it("pede a recuperação na rota esqueci-senha e devolve a mensagem da API", async () => {
    post.mockResolvedValue({ data: { mensagem: "mensagem neutra" } });

    await expect(pedirRecuperacaoSenha("fulano@exemplo.com")).resolves.toBe("mensagem neutra");
    expect(post).toHaveBeenCalledWith("/auth/esqueci-senha", { email: "fulano@exemplo.com" });
  });

  it("troca a senha na rota redefinir-senha com o token e a nova senha", async () => {
    post.mockResolvedValue({ data: null });

    await redefinirSenha("tok123", "senhaNova123");
    expect(post).toHaveBeenCalledWith("/auth/redefinir-senha", { token: "tok123", novaSenha: "senhaNova123" });
  });
});

describe("AuthService: login pelo Google", () => {
  it("manda o código à API e guarda o login", async () => {
    post.mockReset().mockResolvedValue({ data: { token: "jwt-google", emailConfirmado: true } });
    const volta = { codigo: "c", verificador: "v", nonce: "n", site: "https://octapod.com.br", manterConectado: true };

    await loginGoogle(volta);

    expect(post).toHaveBeenCalledExactlyOnceWith("/auth/google", volta);
    expect(localStorage.getItem("token")).toBe("jwt-google");
    expect(lerEmailPendente()).toBe(false);
  });
});

describe("AuthService: confirmação de e-mail", () => {
  beforeEach(() => {
    post.mockReset();
  });

  it.each([
    [false, true],
    [true, false],
    [undefined, false], // API antiga, que não manda o campo
  ])("login com emailConfirmado %s guarda pendente = %s", async (emailConfirmado, pendente) => {
    post.mockResolvedValue({ data: { token: "jwt", emailConfirmado } });

    await login("ana@teste.com", "senha1234");

    expect(localStorage.getItem("token")).toBe("jwt");
    expect(lerEmailPendente()).toBe(pendente);
  });

  it.each([
    [undefined, false],
    [false, false],
    [true, true],
  ])("login com manter conectado %s envia %s para a API", async (escolha, enviado) => {
    post.mockResolvedValue({ data: { token: "jwt" } });

    await login("ana@teste.com", "senha1234", escolha);

    expect(post).toHaveBeenCalledWith("/auth/login", { email: "ana@teste.com", senha: "senha1234", manterConectado: enviado });
  });

  it("entrar esquece a escolha de tema que não foi enviada, para não gravar em outra conta", async () => {
    post.mockResolvedValue({ data: { token: "jwt" } });
    localStorage.setItem("tema-pendente", "1");

    await login("ana@teste.com", "senha1234");

    expect(localStorage.getItem("tema-pendente")).toBeNull();
  });

  it("sair apaga o token e o aviso de e-mail pendente", async () => {
    post.mockResolvedValue({ data: { token: "jwt", emailConfirmado: false } });
    await login("ana@teste.com", "senha1234");

    logout();

    expect(localStorage.getItem("token")).toBeNull();
    expect(lerEmailPendente()).toBe(false);
  });

  it.each([
    ["sair", async () => logout()],
    ["entrar", () => login("bia@teste.com", "senha1234")],
  ])("%s apaga os últimos dados e as respostas recentes", async (_, acao) => {
    post.mockResolvedValue({ data: { token: "jwt" } });
    entrarComDadosGuardados();
    expect(chavesGuardadas()).toHaveLength(1);
    await reaproveitar("/metas", async () => []);

    await acao();

    expect(chavesGuardadas()).toEqual([]);
    entrarNaConta("1");
    expect(temRespostaRecente("/metas")).toBe(false);
  });

  it("confirma e pede o link nas rotas certas", async () => {
    post.mockResolvedValue({ data: null });

    await confirmarEmail("tok123");
    await enviarConfirmacao();

    expect(post).toHaveBeenNthCalledWith(1, "/auth/confirmar-email", { token: "tok123" });
    expect(post).toHaveBeenNthCalledWith(2, "/auth/enviar-confirmacao");
  });
});
