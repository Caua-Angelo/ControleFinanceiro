import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { CaixaDoMes } from "./CaixaDoMes";

describe("CaixaDoMes", () => {
  it("mostra o mês e os dados dele, com o foco no X", () => {
    render(<CaixaDoMes chave="2026-12" receita={5000} despesa={650} investimento={1000} percentualGasto={13} onFechar={vi.fn()} />);

    const caixa = screen.getByRole("dialog", { name: "dezembro de 2026" });
    expect(caixa).toHaveTextContent("Receitas");
    expect(caixa).toHaveTextContent("Despesas");
    expect(caixa).toHaveTextContent("Investimentos");
    expect(screen.getByTestId("percentual-gasto")).toHaveTextContent("13%");
    expect(screen.getByTestId("sobrou-no-mes")).toHaveTextContent("R$ 3.350,00");
    expect(screen.getByRole("button", { name: "Fechar" })).toHaveFocus();
  });

  it("avisa para fechar pelo X, com Esc e com clique fora, mas não com clique dentro", async () => {
    const onFechar = vi.fn();
    const user = userEvent.setup();
    render(
      <div>
        <p>fora</p>
        <CaixaDoMes chave="2026-12" receita={5000} despesa={650} investimento={1000} percentualGasto={13} onFechar={onFechar} />
      </div>,
    );

    await user.click(screen.getByText("Receitas"));
    expect(onFechar).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Fechar" }));
    await user.keyboard("{Escape}");
    await user.click(screen.getByText("fora"));
    expect(onFechar).toHaveBeenCalledTimes(3);
  });
});
