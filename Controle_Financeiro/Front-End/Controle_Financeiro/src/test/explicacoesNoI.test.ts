import { expect, it } from "vitest";
import { readdirSync } from "node:fs";

import { lerArquivo } from "./arquivos";

// Padrão do site: o que só explica fica num "i" (componente Informacao), e não escrito na tela.
const TELAS = ["src/Components", "src/Pages"].flatMap((pasta) =>
  readdirSync(pasta)
    .filter((nome) => nome.endsWith(".tsx") && !nome.includes(".test."))
    .map((nome) => `${pasta}/${nome}`),
);

/** O que a pessoa precisa ver sem procurar: a regra da senha, o resumo da repetição escolhida e o que não tem volta. */
const SEMPRE_A_VISTA = ["ajuda-senha-nova", "ajuda-repetir", "Apaga a conta e tudo que está nela. Não dá para desfazer."];

it("nenhum card nem campo tem explicação fixa na tela", () => {
  const fixas = TELAS.flatMap((tela) => [...lerArquivo(tela).matchAll(/<p id="(ajuda-[^"]+)"|descricao="([^"]+)"/g)].map(([, ajuda, descricao]) => ajuda ?? descricao));
  expect(fixas.filter((texto) => !SEMPRE_A_VISTA.includes(texto))).toEqual([]);
});
