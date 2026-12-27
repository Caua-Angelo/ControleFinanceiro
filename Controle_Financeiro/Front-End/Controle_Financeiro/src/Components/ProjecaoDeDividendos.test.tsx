import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { entrarNaConta } from "../test/sessao";
import { ProjecaoDeDividendos } from "./ProjecaoDeDividendos";

const abrir = (oculto = false) => render(<ProjecaoDeDividendos investido={16806} oculto={oculto} />);
const linha = () => screen.getByRole("slider", { name: "Mês da projeção" });
const lida = () => linha().getAttribute("aria-valuetext")!.replace(/\s/g, " ");
const noFim = async () => {
  linha().focus();
  await userEvent.keyboard("{End}");
};
const digitar = async (campo: string, valor: string) => {
  await userEvent.clear(screen.getByLabelText(campo));
  await userEvent.type(screen.getByLabelText(campo), valor);
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(2026, 11, 27, 12) });
  entrarNaConta("1");
});
afterEach(() => vi.useRealTimers());

describe("ProjecaoDeDividendos", () => {
  it("começa com cinco anos, 12% reinvestidos e o que a conta já tem investido", async () => {
    abrir();
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Seus dividendosdaqui a 5 anos");
    expect(screen.getByLabelText("Já tenho investido")).toHaveValue("16.806");
    expect(screen.getByText(/^É uma estimativa/)).toHaveTextContent("12% ao ano em dividendos, todos reinvestidos, e variação de 0% ao ano");

    await noFim();
    expect(lida()).toBe("dezembro de 2031: R$ 2.305 por mês, com R$ 230.471 na carteira");
  });

  it("troca de aporte pelos botões", async () => {
    abrir();
    const aportes = within(screen.getByRole("group", { name: "Quanto você investe por mês" }));
    await userEvent.click(aportes.getByRole("button", { name: /3\.500/ }));
    await noFim();

    expect(lida()).toContain("R$ 3.108 por mês, com R$ 310.812");
    await waitFor(() => expect(screen.getByTestId("ficha").textContent!.replace(/\s/g, " ")).toContain("R$ 3.108Por mêsR$ 2.305Com 2.500"));
  });

  it("muda o tempo, as taxas e o reinvestimento", async () => {
    abrir();
    await digitar("Tempo", "10");
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("daqui a 10 anos");
    expect(linha()).toHaveAttribute("aria-valuemax", "120");

    await digitar("Tempo", "1");
    await digitar("Vou investir por mês", "0");
    await digitar("Já tenho investido", "1.000");
    await digitar("Dividendos por ano", "8");
    await digitar("Variação anual dos ativos", "-10");
    await userEvent.click(screen.getByRole("checkbox", { name: "Reinvestir os dividendos" }));
    await noFim();
    expect(lida()).toBe("dezembro de 2027: R$ 6 por mês, com R$ 900 na carteira");
    expect(screen.getByText(/^É uma estimativa/)).toHaveTextContent("8% ao ano em dividendos, sem reinvestir, e variação de -10% ao ano");
  });

  it("avisa do valor inválido e mantém o gráfico", async () => {
    abrir();
    await digitar("Tempo", "80");

    expect(screen.getByLabelText("Tempo")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Tempo")).toHaveAccessibleDescription("Use um número inteiro de 1 a 40.");
    // O 8 já era um tempo válido.
    expect(linha()).toHaveAttribute("aria-valuemax", "96");
  });

  it("lembra as escolhas e volta ao padrão", async () => {
    const { unmount } = abrir();
    await digitar("Tempo", "10");
    unmount();

    abrir();
    expect(screen.getByLabelText("Tempo")).toHaveValue("10");
    await digitar("Dividendos por ano", "abc");
    await userEvent.click(screen.getByRole("button", { name: "Voltar ao padrão" }));
    expect(screen.getByLabelText("Tempo")).toHaveValue("5");
    expect(screen.getByLabelText("Dividendos por ano")).toHaveValue("12");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("com o olhinho fechado, esconde os resultados e o já investido, mas não as escolhas", () => {
    abrir(true);
    expect(lida()).not.toMatch(/R\$\s*\d/);
    expect(screen.getByTestId("ficha").textContent).not.toMatch(/R\$\s*\d/);
    for (const marca of screen.getAllByTestId("mes-do-eixo")) expect(marca.textContent).not.toMatch(/R\$\s*\d/);
    expect(screen.getByLabelText("Já tenho investido")).toHaveValue("••••");
    expect(screen.getByLabelText("Vou investir por mês")).toHaveValue("2.500");
  });
});
