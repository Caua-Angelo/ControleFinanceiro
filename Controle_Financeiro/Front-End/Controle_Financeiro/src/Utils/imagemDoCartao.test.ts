/// <reference types="node" />
import { statSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { listarArquivos, raizDoFront } from "../test/arquivos";
import { CARTOES_DISPONIVEIS, imagemDoCartao } from "./imagemDoCartao";

describe("imagemDoCartao", () => {
  it("acha a imagem pelo nome guardado no cadastro", () => {
    for (const cartao of CARTOES_DISPONIVEIS) expect(imagemDoCartao(cartao.imagem)).toBe(cartao.src);
  });

  it("nenhuma imagem de cartão passa de 15 KB", () => {
    const imagens = listarArquivos("src/assets/Cartoes", () => true);
    expect(imagens).toHaveLength(CARTOES_DISPONIVEIS.length);
    for (const imagem of imagens) expect(statSync(join(raizDoFront, imagem)).size, imagem).toBeLessThanOrEqual(15 * 1024);
  });

  it.each([undefined, null, "", "desconhecido.png"])("não tem imagem para %s", (imagem) => {
    expect(imagemDoCartao(imagem)).toBeUndefined();
  });
});
