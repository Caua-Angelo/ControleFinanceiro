import { afterEach, expect, it, vi } from "vitest";
import { bloquearConta, desbloquearConta, desconectarConta, enviarLinkParaConta, excluirContaDoUsuario, listarContas } from "./AdminUsuariosService";
import { api } from "./ApiService";

afterEach(() => vi.restoreAllMocks());

it("busca as contas na rota do dono", async () => {
  const get = vi.spyOn(api, "get").mockResolvedValue({ data: [] });

  expect(await listarContas()).toEqual([]);
  expect(get).toHaveBeenCalledExactlyOnceWith("/admin/usuarios");
});

it.each(["confirmacao", "senha"] as const)("pede o link de %s da conta", async (tipo) => {
  const post = vi.spyOn(api, "post").mockResolvedValue({ data: null });

  await enviarLinkParaConta(7, tipo);

  expect(post).toHaveBeenCalledExactlyOnceWith(`/admin/usuarios/7/${tipo}`);
});

it("usa a rota de cada ação", async () => {
  const post = vi.spyOn(api, "post").mockResolvedValue({ data: null });
  const put = vi.spyOn(api, "put").mockResolvedValue({ data: null });
  const apagar = vi.spyOn(api, "delete").mockResolvedValue({ data: null });

  await desconectarConta(7);
  await bloquearConta(7);
  await desbloquearConta(7);
  await excluirContaDoUsuario(7, "ana@teste.com", "senha1234");

  expect(post).toHaveBeenCalledExactlyOnceWith("/admin/usuarios/7/desconectar");
  expect(put).toHaveBeenCalledExactlyOnceWith("/admin/usuarios/7/bloqueio");
  expect(apagar.mock.calls).toEqual([["/admin/usuarios/7/bloqueio"], ["/admin/usuarios/7", { data: { email: "ana@teste.com", senha: "senha1234" } }]]);
});
