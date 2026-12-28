import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { entrarNaConta } from "../test/sessao";
import { ProjecaoDeDividendos } from "./ProjecaoDeDividendos";

const abrir = (oculto = false) => render(<ProjecaoDeDividendos investido={16806} taxa={12} daConta oculto={oculto} />);
const linha = () => screen.getByRole("slider", { name: "Mês da simulação" });
const lida = () => linha().getAttribute("aria-valuetext")!.replace(/\s/g, " ");
const colunas = () => within(screen.getByRole("list", { name: "Proventos de cada ano" })).getAllByRole("listitem").map((coluna) => coluna.textContent!.replace(/\s/g, " "));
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
    expect(colunas()).toEqual([
      "1º ano Patrimônio total: R$ 50.438,96 R$ 319,06 média por mêsR$ 3.828,69 total no ano",
      "2º ano Patrimônio total: R$ 88.107,89 R$ 673,51 média por mêsR$ 8.082,08 total no ano",
      "3º ano Patrimônio total: R$ 130.297,08 R$ 1.070,49 média por mêsR$ 12.845,88 total no ano",
      "4º ano Patrimônio total: R$ 177.548,97 R$ 1.515,11 média por mêsR$ 18.181,34 total no ano",
      "5º ano Patrimônio total: R$ 230.471,09 R$ 2.013,09 média por mêsR$ 24.157,05 total no ano",
    ]);
    // No celular, os mesmos valores ficam numa tabela.
    const linhas = within(screen.getByRole("table", { name: "Proventos de cada ano" })).getAllByRole("row").map((l) => l.textContent!.replace(/\s/g, " "));
    expect(linhas).toHaveLength(6);
    expect([linhas[0], linhas[5]]).toEqual(["AnoMédia por mêsTotal no ano", "5º anoR$ 2.013,09R$ 24.157,05"]);
    const alturas = screen.getAllByTestId("coluna").map((coluna) => Number(/\* ([\d.]+)/.exec(coluna.style.height)![1]));
    expect(alturas).toEqual([...alturas].sort((a, b) => a - b));
    expect(screen.getByLabelText("Investir por mês")).toHaveValue("2.500");
  });

  it("começa com o que a conta já tem investido e diz de onde vem a taxa", () => {
    const { unmount } = abrir();
    expect(screen.getByLabelText("Já tenho investido")).toHaveValue("16.806");
    expect(screen.getByText(/É uma estimativa/)).toHaveTextContent("Ela conta 0% de variação e 12% de dividendos por ano, o que os seus investimentos pagaram nos últimos 12 meses.");
    unmount();

    render(<ProjecaoDeDividendos investido={0} taxa={12} daConta={false} oculto={false} />);
    expect(screen.getByText(/É uma estimativa/)).toHaveTextContent("12% de dividendos por ano, só como exemplo");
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
    expect(colunas().at(-1)).toBe("1º ano Patrimônio total: R$ 900,00 R$ 9,53 média por mêsR$ 114,40 total no ano");
  });

  it("deixa trocar os dividendos por ano, e o campo apagado volta à taxa da conta", async () => {
    abrir();
    await digitar("Investir por mês", "0");
    await digitar("Tempo", "1");
    await digitar("Já tenho investido", "1.000");
    await digitar("Dividendos por ano", "6,5");
    await userEvent.click(screen.getByRole("checkbox", { name: "Reinvestir dividendos" }));
    expect(screen.getByText(/É uma estimativa/)).toHaveTextContent("Ela conta 0% de variação e 6,5% de dividendos por ano.");
    await ver("Proventos");
    expect(colunas()).toEqual(["1º ano Patrimônio total: R$ 1.000,00 R$ 5,42 média por mêsR$ 65,00 total no ano"]);

    await userEvent.clear(screen.getByLabelText("Dividendos por ano"));
    await userEvent.tab();
    expect(screen.getByLabelText("Dividendos por ano")).toHaveValue("12");
    expect(colunas()).toEqual(["1º ano Patrimônio total: R$ 1.000,00 R$ 10,00 média por mêsR$ 120,00 total no ano"]);
  });

  it("mostra o patrimônio da coluna com o mouse em cima ou pelo teclado", async () => {
    abrir();
    await digitar("Investir por mês", "2.500");
    await ver("Proventos");
    const coluna = screen.getByRole("button", { name: /^5º ano/ });
    const etiqueta = within(coluna).getByTestId("patrimonio-da-coluna");
    expect(etiqueta).toHaveTextContent(/^Patrimônio total: R\$ 230\.471,\d\d$/);
    // Fechada, ela continua disponível para o leitor de tela.
    expect(etiqueta).toHaveClass("sr-only");
    await userEvent.hover(coluna);
    expect(etiqueta).not.toHaveClass("sr-only");
    await userEvent.unhover(coluna);
    expect(etiqueta).toHaveClass("sr-only");
    act(() => coluna.focus());
    expect(etiqueta).not.toHaveClass("sr-only");
  });

  it("explica a variação anual com o mouse em cima, ao entrar no campo, e fecha com Esc", async () => {
    abrir();
    const campo = screen.getByLabelText("Variação anual");
    const ajuda = document.getElementById(campo.getAttribute("aria-describedby")!)!;
    expect(ajuda).toHaveTextContent(/^Só a valorização: .* Não some os dividendos aqui/);
    expect(ajuda).toHaveClass("hidden");
    await userEvent.hover(campo);
    expect(ajuda).not.toHaveClass("hidden");
    await userEvent.unhover(campo);
    expect(ajuda).toHaveClass("hidden");

    await userEvent.click(campo);
    expect(ajuda).not.toHaveClass("hidden");
    await userEvent.keyboard("{Escape}");
    expect(ajuda).toHaveClass("hidden");
  });

  it("o mouse leva a linha de uma borda à outra, e a curva termina no último ano", () => {
    // No jsdom o gráfico tem 1.200 de largura e começa em 0.
    abrir();
    expect(screen.getByTestId("curva").getAttribute("d")).toMatch(/^M0\.0 .*L1200\.0 [\d.]+$/);
    fireEvent.pointerMove(linha(), { clientX: 0, pointerType: "mouse" });
    expect(linha()).toHaveAttribute("aria-valuenow", "0");
    fireEvent.pointerMove(linha(), { clientX: 1199, pointerType: "mouse" });
    expect(linha()).toHaveAttribute("aria-valuenow", "60");
    fireEvent.pointerMove(linha(), { clientX: 1160, pointerType: "mouse" });
    expect(linha()).toHaveAttribute("aria-valuenow", "58");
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
    expect(screen.getByText(/É uma estimativa/)).toHaveTextContent("••% de dividendos por ano");
    expect(screen.getByLabelText("Já tenho investido")).toHaveValue("••••");
    expect(screen.getByLabelText("Dividendos por ano")).toHaveValue("••");
    expect(screen.getByLabelText("Dividendos por ano")).toHaveAccessibleDescription(/recebeu ••% nos/);
    expect(screen.getByLabelText("Investir por mês")).toHaveValue("500");
    await ver("Proventos");
    expect(screen.getByRole("table").textContent).not.toMatch(/R\$\s*\d/);
    for (const coluna of colunas()) expect(coluna).toMatch(/^\dº ano Patrimônio total: R\$ •••• R\$ •••• média por mêsR\$ •••• total no ano$/);
  });
});
