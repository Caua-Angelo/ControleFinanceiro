import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Finalidade } from "../Types/Finalidade";
import type { TransacaoComCartao } from "../Utils/mesesLancamento";
import { definirValoresVisiveis } from "../Utils/valoresVisiveis";
import { AbaInvestimentos } from "./AbaInvestimentos";

let id = 1;
const base = { usuarioId: 1, usuarioNome: "Teste" };
const aporte = (data: string, valor: number, descricao = "MXRF11", categoriaDescricao = "Ações e fundos"): TransacaoComCartao => ({ ...base, id: id++, descricao, valor, tipo: 3, data, categoriaId: 30, categoriaDescricao, finalidadeCategoria: Finalidade.Investimento });
const provento = (data: string, valor: number): TransacaoComCartao => ({ ...base, id: id++, descricao: "PETR4", valor, tipo: 1, data, categoriaId: 21, categoriaDescricao: "Rendimentos", finalidadeCategoria: Finalidade.Receita });

const abrir = (transacoes: TransacaoComCartao[], dadosCompletos = true) => render(<AbaInvestimentos transacoes={transacoes} compras={[]} cartoes={[]} periodo={{ de: "2026-09", ate: "2027-03" }} dadosCompletos={dadosCompletos} />);
const texto = (elemento: HTMLElement) => elemento.textContent!.replace(/\s/g, " ");
const investe = () => screen.getByRole("heading", { level: 2, name: "No que você investe" }).closest("section")!;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(2026, 11, 25, 12) });
});
afterEach(() => {
  act(() => definirValoresVisiveis(true));
  vi.useRealTimers();
});

describe("AbaInvestimentos", () => {
  it("abre nos proventos, e Projeção troca só o painel do topo", async () => {
    abrir([aporte("2026-10-07", 300), aporte("2026-11-07", 200, "mxrf11"), provento("2026-11-10", 40)]);
    expect(screen.getByRole("button", { name: "Proventos" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("slider", { name: "Mês dos proventos" })).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Simulação" }));
    expect(screen.queryByRole("slider", { name: "Mês dos proventos" })).not.toBeInTheDocument();
    expect(screen.getByRole("slider", { name: "Mês da simulação" })).toBeInTheDocument();
    expect(screen.getByLabelText("Já tenho investido")).toHaveValue("500");
    expect(texto(investe())).toContain("MXRF11 R$ 500");
  });

  it("sem proventos nem mês fechado, mostra a projeção sem os botões e soma a compra deste mês", () => {
    abrir([aporte("2026-12-07", 300)]);
    expect(screen.getByRole("slider", { name: "Mês da simulação" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Simulação" })).not.toBeInTheDocument();
    expect(texto(investe())).toContain("R$ 300em dez/26");
  });

  it("mostra em que a pessoa investe, com o total, os ativos e a fatia apontada", () => {
    abrir([aporte("2026-09-07", 300), aporte("2026-11-07", 600), aporte("2026-11-08", 100, "Tesouro Selic", "Renda fixa")]);

    expect(texto(investe())).toContain("R$ 1.000de set/26 a dez/26");
    expect(texto(investe())).toContain("Ações e fundos90%Renda fixa10%");
    expect(texto(investe())).toContain("MXRF11 R$ 900");
    fireEvent.pointerEnter(within(investe()).getAllByTestId("fatia")[1]);
    expect(texto(investe())).toContain("10%está em Renda fixa");
  });

  it("num período só no futuro, diz que não há investimento", () => {
    render(<AbaInvestimentos transacoes={[aporte("2026-11-07", 600)]} compras={[]} cartoes={[]} periodo={{ de: "2027-02", ate: "2027-08" }} dadosCompletos />);
    expect(investe()).toHaveTextContent("Nenhum investimento no período.");
  });

  it("com o olhinho fechado, não mostra nenhum valor da conta", () => {
    act(() => definirValoresVisiveis(false));
    const { container } = abrir([aporte("2026-11-07", 600), provento("2026-11-10", 40), provento("2027-01-10", 12)]);
    expect(container.textContent).not.toMatch(/R\$\s*\d|\d%/);
    expect(screen.queryByTestId("fatia")).not.toBeInTheDocument();
  });

  it("não mostra totais quando faltou carregar algum dado", () => {
    abrir([aporte("2026-11-07", 600), provento("2026-11-10", 40)], false);
    expect(screen.getByText(/Não foi possível carregar todas as transações/)).toBeInTheDocument();
    expect(screen.queryByRole("slider")).not.toBeInTheDocument();
  });
});
