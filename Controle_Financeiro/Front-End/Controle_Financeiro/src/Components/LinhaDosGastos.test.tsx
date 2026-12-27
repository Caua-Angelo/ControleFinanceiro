import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import dayjs from "dayjs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { LinhaDosGastos } from "./LinhaDosGastos";

const MESES = [
  { chave: "2026-10", despesa: 2000.4 },
  { chave: "2026-11", despesa: 2900 },
  { chave: "2027-01", despesa: 0 },
];

/** Largura de 100px: com dois meses, a metade da esquerda é do primeiro. */
function linhaDosGastos() {
  const linha = screen.getByRole("slider");
  vi.spyOn(linha, "getBoundingClientRect").mockReturnValue({ left: 0, width: 100 } as DOMRect);
  return linha;
}

describe("LinhaDosGastos", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 10, 20, 12, 0, 0));
  });
  afterEach(() => vi.useRealTimers());

  const semJaneiro = (chave: string) => chave !== "2027-01";

  const valores = () => [...screen.getByTestId("valores-da-linha").children].map((valor) => valor.textContent);

  it("mostra o valor de cada mês em cima da linha, com o escolhido em destaque", () => {
    render(<LinhaDosGastos dados={MESES} selecionado="2026-11" periodo={6} onPeriodo={vi.fn()} onEscolher={vi.fn()} mesDisponivel={semJaneiro} />);

    expect(screen.getByRole("heading", { name: "Gastos por mês" })).toBeInTheDocument();
    expect(screen.getByRole("slider", { name: "Gastos de novembro de 2026" })).toHaveAttribute("aria-valuetext", expect.stringMatching(/2\.900,00/));
    expect(valores()).toEqual(["2.000", "2.900"]);
    expect(screen.getByText("2.900")).toHaveClass("text-despesa");
    expect(screen.getByText("2.000")).not.toHaveClass("text-despesa");
  });

  it("passar o mouse marca o mês sem mudar o Período, e tirar volta ao mês escolhido", () => {
    const onEscolher = vi.fn();
    render(<LinhaDosGastos dados={MESES} selecionado="2026-11" periodo={6} onPeriodo={vi.fn()} onEscolher={onEscolher} mesDisponivel={semJaneiro} />);

    const linha = linhaDosGastos();
    fireEvent.pointerMove(linha, { pointerType: "mouse", clientX: 5 });
    expect(linha).toHaveAccessibleName("Gastos de outubro de 2026");
    expect(screen.getByText("2.000")).toHaveClass("text-despesa");

    fireEvent.pointerOut(linha, { relatedTarget: document.body });
    expect(linha).toHaveAccessibleName("Gastos de novembro de 2026");
    expect(onEscolher).not.toHaveBeenCalled();
  });

  it("em todos os meses, nenhum mês fica em destaque", () => {
    render(<LinhaDosGastos dados={MESES} selecionado="todos" periodo={6} onPeriodo={vi.fn()} onEscolher={vi.fn()} mesDisponivel={semJaneiro} />);
    expect(valores()).toEqual(["2.000", "2.900"]);
    expect(screen.getByTestId("meses-da-linha").querySelector(".bg-marcado")).toBeNull();
  });

  it("sem gastos no período, a linha fica embaixo e os valores são zero", () => {
    render(<LinhaDosGastos dados={MESES.map((mes) => ({ ...mes, despesa: 0 }))} selecionado="2026-11" periodo={6} onPeriodo={vi.fn()} onEscolher={vi.fn()} mesDisponivel={semJaneiro} />);
    expect(valores()).toEqual(["0", "0"]);
    expect(document.querySelector("path")?.getAttribute("d")).not.toMatch(/NaN|Infinity/);
  });

  it("quando os valores não cabem, mostra um sim, um não, e sempre o do mês escolhido", () => {
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(private avisar: (entradas: { contentRect: { width: number } }[]) => void) {}
        observe() {
          this.avisar([{ contentRect: { width: 300 } }]);
        }
        disconnect() {}
      },
    );
    const dados = Array.from({ length: 12 }, (_, i) => ({ chave: dayjs("2026-11-01").subtract(11 - i, "month").format("YYYY-MM"), despesa: 2000 + i }));
    render(<LinhaDosGastos dados={dados} selecionado="2026-11" periodo={12} onPeriodo={vi.fn()} onEscolher={vi.fn()} mesDisponivel={semJaneiro} />);
    vi.unstubAllGlobals();

    expect(valores()).toEqual(["", "2.001", "", "2.003", "", "2.005", "", "2.007", "", "2.009", "", "2.011"]);
  });

  it("soltar o clique ou o dedo escolhe o mês", () => {
    const onEscolher = vi.fn();
    render(<LinhaDosGastos dados={MESES} selecionado="2026-11" periodo={6} onPeriodo={vi.fn()} onEscolher={onEscolher} mesDisponivel={semJaneiro} />);

    const linha = linhaDosGastos();
    fireEvent.pointerDown(linha, { button: 0, isPrimary: true, clientX: 5 });
    expect(onEscolher).not.toHaveBeenCalled();
    fireEvent.pointerUp(linha);
    expect(onEscolher).toHaveBeenCalledExactlyOnceWith("2026-10");
  });

  it("as setas do teclado escolhem o mês", async () => {
    const onEscolher = vi.fn();
    render(<LinhaDosGastos dados={MESES} selecionado="2026-11" periodo={6} onPeriodo={vi.fn()} onEscolher={onEscolher} mesDisponivel={semJaneiro} />);

    screen.getByRole("slider").focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(onEscolher).not.toHaveBeenCalled();
    await userEvent.keyboard("{ArrowLeft}");
    expect(onEscolher).toHaveBeenCalledExactlyOnceWith("2026-10");
  });

  it("vai até o mês atual, ou até o mês futuro que estiver escolhido", () => {
    const card = (selecionado: string) => <LinhaDosGastos dados={MESES} selecionado={selecionado} periodo={6} onPeriodo={vi.fn()} onEscolher={vi.fn()} mesDisponivel={() => true} />;
    const { rerender } = render(card("2026-11"));
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuemax", "1");

    rerender(card("2027-01"));
    expect(screen.getByRole("slider", { name: "Gastos de janeiro de 2027" })).toHaveAttribute("aria-valuemax", "2");
  });

  it.each([6, 12, 16])("mostra o nome de todos os meses do gráfico, com o marcado em destaque (%i meses)", (quantidade) => {
    const chaves = Array.from({ length: quantidade }, (_, i) => dayjs("2026-11-01").subtract(quantidade - 1 - i, "month").format("YYYY-MM"));
    render(
      <LinhaDosGastos dados={chaves.map((chave) => ({ ...MESES[0], chave }))} selecionado="2026-11" periodo={6} onPeriodo={vi.fn()} onEscolher={vi.fn()} mesDisponivel={() => true} />,
    );

    const nomes = [...screen.getByTestId("meses-da-linha").children].map((mes) => mes.firstElementChild!);
    expect(nomes).toHaveLength(quantidade);
    expect(nomes.slice(-3).map((nome) => nome.textContent)).toEqual(["set", "out", "nov"]);
    expect(nomes.filter((nome) => nome.classList.contains("bg-marcado")).map((nome) => nome.textContent)).toEqual(["nov"]);
  });

  it("troca entre 3, 6 e 12 meses", async () => {
    const onPeriodo = vi.fn();
    render(<LinhaDosGastos dados={MESES} selecionado="2026-11" periodo={6} onPeriodo={onPeriodo} onEscolher={vi.fn()} mesDisponivel={semJaneiro} />);

    expect(screen.getByRole("button", { name: "6m" })).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(screen.getByRole("button", { name: "12m" }));
    expect(onPeriodo).toHaveBeenCalledWith(12);
  });
});

describe("LinhaDosGastos: gráfico expandido", () => {
  it("tem o botão de expandir com área de toque de 40px, que avisa o Resumo", async () => {
    const onExpandir = vi.fn();
    render(<LinhaDosGastos dados={MESES} selecionado="2026-11" periodo={6} onPeriodo={vi.fn()} onEscolher={vi.fn()} mesDisponivel={() => true} onExpandir={onExpandir} />);

    const botao = screen.getByRole("button", { name: "Expandir gráfico de evolução" });
    expect(botao).toHaveClass("alvo-toque");
    await userEvent.click(botao);
    expect(onExpandir).toHaveBeenCalledTimes(1);
  });
});
