import { afterEach, expect, it, vi } from "vitest";
import { api } from "./ApiService";
import { enviarContato } from "./ContatoService";

afterEach(() => vi.restoreAllMocks());

it("manda os quatro campos para a rota de contato", async () => {
  const post = vi.spyOn(api, "post").mockResolvedValue({ data: null });
  const contato = { nome: "Ana", email: "ana@teste.com", assunto: "problema", mensagem: "Oi" } as const;

  await enviarContato(contato);

  expect(post).toHaveBeenCalledExactlyOnceWith("/contato", contato);
});
