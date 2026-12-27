import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { TotaisDoMes } from "../Utils/historicoTotais";
import { CurvasDaAnalise } from "./CurvasDaAnalise";

const mes = (i: number, despesas: number, investimentos: number): TotaisDoMes => ({ chave: `2026-${String(i).padStart(2, "0")}`, receitas: 0, despesas, investimentos, saldo: 0 });
const abrir = (meses: TotaisDoMes[], oculto = false) => render(<CurvasDaAnalise meses={meses} oculto={oculto} />);
const destaques = () => screen.getAllByTestId("ponto-destaque").map((ponto) => ponto.textContent);

describe("CurvasDaAnalise", () => {
  it.each([3, 6, 12])("desenha as duas curvas com um ponto por mês em %i meses", (quantidade) => {
    abrir(Array.from({ length: quantidade }, (_, i) => mes(i + 1, 1000 + i, 100 + i)));

    expect(screen.getAllByTestId("curva")).toHaveLength(2);
    expect(screen.getAllByTestId(/^ponto/)).toHaveLength(quantidade * 2);
  });

  it("deixa escritos o maior, o menor e o último valor de cada curva", () => {
    abrir([mes(6, 2800, 650), mes(7, 2900, 780), mes(8, 3745, 150), mes(9, 3010, 820), mes(10, 3090, 700)]);

    expect(destaques()).toEqual(["2.800", "3.745", "150", "820", "3.090", "700"]);
  });

  it("diz os valores de todos os meses para o leitor de tela", () => {
    const { container } = abrir([mes(6, 2800, 650), mes(7, 2900, 0)]);

    const itens = [...container.querySelectorAll("ul.sr-only li")].map((item) => item.textContent!.replace(/\s/g, " "));
    expect(itens).toEqual(["junho de 2026: gastos R$ 2.800,00, investimentos R$ 650,00", "julho de 2026: gastos R$ 2.900,00, investimentos R$ 0,00"]);
  });

  it("escreve o número em cima da bolinha, mesmo perto do zero e da outra curva", () => {
    abrir([mes(6, 290, 960), mes(7, 280, 150), mes(8, 224, 530), mes(9, 520, 0), mes(10, 1590, 3540), mes(11, 2273, 5704)]);

    const numeros = screen.getAllByTestId("ponto-destaque").map((ponto) => within(ponto).getByTestId("numero"));
    expect(numeros.map((numero) => [numero.textContent, numero.style.bottom])).toEqual([
      ["224", "10px"],
      ["0", "10px"],
      ["2.273", "10px"],
      ["5.704", "10px"],
    ]);
  });

  it("com um mês só, mostra um ponto por série, sem linha", () => {
    abrir([mes(11, 900, 300)]);

    expect(screen.queryAllByTestId("curva")).toHaveLength(0);
    expect(destaques()).toEqual(["900", "300"]);
  });

  it("não quebra com tudo zerado", () => {
    const { container } = abrir([mes(6, 0, 0), mes(7, 0, 0)]);
    expect(container.innerHTML).not.toContain("NaN");
  });

  it("escondida, mantém as curvas sem nenhum número", () => {
    const { container } = abrir([mes(6, 2800, 650), mes(7, 2900, 780)], true);

    expect(screen.getAllByTestId("curva")).toHaveLength(2);
    expect(container.textContent!.replace(/2026/g, "")).not.toMatch(/\d/);
  });
});
