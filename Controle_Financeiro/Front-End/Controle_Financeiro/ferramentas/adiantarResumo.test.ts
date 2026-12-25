import { expect, it } from "vitest";

import { arquivosDoResumo } from "./adiantarResumo";

const resumo = { fileName: "assets/resumo.js", facadeModuleId: "C:\\site\\src\\Pages\\index.tsx", imports: ["assets/app.js", "assets/datas.js"] };
const app = { fileName: "assets/app.js", facadeModuleId: "C:\\site\\index.html", isEntry: true };
const datas = { fileName: "assets/datas.js", imports: ["assets/resumo.js"] };
const graficos = { fileName: "assets/graficos.js" };

it("adianta o Resumo e o que ele usa, sem o primeiro arquivo nem os gráficos", () => {
  const pedacos = Object.fromEntries([app, resumo, datas, graficos].map((pedaco) => [pedaco.fileName, pedaco]));

  expect(arquivosDoResumo(pedacos)).toEqual(["assets/resumo.js", "assets/datas.js"]);
});

it("quebra o build se a tela mudar de lugar, em vez de perder a velocidade sem aviso", () => {
  expect(() => arquivosDoResumo({ "assets/app.js": app })).toThrow("src/Pages/index.tsx");
});
