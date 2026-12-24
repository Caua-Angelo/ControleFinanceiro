import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { CalendarioMes } from "./CalendarioMes";
import type { LancamentoDoDia, TipoEtiqueta } from "../Utils/calendario";

let n = 0;
const item = (data: string, descricao: string, valor: number, tipo: TipoEtiqueta): LancamentoDoDia => ({ chave: `t-${++n}`, data, descricao, valor, tipo });

const LANCAMENTOS = [
  item("2026-11-05", "Salário", 6200, "entrada"),
  item("2026-11-09", "Mercado", 700, "saida"),
  item("2026-11-10", "Aluguel", 1800, "saida"),
  item("2026-11-12", "Jantar", 180, "cartao"),
  item("2026-11-12", "Farmácia", 95.5, "saida"),
  item("2026-11-12", "Uber", 32, "saida"),
  item("2026-11-12", "Feira", 120, "cartao"),
  item("2026-11-20", "Tesouro Selic", 500, "investimento"),
];

const dia = (data: string) => document.querySelector(`[data-data="${data}"]`) as HTMLElement;

describe("CalendarioMes", () => {
  it("monta novembro de 2026 começando no domingo, com 30 dias e dias de outros meses vazios", () => {
    render(<CalendarioMes mes="2026-11" lancamentos={LANCAMENTOS} hoje="2026-12-20" />);

    const cabecalhos = screen.getAllByRole("columnheader").map((c) => c.textContent);
    expect(cabecalhos).toEqual(["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"]);

    const semanas = screen.getAllByTestId("semana");
    expect(within(semanas[0]).getAllByTestId("dia")[0]).toHaveAttribute("data-data", "2026-11-01");
    expect(screen.getAllByTestId("dia")).toHaveLength(30);
    expect(within(semanas[4]).getAllByTestId("dia-vazio")).toHaveLength(5);
  });

  it("mostra as etiquetas do dia com a cor do tipo, investimento em azul", () => {
    render(<CalendarioMes mes="2026-11" lancamentos={LANCAMENTOS} hoje="2026-12-20" />);

    const salario = within(dia("2026-11-05")).getByText("Salário").closest("[data-tipo]") as HTMLElement;
    expect(salario).toHaveAttribute("data-tipo", "entrada");
    expect(salario).toHaveClass("text-receita");
    expect(within(salario).getByText("+6.200")).toBeInTheDocument();

    const tesouro = within(dia("2026-11-20")).getByText("Tesouro Selic").closest("[data-tipo]") as HTMLElement;
    expect(tesouro).toHaveClass("text-investimento");
    expect(within(dia("2026-11-09")).getByText("Mercado").closest("[data-tipo]")).toHaveClass("text-despesa");
    expect(within(dia("2026-11-12")).getByText("Jantar").closest("[data-tipo]")).toHaveClass("text-tinta-escura");
  });

  it("mostra no máximo 2 etiquetas por dia e +N para o resto", () => {
    render(<CalendarioMes mes="2026-11" lancamentos={LANCAMENTOS} hoje="2026-12-20" />);

    const doze = dia("2026-11-12");
    expect(within(doze).getByText("Jantar")).toBeInTheDocument();
    expect(within(doze).getByText("Farmácia")).toBeInTheDocument();
    expect(within(doze).queryByText("Uber")).not.toBeInTheDocument();
    expect(within(doze).getByText("+2")).toBeInTheDocument();
    expect(doze).toHaveAccessibleName("12 de novembro: 4 lançamentos");
  });

  it("filtra pelos chips", async () => {
    render(<CalendarioMes mes="2026-11" lancamentos={LANCAMENTOS} hoje="2026-12-20" />);

    await userEvent.click(screen.getByRole("button", { name: "Cartão" }));

    expect(screen.getByRole("button", { name: "Cartão" })).toHaveAttribute("aria-pressed", "true");
    expect(within(dia("2026-11-12")).getByText("Jantar")).toBeInTheDocument();
    expect(within(dia("2026-11-12")).getByText("Feira")).toBeInTheDocument();
    expect(within(dia("2026-11-12")).queryByText("+2")).not.toBeInTheDocument();
    expect(within(dia("2026-11-05")).queryByText("Salário")).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Entradas" }));
    expect(within(dia("2026-11-05")).getByText("Salário")).toBeInTheDocument();
    expect(within(dia("2026-11-12")).queryByText("Jantar")).not.toBeInTheDocument();
  });

  it("marca o dia de hoje, já selecionado, e ao clicar num dia mostra a lista completa dele", async () => {
    render(<CalendarioMes mes="2026-11" lancamentos={LANCAMENTOS} hoje="2026-11-20" />);

    expect(dia("2026-11-20")).toHaveAttribute("aria-current", "date");
    expect(dia("2026-11-20")).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByTestId("lista-do-dia")).toHaveTextContent("Lançamentos de 20 de novembro");

    await userEvent.click(dia("2026-11-12"));

    expect(dia("2026-11-12")).toHaveAttribute("aria-pressed", "true");
    expect(dia("2026-11-12")).toHaveClass("border-tinta");
    expect(dia("2026-11-20")).toHaveAttribute("aria-pressed", "false");
    const lista = screen.getByTestId("lista-do-dia");
    expect(lista).toHaveTextContent("Lançamentos de 12 de novembro");
    for (const nome of ["Jantar", "Farmácia", "Uber", "Feira"]) expect(within(lista).getByText(nome)).toBeInTheDocument();
    expect(within(lista).getByText("−95,50")).toBeInTheDocument();
  });

  it("não seleciona nenhum dia quando hoje é de outro mês", () => {
    render(<CalendarioMes mes="2026-11" lancamentos={LANCAMENTOS} hoje="2026-12-20" />);

    expect(screen.queryByTestId("lista-do-dia")).not.toBeInTheDocument();
    expect(document.querySelector('[aria-current="date"]')).toBeNull();
  });

  it("no celular vira lista por dia, só com os dias que têm lançamento", () => {
    render(<CalendarioMes mes="2026-11" lancamentos={LANCAMENTOS} hoje="2026-11-20" modoLista />);

    expect(screen.queryByRole("table")).not.toBeInTheDocument();
    const dias = screen.getAllByTestId("dia-lista");
    expect(dias).toHaveLength(5);
    expect(dias[0]).toHaveTextContent(/qui, 05\/11/i);
    expect(within(dias[3]).getAllByRole("listitem")).toHaveLength(4);
    expect(within(dias[4]).getByText("Hoje")).toBeInTheDocument();
    expect(within(dias[4]).getByText("Investimento")).toBeInTheDocument();
  });

  it("avisa quando o mês não tem lançamento no modo lista", () => {
    render(<CalendarioMes mes="2026-11" lancamentos={[]} hoje="2026-12-20" modoLista />);

    expect(screen.getByText("Nenhum lançamento neste mês.")).toBeInTheDocument();
  });

  it.each([false, true])("mostra a ação ao lado do título (modoLista: %s)", (modoLista) => {
    render(<CalendarioMes mes="2026-11" lancamentos={LANCAMENTOS} hoje="2026-12-20" modoLista={modoLista} acao={<button type="button">Ação</button>} />);
    const titulo = screen.getByRole("heading", { name: "Calendário de lançamentos" });
    expect(titulo.parentElement!.nextElementSibling).toBe(screen.getByRole("button", { name: "Ação" }));
  });
});
