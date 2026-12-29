import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentProps } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CalendarioMes as Calendario } from "./CalendarioMes";
import type { LancamentoDoDia, TipoEtiqueta } from "../Utils/calendario";
import type { PagamentoDeFatura } from "../Utils/fatura";
import { definirValoresVisiveis } from "../Utils/valoresVisiveis";

const onNovaNoDia = vi.fn();
const onEditar = vi.fn();
const CalendarioMes = (props: Omit<ComponentProps<typeof Calendario>, "onNovaNoDia" | "onEditar">) => <Calendario {...props} onNovaNoDia={onNovaNoDia} onEditar={onEditar} />;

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

  it("mostra só o valor na cor do tipo, sem bloco colorido, investimento em azul", () => {
    render(<CalendarioMes mes="2026-11" lancamentos={LANCAMENTOS} hoje="2026-12-20" />);

    const salario = within(dia("2026-11-05")).getByText("Salário").closest("[data-tipo]") as HTMLElement;
    expect(salario).toHaveAttribute("data-tipo", "entrada");
    expect(salario).toHaveClass("text-receita-escura");
    expect(within(salario).getByText("+6.200")).toBeInTheDocument();
    expect(within(salario).getByText("Salário")).toHaveClass("text-texto");
    for (const etiqueta of document.querySelectorAll("[data-tipo]")) expect(etiqueta.className).not.toMatch(/\bbg-/);

    const tesouro = within(dia("2026-11-20")).getByText("Tesouro Selic").closest("[data-tipo]") as HTMLElement;
    expect(tesouro).toHaveClass("text-investimento-escuro");
    expect(within(dia("2026-11-09")).getByText("Mercado").closest("[data-tipo]")).toHaveClass("text-despesa-escura");
    expect(within(dia("2026-11-12")).getByText("Jantar").closest("[data-tipo]")).toHaveClass("text-tinta-escura");
  });

  it("mostra no máximo 2 etiquetas por dia, as de maior valor, e +N para o resto", () => {
    render(<CalendarioMes mes="2026-11" lancamentos={LANCAMENTOS} hoje="2026-12-20" />);

    const doze = dia("2026-11-12");
    expect(within(doze).getByText("Jantar")).toBeInTheDocument();
    expect(within(doze).getByText("Feira")).toBeInTheDocument();
    expect(within(doze).queryByText("Farmácia")).not.toBeInTheDocument();
    expect(within(doze).queryByText("Uber")).not.toBeInTheDocument();
    expect(within(doze).getByText("+2")).toBeInTheDocument();
    expect(doze).toHaveAccessibleName(/^12 de novembro: 4 transações\..*Jantar.*Feira/);
  });

  it("marca como previsto, na lista do dia, só o que é depois de hoje, e nada na grade", async () => {
    render(<CalendarioMes mes="2026-11" lancamentos={LANCAMENTOS} hoje="2026-11-10" />);

    expect(screen.queryByText("Previsto")).not.toBeInTheDocument();

    await userEvent.click(dia("2026-11-20"));

    expect(within(screen.getByTestId("lista-do-dia")).getByText("Previsto")).toBeInTheDocument();
    expect(screen.getAllByText("Previsto")).toHaveLength(1);
  });

  it("na lista do celular, marca os previstos de cada dia", () => {
    render(<CalendarioMes mes="2026-11" lancamentos={LANCAMENTOS} hoje="2026-11-12" modoLista />);

    const previstos = screen.getAllByText("Previsto").map((etiqueta) => etiqueta.closest("[data-tipo]"));
    expect(previstos).toEqual([screen.getByText("Tesouro Selic").closest("[data-tipo]")]);
  });

  it("filtra pelos chips", async () => {
    render(<CalendarioMes mes="2026-11" lancamentos={LANCAMENTOS} hoje="2026-12-20" />);

    await userEvent.click(screen.getByRole("button", { name: "Cartão" }));

    expect(screen.getByRole("button", { name: "Cartão" })).toHaveAttribute("aria-pressed", "true");
    expect(within(dia("2026-11-12")).getByText("Jantar")).toBeInTheDocument();
    expect(within(dia("2026-11-12")).getByText("Feira")).toBeInTheDocument();
    expect(within(dia("2026-11-12")).queryByText("+2")).not.toBeInTheDocument();
    expect(within(dia("2026-11-05")).queryByText("Salário")).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Receitas" }));
    expect(within(dia("2026-11-05")).getByText("Salário")).toBeInTheDocument();
    expect(within(dia("2026-11-12")).queryByText("Jantar")).not.toBeInTheDocument();
  });

  it("marca o dia de hoje, já selecionado, e ao clicar num dia mostra a lista completa dele", async () => {
    render(<CalendarioMes mes="2026-11" lancamentos={LANCAMENTOS} hoje="2026-11-20" />);

    expect(dia("2026-11-20")).toHaveAttribute("aria-current", "date");
    expect(dia("2026-11-20")).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByTestId("lista-do-dia")).toHaveTextContent("Transações de 20 de novembro");

    await userEvent.click(dia("2026-11-12"));

    expect(dia("2026-11-12")).toHaveAttribute("aria-pressed", "true");
    expect(dia("2026-11-12")).toHaveClass("border-tinta");
    expect(dia("2026-11-20")).toHaveAttribute("aria-pressed", "false");
    const lista = screen.getByTestId("lista-do-dia");
    expect(lista).toHaveTextContent("Transações de 12 de novembro");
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

    expect(screen.getByText("Nenhuma transação neste mês.")).toBeInTheDocument();
  });

  it.each([false, true])("mostra a ação ao lado do título (modoLista: %s)", (modoLista) => {
    render(<CalendarioMes mes="2026-11" lancamentos={LANCAMENTOS} hoje="2026-12-20" modoLista={modoLista} acao={<button type="button">Ação</button>} />);
    const titulo = screen.getByRole("heading", { name: "Calendário de transações" });
    expect(titulo.parentElement!.nextElementSibling).toBe(screen.getByRole("button", { name: "Ação" }));
  });
});

