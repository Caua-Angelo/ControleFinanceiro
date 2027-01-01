import { afterEach, expect, it, vi } from "vitest";
import { enviarLinkParaConta, listarContas } from "./AdminUsuariosService";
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
