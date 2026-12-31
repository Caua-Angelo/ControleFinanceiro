import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CaixaDoMes } from "./CaixaDoMes";
import { CalendarioMes } from "./CalendarioMes";
import { CustomTooltip, DadosDoMes } from "./CustomTooltip";
import { CardDaReceita, FaixaTotais } from "./FaixaTotais";
import { LinhaDosGastos } from "./LinhaDosGastos";
import { TickEixoMoeda } from "./TickEixoMoeda";
import { definirValoresVisiveis } from "../Utils/valoresVisiveis";

// Com o olhinho fechado, nenhum valor em reais nem porcentagem gasta pode aparecer no texto nem nos rótulos de acessibilidade.
const TEM_REAIS = /R\$\s?-?\d/;

function semValoresNaTela(container: HTMLElement) {
  expect(container.textContent).not.toMatch(TEM_REAIS);
  container.querySelectorAll("[aria-label]").forEach((el) => expect(el.getAttribute("aria-label")).not.toMatch(TEM_REAIS));
}

beforeEach(() => localStorage.setItem("valores-visiveis", "0"));
afterEach(() => localStorage.clear());

const periodo = {
  id: "gastos",
  periodo: { de: "2026-06", ate: "2026-11" },
  onPeriodo: vi.fn(),
  atalhos: [{ nome: "12m", periodo: { de: "2025-12", ate: "2026-11" } }],
  mesDisponivel: () => true,
  permiteAnoSeguinte: () => false,
};

describe("valores escondidos nas telas de consulta", () => {
  const totais = {
    receitas: 6200,
    despesas: 2900,
    investimentos: 500,
    saldo: 2800,
  };

  it("FaixaTotais esconde totais, partes da barra e porcentagens", () => {
    const { container } = render(
      <>
        <FaixaTotais {...totais} />
        <CardDaReceita {...totais} />
      </>,
    );
    semValoresNaTela(container);
    container.querySelectorAll("[title]").forEach((el) => expect(el.getAttribute("title")).not.toMatch(TEM_REAIS));
    expect(container.textContent).not.toMatch(/\d%/);
    expect(screen.getByTestId("valor-receitas")).toHaveTextContent("R$ ••••");
    expect(screen.getByTestId("barra-receita")).toHaveTextContent("••% da receita gasta");
    expect(screen.getByTestId("barra-receita").children).toHaveLength(0);
    container.querySelectorAll("[aria-label]").forEach((el) => expect(el.getAttribute("aria-label")).not.toMatch(TEM_REAIS));
  });

  it("FaixaTotais esconde o limite do total e se o gasto está dentro dele", () => {
    const receita = { mes: "2026-12", valor: 6200, doMesAnterior: false };
    const { container } = render(<CardDaReceita {...totais} limite={{ percentual: 60, limite: 3720, gasto: 2900, situacao: "folga", receita }} />);
    semValoresNaTela(container);
    expect(screen.queryByTestId("marca-limite")).not.toBeInTheDocument();
    expect(screen.getByTestId("limite-total")).toHaveTextContent(/^Seu limite de gastos é ••% da receita \(R\$ ••••\)\.$/);
  });

  it("FaixaTotais volta a mostrar os valores quando o olhinho abre", () => {
    render(
      <>
        <FaixaTotais {...totais} />
        <CardDaReceita {...totais} />
      </>,
    );
    act(() => definirValoresVisiveis(true));
    expect(screen.getByTestId("valor-receitas").textContent).toMatch(/R\$\s6\.200,00/);
    expect(screen.getByRole("button", { name: /45% sobrou: R\$\s2\.800,00/ })).toBeInTheDocument();
  });

  it("CalendarioMes esconde os valores das etiquetas e da lista do dia", () => {
    const { container } = render(
      <CalendarioMes
        mes="2026-11"
        hoje="2026-11-05"
        onNovaNoDia={vi.fn()}
        onEditar={vi.fn()}
        lancamentos={[
          { chave: "a", data: "2026-11-05", descricao: "Salário", valor: 6200, tipo: "entrada" },
          { chave: "b", data: "2026-11-05", descricao: "Mercado", valor: 95.5, tipo: "saida" },
        ]}
      />,
    );
    expect(container.textContent).not.toMatch(/6\.200|95,50/);
    expect(container.textContent).toContain("+••••");
    expect(container.textContent).toContain("−••••");
  });
});

describe("valores escondidos nos gráficos", () => {
  it("DadosDoMes e CustomTooltip mostram R$ •••• e ••%", () => {
    const { container } = render(<DadosDoMes receita={1000} despesa={600} investimento={500} percentualGasto={160} />);
    semValoresNaTela(container);
    expect(screen.getAllByText("R$ ••••")).toHaveLength(4);
    // Sem o número, a cor de alerta também não pode entregar que passou da receita.
    expect(screen.getByTestId("percentual-gasto")).toHaveTextContent("••%");
    expect(screen.getByTestId("percentual-gasto")).not.toHaveClass("text-despesa");
    expect(screen.getByTestId("sobrou-no-mes")).not.toHaveClass("text-despesa");

    const dica = render(<CustomTooltip active label="11/26" payload={[{ dataKey: "receita", value: 1000, name: "Receita", payload: { receita: 1000, despesa: 600 } }]} />);
    semValoresNaTela(dica.container);
  });

  it("CaixaDoMes esconde os valores do mês clicado", () => {
    const { container } = render(<CaixaDoMes chave="2026-12" receita={5000} despesa={650} investimento={1000} percentualGasto={13} onFechar={vi.fn()} />);
    semValoresNaTela(container);
    expect(screen.getByTestId("percentual-gasto")).toHaveTextContent("••%");
  });

  it("TickEixoMoeda fica sem número no eixo", () => {
    const { container } = render(
      <svg>
        <TickEixoMoeda x={10} y={10} payload={{ value: 8000 }} />
      </svg>,
    );
    expect(container.querySelector("text")).toHaveTextContent(/^$/);
  });

  it("LinhaDosGastos mantém a linha e tira os valores", () => {
    const { container } = render(
      <LinhaDosGastos
        dados={[
          { chave: "2026-10", despesa: 3000 },
          { chave: "2026-11", despesa: 2900 },
        ]}
        selecionado="2026-11"
        periodo={periodo}
        onEscolher={vi.fn()}
        mesDisponivel={() => true}
      />,
    );
    semValoresNaTela(container);
    expect(screen.getByRole("slider", { name: "Gastos de novembro de 2026" })).toHaveAttribute("aria-valuetext", expect.stringContaining("R$ ••••"));
    expect(container.textContent).not.toMatch(/\d\.\d{3}/);
    expect(container.querySelectorAll("path")[1]).toHaveAttribute("stroke", "currentColor");
  });
});