describe("CalendarioMes: feriados e faturas", () => {
  const NUBANK: PagamentoDeFatura = { chave: "f-1", cartaoNome: "Nubank", total: 480, mes: "2026-10", vencimento: "2026-10-10", data: "2026-10-13", falta: 480, paga: false };
  const MERCADO = item("2026-10-13", "Mercado", 180, "saida");
  const outubro = () => render(<CalendarioMes mes="2026-10" lancamentos={[MERCADO]} pagamentos={[NUBANK]} hoje="2026-12-20" />);

  afterEach(() => {
    act(() => definirValoresVisiveis(true));
    localStorage.clear();
  });

  it("marca o feriado com o nome, também para o leitor de tela, e usa o mesmo fundo em todos os dias", () => {
    outubro();

    expect(within(dia("2026-10-12")).getByText("N. Sra. Aparecida")).toBeInTheDocument();
    expect(dia("2026-10-12")).toHaveAccessibleName(/^12 de outubro, feriado \(N\. Sra\. Aparecida\): sem transações\./);
    expect(within(dia("2026-10-12")).getByText("N. Sra. Aparecida")).toHaveClass("text-aviso");
    for (const data of ["2026-10-10", "2026-10-12", "2026-10-13"]) expect(dia(data)).toHaveClass("bg-superficie", "border-borda");
  });

  it("mostra a fatura no dia de pagar, antes dos lançamentos, e explica a mudança ao clicar", async () => {
    outubro();

    expect(within(dia("2026-10-10")).queryByText("Fatura Nubank")).not.toBeInTheDocument();
    const etiquetas = [...dia("2026-10-13").querySelectorAll<HTMLElement>("[data-tipo]")].map((e) => e.dataset.tipo);
    expect(etiquetas).toEqual(["fatura", "saida"]);
    const fatura = dia("2026-10-13").querySelector("[data-tipo=fatura]") as HTMLElement;
    expect(fatura).toHaveClass("border-tinta", "text-tinta-escura");
    expect(fatura.className).not.toMatch(/\bbg-/);
    expect(dia("2026-10-13")).toHaveAccessibleName(/^13 de outubro: 1 fatura, 1 transação\..*Fatura Nubank.*Mercado/);

    await userEvent.click(dia("2026-10-13"));
    const lista = screen.getByTestId("lista-do-dia");
    expect(lista).toHaveTextContent("Fatura Nubank de outubro");
    expect(lista).toHaveTextContent("Vence no dia 10, um sábado, e o dia 12 é feriado. Por isso dá para pagar no próximo dia útil.");
  });

  it("fatura toda paga aparece como Paga, no mesmo dia, e o leitor de tela não diz para pagar", async () => {
    render(<CalendarioMes mes="2026-10" lancamentos={[]} pagamentos={[{ ...NUBANK, falta: 0, paga: true }]} hoje="2026-10-01" />);

    expect(within(dia("2026-10-13")).getByText("Paga")).toBeInTheDocument();
    expect(dia("2026-10-13")).toHaveAccessibleName(/^13 de outubro: 1 fatura paga\./);
    expect(dia("2026-10-13").getAttribute("aria-label") ?? dia("2026-10-13").textContent).not.toMatch(/para pagar/);
  });

  it("fatura paga em parte mostra quanto falta", () => {
    render(<CalendarioMes mes="2026-10" lancamentos={[]} pagamentos={[{ ...NUBANK, falta: 180, paga: false }]} hoje="2026-10-01" />);

    expect(within(dia("2026-10-13")).getByText(/Faltam R\$\s180,00/)).toBeInTheDocument();
    expect(dia("2026-10-13")).toHaveAccessibleName(/^13 de outubro: 1 fatura para pagar\./);
  });

  it("a fatura aparece em Todos e Cartão, e some nos outros filtros", async () => {
    outubro();

    await userEvent.click(screen.getByRole("button", { name: "Cartão" }));
    expect(within(dia("2026-10-13")).getByText("Fatura Nubank")).toBeInTheDocument();
    for (const filtro of ["Receitas", "Despesas", "Investimentos"]) {
      await userEvent.click(screen.getByRole("button", { name: filtro }));
      expect(screen.queryByText("Fatura Nubank")).not.toBeInTheDocument();
    }
  });

  it("o olhinho esconde o valor da fatura", () => {
    act(() => definirValoresVisiveis(false));
    outubro();

    expect(within(dia("2026-10-13")).getByText("Fatura Nubank").parentElement).toHaveTextContent("R$ ••••");
  });

  it("na lista do celular a fatura cria o dia dela, e o feriado sozinho não cria", () => {
    render(<CalendarioMes mes="2026-10" lancamentos={[]} pagamentos={[NUBANK]} hoje="2026-12-20" modoLista />);

    const dias = screen.getAllByTestId("dia-lista");
    expect(dias).toHaveLength(1);
    expect(dias[0]).toHaveTextContent(/ter, 13\/10.*Fatura Nubank de outubro/i);
  });

  it("na lista do celular o feriado com lançamento mostra o nome", () => {
    render(<CalendarioMes mes="2026-10" lancamentos={[item("2026-10-12", "Cinema", 38, "saida")]} hoje="2026-12-20" modoLista />);

    expect(screen.getByTestId("dia-lista")).toHaveTextContent("N. Sra. Aparecida");
  });

  it("a fatura é anunciada como para pagar até o próprio dia, e depois só como fatura", () => {
    const { rerender } = render(<CalendarioMes mes="2026-10" lancamentos={[]} pagamentos={[NUBANK]} hoje="2026-10-13" />);
    expect(dia("2026-10-13")).toHaveAccessibleName(/^13 de outubro, hoje: 1 fatura para pagar\./);

    rerender(<CalendarioMes mes="2026-10" lancamentos={[]} pagamentos={[NUBANK]} hoje="2026-10-14" />);
    expect(dia("2026-10-13")).toHaveAccessibleName(/^13 de outubro: 1 fatura\./);
  });
});

