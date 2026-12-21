// Conferência no celular (21/12/2026): áreas de toque de pelo menos 40px, mini gráfico sem rolagem e eixo sem quebrar.
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

import { lerArquivo } from "./arquivos";
import { Button } from "../Components/Button";
import { CalendarioMes } from "../Components/CalendarioMes";
import { MiniEvolucao } from "../Components/MiniEvolucao";
import { ResumoFatura } from "../Components/ResumoFatura";
import { TickEixoMoeda } from "../Components/TickEixoMoeda";
import { UltimasTransacoes } from "../Components/UltimasTransacoes";
import { RegisterPage } from "../Pages/RegisterPage";

vi.mock("../Services/AuthService", () => ({ login: vi.fn(), Register: vi.fn() }));

const MESES = ["2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12", "2027-01", "2027-02", "2027-03", "2027-04"].map((chave, i) => ({
  chave,
  receita: i * 1000,
  gasto: i * 300,
  sobra: i * 700,
  investimento: 0,
}));

describe("Celular: área de toque", () => {
  it("define a utilidade alvo-toque com pelo menos 40x40px, sem mudar o tamanho visível", () => {
    const css = lerArquivo("src/index.css");
    const bloco = css.slice(css.indexOf("@utility alvo-toque"));
    expect(bloco).toContain("position: relative");
    expect(bloco).toContain("width: max(100%, 40px)");
    expect(bloco).toContain("height: max(100%, 40px)");
  });

  it("usa alvo-toque nos botões pequenos da Visão geral, com espaço entre as linhas de chips", () => {
    render(
      <>
        <CalendarioMes mes="2026-11" lancamentos={[]} hoje="2026-11-10" modoLista={false} />
        <MiniEvolucao dados={MESES} selecionado="2026-11" periodo={6} onPeriodo={vi.fn()} onEscolher={vi.fn()} mesDisponivel={() => true} />
        <ResumoFatura mes="nov/26" total={0} faturas={[]} onParceladas={vi.fn()} onVerFatura={vi.fn()} />
        <UltimasTransacoes transacoes={[]} onVerTodas={vi.fn()} />
      </>,
    );

    const chips = screen.getByRole("group", { name: "Filtrar calendário" });
    expect(chips).toHaveClass("gap-y-3");
    for (const chip of within(chips).getAllByRole("button")) expect(chip).toHaveClass("alvo-toque");

    for (const nome of ["3m", "6m", "12m", "Fatura de nov/26", "Parceladas →", "Ver todas →"]) {
      expect(screen.getByRole("button", { name: nome })).toHaveClass("alvo-toque");
    }
  });

  it("usa alvo-toque na paginação e no Entrar do cadastro", () => {
    render(
      <MemoryRouter>
        <Button label="" onClick={vi.fn()} variant="paginacao" totalPaginas={2} paginaAtual={1} setPaginaAtual={vi.fn()} />
        <RegisterPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole("button", { name: "1" })).toHaveClass("alvo-toque");
    expect(screen.getByRole("button", { name: "2" })).toHaveClass("alvo-toque");
    expect(screen.getByRole("button", { name: "Entrar" })).toHaveClass("alvo-toque");
  });
});

describe("Celular: mini gráfico de Evolução", () => {
  it("cabe sem rolagem: as colunas dividem a largura e ocupam a altura toda para o toque", () => {
    render(<MiniEvolucao dados={MESES} selecionado="2026-11" periodo={12} onPeriodo={vi.fn()} onEscolher={vi.fn()} mesDisponivel={() => true} />);

    const colunas = screen.getByTestId("colunas-mini");
    expect(colunas).not.toHaveClass("overflow-x-auto");
    for (const mes of screen.getAllByTestId("mini-mes")) {
      expect(mes).toHaveClass("min-w-0", "flex-1", "self-stretch", "justify-end");
      expect(mes).not.toHaveClass("min-w-7");
    }
  });
});

describe("Celular: eixo de valores", () => {
  it("escreve o rótulo numa linha só, alinhado à direita", () => {
    const { container } = render(
      <svg>
        <TickEixoMoeda x={56} y={20} payload={{ value: 8000 }} />
      </svg>,
    );

    const texto = container.querySelector("text") as SVGTextElement;
    expect(texto).toHaveTextContent("R$ 8 mil");
    expect(texto.querySelectorAll("tspan")).toHaveLength(0);
    expect(texto).toHaveAttribute("text-anchor", "end");
  });
});
