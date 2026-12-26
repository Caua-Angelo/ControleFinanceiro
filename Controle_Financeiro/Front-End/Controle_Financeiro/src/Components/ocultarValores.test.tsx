import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CaixaDoMes } from "./CaixaDoMes";
import { CalendarioMes } from "./CalendarioMes";
import { CustomTooltip, DadosDoMes } from "./CustomTooltip";
import { FaixaTotais } from "./FaixaTotais";
import { MiniEvolucao } from "./MiniEvolucao";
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

describe("valores escondidos nas telas de consulta", () => {
  const totais = {
    receitas: 6200,
    despesas: 2900,
    investimentos: 500,
    saldo: 2800,
    quantidadeLancamentos: 4,
    mes: "2026-12",
    historico: [
      { chave: "2026-11", receitas: 6000, despesas: 2900, investimentos: 500, saldo: 2600 },
      { chave: "2026-12", receitas: 6200, despesas: 2900, investimentos: 500, saldo: 2800 },
    ],
  };

  it("FaixaTotais esconde totais, diferenças, partes da barra e porcentagens", () => {
    const { container } = render(<FaixaTotais {...totais} />);
    semValoresNaTela(container);
    container.querySelectorAll("[title]").forEach((el) => expect(el.getAttribute("title")).not.toMatch(TEM_REAIS));
    expect(container.textContent).not.toMatch(/\d%/);
    expect(screen.getByTestId("valor-saldo")).toHaveTextContent("R$ ••••");
    expect(screen.getByTestId("comparacao-receitas")).toHaveTextContent("R$ •••• a mais que nov");
    expect(screen.getByTestId("barra-receita")).toHaveTextContent("••% da receita gasta");
    expect(screen.getByTestId("barra-receita").children).toHaveLength(0);
    expect(screen.getByTestId("historico-receitas").children).toHaveLength(2);
    container.querySelectorAll("[aria-label]").forEach((el) => expect(el.getAttribute("aria-label")).not.toMatch(TEM_REAIS));
  });

  it("FaixaTotais esconde o limite do total e se o gasto está dentro dele", () => {
    const receita = { mes: "2026-12", valor: 6200, doMesAnterior: false };
    const { container } = render(<FaixaTotais {...totais} limite={{ percentual: 60, limite: 3720, gasto: 2900, situacao: "folga", receita }} />);
    semValoresNaTela(container);
    expect(screen.queryByTestId("risco-limite")).not.toBeInTheDocument();
    expect(screen.getByTestId("limite-total")).toHaveTextContent(/^Você quer gastar até ••% da receita \(R\$ ••••\)\.$/);
  });

  it("FaixaTotais volta a mostrar os valores quando o olhinho abre", () => {
    render(<FaixaTotais {...totais} />);
    act(() => definirValoresVisiveis(true));
    expect(screen.getByTestId("valor-saldo").textContent).toMatch(/R\$\s2\.800,00/);
    expect(screen.getByRole("img", { name: /47% gasto/ })).toBeInTheDocument();
  });

  it("CalendarioMes esconde os valores das etiquetas e da lista do dia", () => {
    const { container } = render(
      <CalendarioMes
        mes="2026-11"
        hoje="2026-11-05"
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

  it("MiniEvolucao mantém a linha e tira os valores", () => {
    const { container } = render(
      <MiniEvolucao
        dados={[
          { chave: "2026-10", receita: 5000, gasto: 3000, sobra: 2000, investimento: 500 },
          { chave: "2026-11", receita: 6200, gasto: 2900, sobra: 3300, investimento: 500 },
        ]}
        selecionado="2026-11"
        periodo={3}
        onPeriodo={vi.fn()}
        onEscolher={vi.fn()}
        mesDisponivel={() => true}
      />,
    );
    semValoresNaTela(container);
    expect(screen.getByRole("slider", { name: "Gastos de novembro de 2026" })).toHaveAttribute("aria-valuetext", expect.stringContaining("R$ ••••"));
    expect(screen.getByTestId("percentual-gasto")).toHaveTextContent("••%");
  });
});
