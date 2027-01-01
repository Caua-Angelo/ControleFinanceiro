import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import dayjs from "dayjs";
import { describe, expect, it, vi } from "vitest";

import { Finalidade } from "../Types/Finalidade";
import type { TransacaoComCartao } from "../Utils/mesesLancamento";
import { periodoDosProventos, type PeriodoEvolucao } from "../Utils/periodoEvolucao";
import { analisarProventos } from "../Utils/proventos";
import { ProventosEmArea } from "./ProventosEmArea";

let id = 1;
const provento = (data: string, valor: number, descricao = "PETR4"): TransacaoComCartao => ({
  id: id++,
  descricao,
  valor,
  tipo: 1,
  data,
  categoriaId: 21,
  categoriaDescricao: "Rendimentos",
  finalidadeCategoria: Finalidade.Receita,
  usuarioId: 1,
  usuarioNome: "Teste",
});
const EXEMPLO = [
  provento("2026-11-10", 40),
  provento("2026-12-05", 10),
  provento("2026-12-29", 20, "MXRF11"),
  provento("2027-01-04", 12),
  provento("2027-02-01", 2.1, "BBDC4"),
  provento("2028-08-16", 30, "CXSE3"),
];

const HOJE = dayjs("2026-12-27");
// A linha começa no mês atual, na posição 6.
const abrir = (transacoes = EXEMPLO, { oculto = false, meses = 6, periodo = periodoDosProventos(meses, HOJE) }: { oculto?: boolean; meses?: number; periodo?: PeriodoEvolucao } = {}) =>
  render(<ProventosEmArea proventos={analisarProventos(transacoes, periodo, HOJE)!} oculto={oculto} />);
const texto = (elemento: HTMLElement) => elemento.textContent!.replace(/\s/g, " ");
const linha = () => screen.getByRole("slider", { name: "Mês dos proventos" });
const pagamentos = (nome: string) => within(screen.getByRole("list", { name: nome })).getAllByRole("listitem").map(texto);

