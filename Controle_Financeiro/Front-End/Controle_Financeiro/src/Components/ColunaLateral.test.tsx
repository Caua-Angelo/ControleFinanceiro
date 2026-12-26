import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import dayjs from "dayjs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { MiniEvolucao } from "./MiniEvolucao";

const MESES = [
  { chave: "2026-10", receita: 6000, gasto: 2000, sobra: 4000, investimento: 0 },
  { chave: "2026-11", receita: 6200, gasto: 2900, sobra: 3300, investimento: 500 },
  { chave: "2027-01", receita: 0, gasto: 0, sobra: 0, investimento: 0 },
];

/** Largura de 100px: com dois meses, o meio da linha fica em x = 50. */
function linhaDosGastos() {
  const linha = screen.getByRole("slider");
  vi.spyOn(linha, "getBoundingClientRect").mockReturnValue({ left: 0, width: 100 } as DOMRect);
  return linha;
}

describe("MiniEvolucao", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 10, 20, 12, 0, 0));
  });
  afterEach(() => vi.useRealTimers());

  const semJaneiro = (chave: string) => chave !== "2027-01";

  it("mostra os gastos na linha e os outros números do mês embaixo", () => {
    render(<MiniEvolucao dados={MESES} selecionado="2026-11" periodo={6} onPeriodo={vi.fn()} onEscolher={vi.fn()} mesDisponivel={semJaneiro} />);

    const card = screen.getByTestId("mini-evolucao");
    expect(screen.getByRole("heading", { name: "Evolução · 6 meses" })).toBeInTheDocument();
    expect(screen.getByRole("slider", { name: "Gastos de novembro de 2026" })).toHaveAttribute("aria-valuetext", expect.stringMatching(/2\.900,00/));
    expect(card).toHaveTextContent(/Receitas\s*R\$\s6\.200,00/);
    expect(card).toHaveTextContent(/Investimentos\s*R\$\s500,00/);
    // Novembro: 2900 de 6200 → 47%.
    expect(screen.getByTestId("percentual-gasto")).toHaveTextContent("47%");
    expect(screen.getByTestId("sobrou-no-mes")).toHaveTextContent("R$ 2.800,00");
  });

  it("passar o mouse mostra os números do mês sem mudar o Período, e tirar volta ao mês escolhido", () => {
    const onEscolher = vi.fn();
    render(<MiniEvolucao dados={MESES} selecionado="2026-11" periodo={6} onPeriodo={vi.fn()} onEscolher={onEscolher} mesDisponivel={semJaneiro} />);

    const linha = linhaDosGastos();
    fireEvent.pointerMove(linha, { pointerType: "mouse", clientX: 5 });
    expect(linha).toHaveAccessibleName("Gastos de outubro de 2026");
    expect(screen.getByTestId("sobrou-no-mes")).toHaveTextContent("R$ 4.000,00");

    fireEvent.pointerOut(linha, { relatedTarget: document.body });
    expect(linha).toHaveAccessibleName("Gastos de novembro de 2026");
    expect(onEscolher).not.toHaveBeenCalled();
  });

  it("soltar o clique ou o dedo escolhe o mês", () => {
    const onEscolher = vi.fn();
    render(<MiniEvolucao dados={MESES} selecionado="2026-11" periodo={6} onPeriodo={vi.fn()} onEscolher={onEscolher} mesDisponivel={semJaneiro} />);

    const linha = linhaDosGastos();
    fireEvent.pointerDown(linha, { button: 0, isPrimary: true, clientX: 5 });
    expect(onEscolher).not.toHaveBeenCalled();
    fireEvent.pointerUp(linha);
    expect(onEscolher).toHaveBeenCalledExactlyOnceWith("2026-10");
  });

  it("as setas do teclado escolhem o mês", async () => {
    const onEscolher = vi.fn();
    render(<MiniEvolucao dados={MESES} selecionado="2026-11" periodo={6} onPeriodo={vi.fn()} onEscolher={onEscolher} mesDisponivel={semJaneiro} />);

    screen.getByRole("slider").focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(onEscolher).not.toHaveBeenCalled();
    await userEvent.keyboard("{ArrowLeft}");
    expect(onEscolher).toHaveBeenCalledExactlyOnceWith("2026-10");
  });

  it("vai até o mês atual, ou até o mês futuro que estiver escolhido", () => {
    const card = (selecionado: string) => <MiniEvolucao dados={MESES} selecionado={selecionado} periodo={6} onPeriodo={vi.fn()} onEscolher={vi.fn()} mesDisponivel={() => true} />;
    const { rerender } = render(card("2026-11"));
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuemax", "1");

    rerender(card("2027-01"));
    expect(screen.getByRole("slider", { name: "Gastos de janeiro de 2027" })).toHaveAttribute("aria-valuemax", "2");
  });

  it.each([6, 12, 16])("mostra o nome de todos os meses do gráfico, com o marcado em destaque (%i meses)", (quantidade) => {
    const chaves = Array.from({ length: quantidade }, (_, i) => dayjs("2026-11-01").subtract(quantidade - 1 - i, "month").format("YYYY-MM"));
    render(
      <MiniEvolucao dados={chaves.map((chave) => ({ ...MESES[0], chave }))} selecionado="2026-11" periodo={6} onPeriodo={vi.fn()} onEscolher={vi.fn()} mesDisponivel={() => true} />,
    );

    const nomes = [...screen.getByTestId("meses-da-linha").children] as HTMLElement[];
    expect(nomes).toHaveLength(quantidade);
    expect(nomes.slice(-3).map((nome) => nome.textContent)).toEqual(["set", "out", "nov"]);
    expect(nomes.filter((nome) => nome.classList.contains("bg-marcado")).map((nome) => nome.textContent)).toEqual(["nov"]);
    expect(nomes[0].style.left).toBe("0%");
    expect(nomes.at(-1)!.style.left).toBe("100%");
  });

  it("troca entre 3, 6 e 12 meses", async () => {
    const onPeriodo = vi.fn();
    render(<MiniEvolucao dados={MESES} selecionado="2026-11" periodo={6} onPeriodo={onPeriodo} onEscolher={vi.fn()} mesDisponivel={semJaneiro} />);

    expect(screen.getByRole("button", { name: "6m" })).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(screen.getByRole("button", { name: "12m" }));
    expect(onPeriodo).toHaveBeenCalledWith(12);
  });
});

