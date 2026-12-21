import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FaixaTotais } from "./FaixaTotais";

const normalizar = (texto: string | null) => (texto ?? "").replace(/\s/g, " ");

describe("FaixaTotais", () => {
  it("mostra os quatro totais, o percentual da receita gasto e a quantidade de lançamentos", () => {
    render(<FaixaTotais receitas={6200} despesas={2900} investimentos={500} saldo={2800} quantidadeLancamentos={4} />);

    expect(normalizar(screen.getByTestId("valor-receitas").textContent)).toBe("R$ 6.200,00");
    expect(normalizar(screen.getByTestId("valor-despesas").textContent)).toBe("R$ 2.900,00");
    expect(normalizar(screen.getByTestId("valor-investimentos").textContent)).toBe("R$ 500,00");
    expect(normalizar(screen.getByTestId("valor-saldo").textContent)).toBe("R$ 2.800,00");
    expect(screen.getByText("Despesas · 47%")).toBeInTheDocument();
    expect(screen.getByTestId("resumo-lancamentos")).toHaveTextContent("4 lançamentos · 47% da receita gasta");
  });

  it("não mostra percentual sem receita e usa singular com um lançamento", () => {
    render(<FaixaTotais receitas={0} despesas={300} investimentos={0} saldo={-300} quantidadeLancamentos={1} />);

    expect(screen.getByText("Despesas")).toBeInTheDocument();
    expect(screen.getByTestId("resumo-lancamentos")).toHaveTextContent(/^1 lançamento$/);
    expect(screen.getByTestId("valor-saldo")).toHaveClass("text-despesa-clara");
  });

  it("põe o saldo em bloco escuro e os totais em grade 2x2 no celular", () => {
    render(<FaixaTotais receitas={100} despesas={0} investimentos={0} saldo={100} quantidadeLancamentos={1} />);

    expect(screen.getByTestId("indicador-saldo")).toHaveClass("bg-abismo");
    expect(screen.getByTestId("valor-saldo")).toHaveClass("text-receita-clara");
    expect(screen.getByTestId("grade-totais")).toHaveClass("grid", "grid-cols-2", "md:flex");
  });
});
