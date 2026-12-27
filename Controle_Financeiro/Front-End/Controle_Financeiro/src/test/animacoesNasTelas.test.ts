import { describe, expect, it } from "vitest";

import { lerArquivo, listarArquivos } from "./arquivos";

const telas = listarArquivos("src", (c) => c.endsWith(".tsx") && !c.endsWith(".test.tsx"));

describe("animações em todas as telas", () => {
  it("todo título de tela, card ou janela usa o degradê", () => {
    // Na página de versão estes dois são rótulos de uma lista, não títulos.
    const rotulos = ["{nome}", "Última mudança na main"];
    const semDegrade = telas.flatMap((c) =>
      [...lerArquivo(c).matchAll(/<h[12]\b[\s\S]*?<\/h[12]>/g)]
        .map(([titulo]) => titulo)
        .filter((titulo) => !titulo.includes("titulo-degrade") && !titulo.includes("sr-only") && !rotulos.some((rotulo) => titulo.includes(`>${rotulo}<`)))
        .map((titulo) => `${c}: ${titulo}`),
    );
    expect(semDegrade).toEqual([]);
  });

  it("as telas com menu têm as ondas, e as outras, a aurora", () => {
    const comFundoProprio = telas.filter((c) => /min-h-screen[^"]*bg-oceano/.test(lerArquivo(c)));
    expect(comFundoProprio).toEqual(["src/Components/TelaCentral.tsx", "src/Components/layout.tsx"]);
    expect(lerArquivo("src/Components/TelaCentral.tsx")).toContain("<FundoAurora />");
    expect(lerArquivo("src/Components/layout.tsx")).toContain("<FundoOndas />");
  });

  it("os cards de todas as telas entram com animação", () => {
    const paginas = ["src/Pages/index.tsx", "src/Pages/Cartao.tsx", "src/Components/SecoesEmAbas.tsx", "src/Pages/ImpostoDeRenda.tsx", "src/Components/AnaliseGastos.tsx", "src/Components/AbaInvestimentos.tsx", "src/Components/CardDaAnalise.tsx", "src/Components/TelaCentral.tsx"];
    for (const c of paginas) expect(lerArquivo(c), c).toContain("<Entrada");
  });

  it("os totais em destaque contam", () => {
    const comTotais = ["FaixaTotais", "AnaliseGastos", "ProventosEmArea", "CardFatura", "ModalGastosCategoria"].map((nome) => `src/Components/${nome}.tsx`);
    for (const c of [...comTotais, "src/Pages/ImpostoDeRenda.tsx"]) expect(lerArquivo(c), c).toContain("<ValorAnimado");
  });
});