describe("MiniEvolucao: gráfico expandido", () => {
  it("tem o botão de expandir com área de toque de 40px, que avisa o Resumo", async () => {
    const onExpandir = vi.fn();
    render(<MiniEvolucao dados={MESES} selecionado="2026-11" periodo={6} onPeriodo={vi.fn()} onEscolher={vi.fn()} mesDisponivel={() => true} onExpandir={onExpandir} />);

    const botao = screen.getByRole("button", { name: "Expandir gráfico de evolução" });
    expect(botao).toHaveClass("alvo-toque");
    await userEvent.click(botao);
    expect(onExpandir).toHaveBeenCalledTimes(1);
  });

  it("no celular de 360px o título não quebra linha: fonte um pouco menor e botões mais juntos", () => {
    render(<MiniEvolucao dados={MESES} selecionado="2026-11" periodo={12} onPeriodo={vi.fn()} onEscolher={vi.fn()} mesDisponivel={() => true} onExpandir={vi.fn()} />);

    expect(screen.getByRole("heading", { name: "Evolução · 12 meses" })).toHaveClass("whitespace-nowrap", "text-[15px]", "sm:text-base");
    const grupo = screen.getByRole("group", { name: "Período do mini gráfico" });
    expect(grupo).toHaveClass("gap-1");
    expect(grupo).not.toHaveClass("gap-2");
    for (const botao of within(grupo).getAllByRole("button")) expect(botao).toHaveClass("px-1", "sm:px-1.5");
    expect(screen.getByRole("button", { name: "Expandir gráfico de evolução" })).not.toHaveClass("ml-1");
  });
});
