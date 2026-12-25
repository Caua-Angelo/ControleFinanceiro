import { expect, it } from "vitest";

import { conexaoComApi } from "./conectarNaApi";

it("abre a conexão só com o endereço da API, sem o caminho", () => {
  expect(conexaoComApi("https://api.exemplo.test/api")).toEqual([
    { tag: "link", attrs: { rel: "preconnect", href: "https://api.exemplo.test", crossorigin: true }, injectTo: "head" },
  ]);
});

it.each([undefined, "", "/api"])("sem endereço completo (%s), não muda a página", (url) => {
  expect(conexaoComApi(url)).toEqual([]);
});
