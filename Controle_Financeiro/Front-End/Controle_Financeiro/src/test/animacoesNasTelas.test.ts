import { describe, expect, it } from "vitest";

import { lerArquivo, listarArquivos } from "./arquivos";

const telas = listarArquivos("src", (c) => c.endsWith(".tsx") && !c.endsWith(".test.tsx"));

describe("animações em todas as telas", () => {
  it("todo título de tela, card ou janela usa o degradê", () => {
    // Na página de versão estes dois são rótulos de uma lista, não títulos.
    // Os das páginas Conheça e Contato ficam direto sobre a aurora, onde o lilás do degradê teria pouco contraste com o roxo.
    const rotulos = ["{nome}", "Última mudança na main", "Tudo do seu mês, num lugar só.", "Fale com a gente"];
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
    expect(comFundoProprio).toEqual(["src/Components/PaginaAberta.tsx", "src/Components/TelaCentral.tsx", "src/Components/layout.tsx"]);
    for (const c of ["src/Components/TelaCentral.tsx", "src/Components/PaginaAberta.tsx"]) expect(lerArquivo(c), c).toContain("<FundoAurora />");
    expect(lerArquivo("src/Components/layout.tsx")).toContain("<FundoOndas />");
  });

  it("os cards de todas as telas entram com animação", () => {
    const paginas = ["src/Pages/index.tsx", "src/Pages/Cartao.tsx", "src/Components/SecoesEmAbas.tsx", "src/Pages/ImpostoDeRenda.tsx", "src/Components/AnaliseGastos.tsx", "src/Components/AbaInvestimentos.tsx", "src/Components/SuaCarteira.tsx", "src/Components/CardDaAnalise.tsx", "src/Components/TelaCentral.tsx", "src/Pages/ConhecaPage.tsx", "src/Pages/ContatoPage.tsx"];
    for (const c of paginas) expect(lerArquivo(c), c).toContain("<Entrada");
  });

  it("a barra que enche fica parada para quem desligou as animações", () => {
    expect(lerArquivo("src/index.css")).toMatch(/@utility enche-parte \{\s*@media \(prefers-reduced-motion: no-preference\) \{\s*animation: encher /);
  });

  it("os totais em destaque contam", () => {
    const comTotais = ["FaixaTotais", "AnaliseGastos", "ProventosEmArea", "SuaCarteira", "CardFatura", "ModalGastosCategoria"].map((nome) => `src/Components/${nome}.tsx`);
    for (const c of [...comTotais, "src/Pages/ImpostoDeRenda.tsx"]) expect(lerArquivo(c), c).toContain("<ValorAnimado");
  });
});
