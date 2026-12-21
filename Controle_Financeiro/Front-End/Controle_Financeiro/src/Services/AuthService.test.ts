import { beforeEach, describe, expect, it, vi } from "vitest";

const post = vi.fn();
vi.mock("./ApiService", () => ({ api: { post: (...args: unknown[]) => post(...args) } }));

import { pedirRecuperacaoSenha, redefinirSenha } from "./AuthService";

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