describe("ProventosEmArea", () => {
  it("destaca tudo que falta receber, mesmo depois do gráfico, e o que já caiu", () => {
    abrir();

    expect(texto(screen.getByRole("heading", { level: 2 }))).toBe("Seus proventos até agosto de 2028");
    expect(screen.getByText(/^Faltam/)).toHaveTextContent("Faltam R$ 64,10 para receber. Desde junho de 2026, você já recebeu R$ 50,00.");
    expect(pagamentos("Próximos pagamentos")).toEqual(["29/12 MXRF11 R$ 20,00", "04/01 PETR4 R$ 12,00", "01/02 BBDC4 R$ 2,10"]);
  });

  it("começa no mês atual, com o recebido e o a receber separados", () => {
    abrir();
    expect(texto(screen.getByTestId("ficha"))).toBe("dez/26Este mêsR$ 10,00RecebidoR$ 20,00A receber");
    expect(linha()).toHaveAttribute("aria-valuenow", "6");
  });

  it("anda pelo teclado, e ao sair volta para o mês atual e os próximos", async () => {
    abrir();
    // O primeiro é o "i" que explica os proventos.
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");

    expect(texto(linha().ownerDocument.body)).toContain("Daqui a 2 meses");
    expect(linha().getAttribute("aria-valuetext")!.replace(/\s/g, " ")).toBe("fevereiro de 2027: recebido R$ 0,00, a receber R$ 2,10");
    expect(pagamentos("Pagamentos de fevereiro de 2027")).toEqual(["01/02 BBDC4 R$ 2,10"]);

    await userEvent.tab();
    expect(linha()).toHaveAttribute("aria-valuenow", "6");
    expect(pagamentos("Próximos pagamentos")).toHaveLength(3);
  });

  it("explica o que são proventos", () => {
    abrir();
    expect(screen.getByText("Proventos são os dividendos, juros e rendimentos que os seus investimentos pagam.")).toBeInTheDocument();
  });

  it("segue o mouse e volta quando ele sai, mas mantém o mês tocado com o dedo", () => {
    abrir();
    // No jsdom o gráfico tem 1200 de largura, com 34 de margem: o fim é junho de 2027.
    fireEvent.pointerMove(linha(), { pointerType: "mouse", clientX: 1166 });
    expect(screen.getByText("Pagamentos de junho de 2027")).toBeInTheDocument();
    expect(screen.getByText("Nenhum provento neste mês.")).toBeInTheDocument();
    fireEvent.pointerLeave(linha(), { pointerType: "mouse" });
    expect(screen.getByText("Próximos pagamentos")).toBeInTheDocument();

    fireEvent.pointerDown(linha(), { pointerType: "touch", clientX: 34 });
    fireEvent.pointerLeave(linha(), { pointerType: "touch" });
    expect(screen.getByText("Pagamentos de junho de 2026")).toBeInTheDocument();
  });

  it("sem nada a receber, destaca o que foi recebido", () => {
    abrir([provento("2026-11-10", 40)]);
    expect(texto(screen.getByRole("heading", { level: 2 }))).toBe("Seus proventos desde junho de 2026");
    expect(screen.getByText(/^Você recebeu/)).toHaveTextContent("Você recebeu R$ 40,00 nesse período.");
    expect(screen.getByText("Nenhum provento previsto.")).toBeInTheDocument();
  });

  it("com 12 meses, dá nome a um mês a cada quatro", () => {
    abrir(EXEMPLO, { meses: 12 });
    expect(screen.getAllByTestId("mes-do-eixo").map((mes) => mes.textContent)).toEqual(["dez/25", "abr/26", "ago/26", "dez/26", "abr/27", "ago/27", "dez/27"]);
  });

  it("só no passado, começa no último mês, com a área toda cheia, e destaca o que foi recebido", () => {
    abrir([...EXEMPLO, provento("2026-03-10", 7)], { periodo: { de: "2025-01", ate: "2026-03" } });
    expect(texto(screen.getByRole("heading", { level: 2 }))).toBe("Seus proventos de jan/25 a mar/26");
    expect(screen.getByText(/^Você recebeu/)).toHaveTextContent("Você recebeu R$ 7,00 nesse período.");
    expect(linha()).toHaveAttribute("aria-valuenow", "14");
    expect(texto(screen.getByTestId("ficha"))).toContain("mar/26Há 9 meses");
    expect(document.querySelector("clipPath[id$=antes] rect")).toHaveAttribute("width", "1200");
  });

  it("só no futuro, começa no primeiro mês, com a área toda tracejada, e não fala do que já caiu", () => {
    abrir(EXEMPLO, { periodo: { de: "2027-02", ate: "2027-08" } });
    expect(screen.getByText(/^Faltam/)).toHaveTextContent(/para receber\.$/);
    expect(linha()).toHaveAttribute("aria-valuenow", "0");
    expect(texto(screen.getByTestId("ficha"))).toContain("fev/27Daqui a 2 meses");
    expect(document.querySelector("clipPath[id$=antes] rect")).toHaveAttribute("width", "0");
  });

  it("com um mês só, desenha a linha sem erro de conta", () => {
    const { container } = abrir(EXEMPLO, { periodo: { de: "2026-12", ate: "2026-12" } });
    expect(linha()).toHaveAttribute("aria-valuemax", "0");
    expect(container.innerHTML).not.toMatch(/NaN|Infinity/);
  });

  it("num celular estreito, pula nomes para não encostarem e mantém o mês atual", () => {
    const largura = vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(288);
    abrir();
    expect(screen.getAllByTestId("mes-do-eixo").map((mes) => mes.textContent)).toEqual(["jun", "ago", "out", "dez", "fev", "abr", "jun"]);
    largura.mockRestore();
  });

  it("com o olhinho fechado, esconde os valores e deixa a curva reta", () => {
    const { container } = abrir(EXEMPLO, { oculto: true });
    expect(container.textContent).not.toMatch(/R\$\s*\d/);
    expect(linha().getAttribute("aria-valuetext")).not.toMatch(/R\$\s*\d/);
    const alturas = [...screen.getByTestId("curva").getAttribute("d")!.matchAll(/[ML][-\d.]+ ([\d.]+)/g)].map(([, y]) => y);
    expect(new Set(alturas).size).toBe(1);
  });
});
