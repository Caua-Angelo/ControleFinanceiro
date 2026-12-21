import { render, screen, within } from "@testing-library/react";
import dayjs from "dayjs";
import { describe, expect, it, vi } from "vitest";

import { CardEvolucao, type MesDaEvolucao } from "./CardEvolucao";

function meses(de: string, quantidade: number): MesDaEvolucao[] {
  return Array.from({ length: quantidade }, (_, i) => {
    const data = dayjs(`${de}-01`).add(i, "month");
    return { mes: data.format("MM/YY"), chave: data.format("YYYY-MM"), receita: 1000, despesa: 400, investimento: 100, gasto: 400, sobra: 600, percentualGasto: 40 };
  });
}

describe("CardEvolucao no gráfico expandido", () => {
  it("mostra os controles de período no cabeçalho e uma coluna por mês do período", () => {
    render(
      <CardEvolucao
        dadosPorMes={meses("2026-07", 6)}
        controles={<button type="button">24m</button>}
        mesSelecionado="2026-12"
        escolherMesDoGrafico={vi.fn()}
        mesDisponivel={() => true}
        telaPequena={false}
      />,
    );

    const cabecalho = screen.getByRole("heading", { name: "Evolução financeira" }).closest("section") as HTMLElement;
    expect(within(cabecalho).getByRole("button", { name: "24m" })).toBeInTheDocument();
    expect(within(screen.getByTestId("meses-evolucao")).getAllByRole("button")).toHaveLength(6);
  });

  it("com 36 meses, o gráfico fica mais largo que a área e rola na horizontal", () => {
    render(
      <CardEvolucao dadosPorMes={meses("2024-01", 36)} mesSelecionado="2026-12" escolherMesDoGrafico={vi.fn()} mesDisponivel={() => true} telaPequena={false} />,
    );

    expect(within(screen.getByTestId("meses-evolucao")).getAllByRole("button")).toHaveLength(36);
    expect(screen.getByTestId("rolagem-evolucao")).toHaveClass("overflow-x-auto");
    expect(parseInt(screen.getByTestId("grafico-evolucao").style.minWidth, 10)).toBe(36 * 46);
  });
});