describe("Compra no cartão no calendário", () => {
  const EXPLICACAO = "Compras no cartão aparecem sem o sinal de menos, porque o dinheiro só sai no dia de pagar a fatura.";

  it("aparece sem sinal na grade e na lista do dia, com a explicação", async () => {
    render(<CalendarioMes mes="2026-11" lancamentos={LANCAMENTOS} hoje="2026-12-20" />);

    expect(within(dia("2026-11-12")).getByText("180")).toBeInTheDocument();
    await userEvent.click(dia("2026-11-12"));
    expect(within(screen.getByTestId("lista-do-dia")).getByText("120")).toBeInTheDocument();
    expect(screen.getByText(EXPLICACAO)).toBeInTheDocument();
  });

  it("no celular também aparece sem sinal, com a explicação", () => {
    render(<CalendarioMes mes="2026-11" lancamentos={LANCAMENTOS} hoje="2026-12-20" modoLista />);

    expect(screen.getByText("180")).toBeInTheDocument();
    expect(screen.getByText(EXPLICACAO)).toBeInTheDocument();
  });

  it("a explicação some no filtro Saídas e em mês sem compra no cartão", async () => {
    const { rerender } = render(<CalendarioMes mes="2026-11" lancamentos={LANCAMENTOS} hoje="2026-12-20" />);
    await userEvent.click(screen.getByRole("button", { name: "Despesas" }));
    expect(screen.queryByText(EXPLICACAO)).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Todos" }));
    expect(screen.getByText(EXPLICACAO)).toBeInTheDocument();
    rerender(<CalendarioMes mes="2026-11" lancamentos={LANCAMENTOS.filter((l) => l.tipo !== "cartao")} hoje="2026-12-20" />);
    expect(screen.queryByText(EXPLICACAO)).not.toBeInTheDocument();
  });
});

