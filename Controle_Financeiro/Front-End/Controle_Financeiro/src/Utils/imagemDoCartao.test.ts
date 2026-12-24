import { describe, expect, it } from "vitest";

import { CARTOES_DISPONIVEIS, imagemDoCartao } from "./imagemDoCartao";

describe("imagemDoCartao", () => {
  it("acha a imagem pelo nome guardado no cadastro", () => {
    for (const cartao of CARTOES_DISPONIVEIS) expect(imagemDoCartao(cartao.imagem)).toBe(cartao.src);
  });

  it.each([undefined, null, "", "desconhecido.png"])("não tem imagem para %s", (imagem) => {
    expect(imagemDoCartao(imagem)).toBeUndefined();
  });
});
