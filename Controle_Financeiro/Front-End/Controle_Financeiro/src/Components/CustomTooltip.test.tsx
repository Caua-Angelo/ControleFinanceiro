import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CustomTooltip, DadosDoMes } from "./CustomTooltip";

function renderizar(dados: { receita: number; despesa: number; investimento?: number; percentualGasto: number | null }) {
  const payload = [{ dataKey: "gasto", value: dados.despesa, name: "Gasto com despesas", payload: dados }];
  render(<CustomTooltip active payload={payload} label="12/26" />);
}

describe("CustomTooltip", () => {
  it("mostra receitas, despesas, investimentos e o % da receita gasto, sem saldo acumulado", () => {
    renderizar({ receita: 1000, despesa: 600, investimento: 100, percentualGasto: 60 });

    expect(screen.getByText("Receitas")).toBeInTheDocument();
    expect(screen.getByText("Despesas")).toBeInTheDocument();
    expect(screen.getByText("Investimentos")).toBeInTheDocument();
    expect(screen.getByText("% da receita gasto")).toBeInTheDocument();
    expect(screen.getByTestId("percentual-gasto")).toHaveTextContent("60%");
    expect(screen.queryByText("Saldo acumulado")).not.toBeInTheDocument();
  });

  it("destaca em vermelho quando a despesa passa da receita", () => {
    renderizar({ receita: 1000, despesa: 1500, percentualGasto: 150 });

    expect(screen.getByText("150%")).toHaveClass("text-despesa");
  });

  it("avisa quando o mês não teve receita", () => {
    renderizar({ receita: 0, despesa: 300, percentualGasto: null });

    expect(screen.getByTestId("percentual-gasto")).toHaveTextContent("—");
  });
});

describe("DadosDoMes", () => {
  it("mostra os quatro dados do mês", () => {
    render(<DadosDoMes receita={1000} despesa={600} investimento={100} percentualGasto={60} />);

    expect(screen.getByText("Receitas")).toBeInTheDocument();
    expect(screen.getByText("Despesas")).toBeInTheDocument();
    expect(screen.getByText("Investimentos")).toBeInTheDocument();
    expect(screen.getByTestId("percentual-gasto")).toHaveTextContent("60%");
  });
});