describe("CalendarioMes: criar e editar pelo dia", () => {
  it("o dia escolhido abre o cadastro com a data dele", async () => {
    render(<CalendarioMes mes="2026-11" lancamentos={LANCAMENTOS} hoje="2026-12-20" />);
    await userEvent.click(dia("2026-11-10"));
    await userEvent.click(screen.getByRole("button", { name: "+ Nova transação neste dia" }));
    expect(onNovaNoDia).toHaveBeenCalledWith("2026-11-10");
  });

  it.each([false, true])("clicar num lançamento abre a edição, e a fatura não é um botão (lista do celular: %s)", async (modoLista) => {
    const fatura: PagamentoDeFatura = { chave: "f", cartaoNome: "Nubank", mes: "2026-11", data: "2026-11-09", vencimento: "2026-11-09", total: 80 } as PagamentoDeFatura;
    render(<CalendarioMes mes="2026-11" lancamentos={LANCAMENTOS} pagamentos={[fatura]} hoje="2026-11-09" modoLista={modoLista} />);

    await userEvent.click(screen.getByRole("button", { name: /^Editar\s*Mercado/ }));
    expect(onEditar).toHaveBeenCalledWith(expect.objectContaining({ descricao: "Mercado", data: "2026-11-09" }));
    expect(screen.getByText(/^Fatura Nubank de/).closest("button")).toBeNull();
  });
});

describe("CalendarioMes: devolução", () => {
  const compra: LancamentoDoDia = { chave: "t-80", data: "2026-11-10", descricao: "Tênis", valor: 150, tipo: "cartao", podeDevolver: true };
  const estorno: LancamentoDoDia = { chave: "t-81", data: "2026-11-12", descricao: "Estorno tênis", valor: 60, tipo: "devolucao", noCartao: true };

  it("mostra a devolução em verde, com + e a etiqueta Devolução, na grade e na lista", () => {
    const { unmount } = render(<CalendarioMes mes="2026-11" lancamentos={[compra, estorno]} hoje="2026-12-20" />);
    const etiqueta = within(dia("2026-11-12")).getByText("+60").closest("[data-tipo]");
    expect(etiqueta).toHaveAttribute("data-tipo", "devolucao");
    expect(etiqueta).toHaveClass("text-receita-escura");
    unmount();

    render(<CalendarioMes mes="2026-11" lancamentos={[compra, estorno]} hoje="2026-12-20" modoLista />);
    const linha = screen.getByText("Estorno tênis").closest("li")!;
    expect(within(linha).getByText("Devolução")).toHaveClass("text-receita");
    expect(within(linha).getByText("+60")).toHaveClass("text-receita");
  });

  it("a despesa do dia tem o botão Registrar devolução, e a devolução não", async () => {
    const onRegistrarDevolucao = vi.fn();
    onEditar.mockClear();
    render(<CalendarioMes mes="2026-11" lancamentos={[compra, estorno]} hoje="2026-12-20" modoLista onRegistrarDevolucao={onRegistrarDevolucao} />);

    expect(screen.queryByRole("button", { name: 'Registrar devolução de "Estorno tênis"' })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: 'Registrar devolução de "Tênis"' }));

    expect(onRegistrarDevolucao).toHaveBeenCalledWith(compra);
    expect(onEditar).not.toHaveBeenCalled();
  });
});
