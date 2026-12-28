import { describe, expect, it } from "vitest";

import { lerArquivo } from "./arquivos";

const importsDiretos = (caminho: string) => lerArquivo(caminho).match(/^import .* from .*$/gm) ?? [];

describe("primeiro carregamento", () => {
  it("o app só traz junto o login e a página não encontrada; as outras telas são baixadas ao abrir", () => {
    const telas = importsDiretos("src/app.tsx").filter((linha) => linha.includes("./Pages/"));

    expect(telas.map((linha) => linha.match(/Pages\/(\w+)/)?.[1]).sort()).toEqual(["LoginPage", "NaoEncontradaPage"]);
  });

  it("a Visão geral não traz junto as janelas nem as outras abas", () => {
    const imports = importsDiretos("src/Pages/index.tsx").filter((linha) => !linha.startsWith("import type"));

    expect(imports.join("\n")).not.toMatch(/\/(GestaoTransacoes|AbaInvestimentos|AnaliseGastos|Modal(NovaTransacao|EditarLancamento|Importar|Exportar|Limites))"/);
  });

  it("a Visão geral não traz junto a biblioteca dos gráficos de barras", () => {
    const imports = importsDiretos("src/Pages/index.tsx").join("\n");

    expect(imports).not.toMatch(/recharts|CardFatura|CardEvolucao"/);
  });

  it("mostra o polvo até o app carregar, em vez de uma tela branca", () => {
    const pagina = new DOMParser().parseFromString(lerArquivo("index.html"), "text/html");

    expect(pagina.querySelector("#root img")?.getAttribute("src")).toBe("/favicon.svg");
  });
});
