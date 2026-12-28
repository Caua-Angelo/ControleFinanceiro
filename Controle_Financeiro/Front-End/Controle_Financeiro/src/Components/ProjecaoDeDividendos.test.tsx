import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { entrarNaConta } from "../test/sessao";
import { ProjecaoDeDividendos } from "./ProjecaoDeDividendos";

const abrir = (oculto = false) => render(<ProjecaoDeDividendos investido={16806} taxa={12} daConta oculto={oculto} />);
const linha = () => screen.getByRole("slider", { name: "Mês da simulação" });
const lida = () => linha().getAttribute("aria-valuetext")!.replace(/\s/g, " ");
const colunas = () => within(screen.getByRole("list", { name: "Proventos por mês" })).getAllByRole("listitem").map((coluna) => coluna.textContent!.replace(/\s/g, " "));
const ver = (grafico: string) => userEvent.click(screen.getByRole("button", { name: grafico }));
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
  it("mostra um gráfico por vez, com os mesmos dados", async () => {
    abrir();
    await digitar("Investir por mês", "2.500");
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Seu patrimôniodaqui a 5 anos");
    expect(screen.getByRole("button", { name: "Patrimônio" })).toHaveAttribute("aria-pressed", "true");
    expect(lida()).toBe("dezembro de 2031: R$ 230.471");

    await ver("Proventos");
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Seus proventosdaqui a 5 anos");
    expect(screen.queryByRole("slider")).not.toBeInTheDocument();
    expect(colunas()).toEqual(["1 anoR$ 504", "2 anosR$ 881", "3 anosR$ 1.303", "4 anosR$ 1.775", "5 anosR$ 2.305"]);
    const alturas = screen.getAllByTestId("coluna").map((coluna) => parseFloat(coluna.style.height));
    expect(alturas).toEqual([...alturas].sort((a, b) => a - b));
    expect(screen.getByLabelText("Investir por mês")).toHaveValue("2.500");
  });

  it("começa com o que a conta já tem investido e diz de onde vem a taxa", () => {
    const { unmount } = abrir();
    expect(screen.getByLabelText("Já tenho investido")).toHaveValue("16.806");
    expect(screen.getByText(/É uma estimativa/)).toHaveTextContent("12% ao ano em proventos, o que os seus investimentos pagaram nos últimos 12 meses.");
    unmount();

    render(<ProjecaoDeDividendos investido={0} taxa={12} daConta={false} oculto={false} />);
    expect(screen.getByText(/É uma estimativa/)).toHaveTextContent("12% ao ano em proventos, só como exemplo");
  });

  it("muda o valor inicial, o tempo, a variação e o reinvestimento", async () => {
    abrir();
    await digitar("Tempo", "10");
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("daqui a 10 anos");
    expect(linha()).toHaveAttribute("aria-valuemax", "120");

    await digitar("Tempo", "1");
    await digitar("Investir por mês", "0");
    await digitar("Já tenho investido", "1.000");
    await digitar("Variação anual", "-10");
    await userEvent.click(screen.getByRole("checkbox", { name: "Reinvestir dividendos" }));
    expect(lida()).toBe("dezembro de 2027: R$ 900");
    await ver("Proventos");
    expect(colunas().at(-1)).toBe("1 anoR$ 9");
  });

  it("avisa do valor inválido e mantém o gráfico", async () => {
    abrir();
    await digitar("Tempo", "80");

    expect(screen.getByLabelText("Tempo")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Tempo")).toHaveAccessibleDescription("Use um número inteiro de 1 a 40.");
    // O 8 já era um tempo válido.
    expect(linha()).toHaveAttribute("aria-valuemax", "96");
  });

  it("lembra as escolhas, e um campo apagado volta ao valor inicial", async () => {
    const { unmount } = abrir();
    await digitar("Tempo", "10");
    await digitar("Já tenho investido", "50.000");
    unmount();

    abrir();
    expect(screen.getByLabelText("Tempo")).toHaveValue("10");
    expect(screen.getByLabelText("Já tenho investido")).toHaveValue("50.000");
    await userEvent.clear(screen.getByLabelText("Já tenho investido"));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    await userEvent.tab();
    expect(screen.getByLabelText("Já tenho investido")).toHaveValue("16.806");
  });

  it("com o olhinho fechado, esconde os resultados, a taxa da conta e o já investido, mas não as escolhas", async () => {
    abrir(true);
    expect(lida()).not.toMatch(/R\$\s*\d/);
    expect(screen.getByTestId("ficha").textContent).not.toMatch(/R\$\s*\d/);
    for (const marca of screen.getAllByTestId("mes-do-eixo")) expect(marca.textContent).not.toMatch(/R\$\s*\d/);
    expect(screen.getByText(/É uma estimativa/)).toHaveTextContent("usa ••% ao ano");
    expect(screen.getByLabelText("Já tenho investido")).toHaveValue("••••");
    expect(screen.getByLabelText("Investir por mês")).toHaveValue("500");
    await ver("Proventos");
    for (const coluna of colunas()) expect(coluna).toMatch(/anos?R\$ ••••$/);
  });
});
