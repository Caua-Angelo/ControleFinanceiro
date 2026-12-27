import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const MODELO_NA_API = "../../Back-End/ControleFinanceiro.Data/Services/ConteudoEmail.cs";

it("a imagem usada nos e-mails está publicada pelo site", () => {
  const caminho = /CaminhoDaImagem = "([^"]+)"/.exec(readFileSync(MODELO_NA_API, "utf-8"))?.[1];

  const imagem = readFileSync(`public${caminho}`);

  expect(imagem.toString("latin1", 1, 4)).toBe("PNG");
});
