import { fireEvent, render, screen, within } from "@testing-library/react";
import dayjs from "dayjs";
import { describe, expect, it } from "vitest";

import { Finalidade } from "../Types/Finalidade";
import type { MesesDaAnalise } from "../Utils/analise";
import type { TransacaoComCartao } from "../Utils/mesesLancamento";
import { analisarProventos } from "../Utils/proventos";
import { ProventosPorMes } from "./ProventosPorMes";

const HOJE = dayjs("2026-12-15");
let id = 1;
const provento = (data: string, valor: number, descricao: string): TransacaoComCartao => ({
  id: id++, descricao, valor, tipo: 1, usuarioId: 1, usuarioNome: "Teste", categoriaId: 21, categoriaDescricao: "Rendimentos", finalidadeCategoria: Finalidade.Receita, data,
});
const PROVENTOS = [
  provento("2026-11-10", 100, "PETR4"),
  provento("2026-12-05", 10, "ITSA4"),
  provento("2026-12-25", 20, "BBAS3"),
  provento("2027-01-04", 2.1, "BBDC4"),
  provento("2027-02-12", 81.01, "ABCB4"),
  provento("2027-03-01", 5, "CXSE3"),
];

const abrir = ({ lista = PROVENTOS, meses = 3 as MesesDaAnalise, oculto = false } = {}) =>
  render(<ProventosPorMes proventos={analisarProventos(lista, meses, HOJE)!} oculto={oculto} />);
const colunas = () => screen.getAllByTestId("mes");
const pagamentos = (titulo: string) => within(screen.getByRole("list", { name: titulo })).getAllByRole("listitem").map((item) => item.textContent!.replace(/\s/g, " "));

describe("ProventosPorMes", () => {
  it("empilha o recebido cheio e o a receber tracejado no mesmo mês", () => {
    abrir();

    const dezembro = within(colunas()[3]);
    expect(dezembro.getByTestId("barra-recebida")).toHaveStyle({ height: "15px" });
    expect(dezembro.getByTestId("barra-a-receber")).toHaveStyle({ height: "30px" });
    expect(dezembro.getByTestId("numero")).toHaveTextContent("30");
    expect(within(colunas()[2]).queryByTestId("barra-a-receber")).not.toBeInTheDocument();
  });

  it("lista os 3 próximos e, ao apontar um mês, os pagamentos dele", () => {
    abrir();
    expect(pagamentos("Próximos pagamentos")).toEqual(["25/12 BBAS3 R$ 20,00", "04/01 BBDC4 R$ 2,10", "12/02 ABCB4 R$ 81,01"]);

    fireEvent.pointerEnter(colunas()[3]);
    expect(pagamentos("Pagamentos de dezembro de 2026")).toEqual(["05/12 ITSA4 R$ 10,00", "25/12 BBAS3 R$ 20,00"]);

    fireEvent.pointerEnter(colunas()[0]);
    expect(screen.getByText("Nenhum provento neste mês.")).toBeInTheDocument();

    fireEvent.pointerLeave(screen.getByRole("slider"));
    expect(pagamentos("Próximos pagamentos")).toHaveLength(3);
  });

  it("anda pelos meses com o teclado, sem passar das pontas", () => {
    abrir();
    const grafico = screen.getByRole("slider", { name: "Mês dos proventos" });

    fireEvent.focus(grafico);
    fireEvent.keyDown(grafico, { key: "ArrowRight" });
    expect(grafico.getAttribute("aria-valuetext")!.replace(/\s/g, " ")).toBe("janeiro de 2027: recebido R$ 0,00, a receber R$ 2,10");
    expect(pagamentos("Pagamentos de janeiro de 2027")).toEqual(["04/01 BBDC4 R$ 2,10"]);

    fireEvent.keyDown(grafico, { key: "End" });
    fireEvent.keyDown(grafico, { key: "ArrowRight" });
    expect(grafico).toHaveAttribute("aria-valuenow", "7");

    fireEvent.blur(grafico);
    expect(screen.getByRole("list", { name: "Próximos pagamentos" })).toBeInTheDocument();
  });

  it("com 12 meses, escreve o valor só no mês apontado", () => {
    abrir({ meses: 12 });
    const novembro = within(colunas()[11]).getByTestId("numero");
    expect(novembro).toHaveClass("hidden");

    fireEvent.pointerEnter(colunas()[11]);
    expect(novembro).not.toHaveClass("hidden");
  });

  it("esconde no celular os números que não cabem na coluna", () => {
    abrir({ meses: 6, lista: [...PROVENTOS, provento("2026-10-10", 1234, "VALE3")] });
    for (const numero of screen.getAllByTestId("numero")) expect(numero).toHaveClass("max-sm:hidden");
  });

  it("com o olhinho fechado, não mostra valor nem proporção", () => {
    const { container } = abrir({ oculto: true });

    expect(container.textContent).not.toMatch(/\d,\d{2}/);
    expect(screen.queryByTestId("numero")).not.toBeInTheDocument();
    const alturas = colunas().map((coluna) => [...coluna.querySelectorAll<HTMLElement>("[data-testid^=barra]")].reduce((soma, barra) => soma + parseFloat(barra.style.height), 0));
    expect(new Set(alturas.filter(Boolean)).size).toBe(1);
  });
});
