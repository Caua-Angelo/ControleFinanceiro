import { describe, expect, it } from "vitest";

import { lerArquivo } from "./arquivos";

describe("animações em todas as telas", () => {
  it("os blocos de todas as telas entram com animação", () => {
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
