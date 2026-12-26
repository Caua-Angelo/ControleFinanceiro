import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type { TotaisDoMes } from "../Utils/historicoTotais";
import type { LimiteDoTotal } from "../Utils/orcamento";
import { FaixaTotais } from "./FaixaTotais";

const texto = (id: string) => (screen.getByTestId(id).textContent ?? "").replace(/\s/g, " ");
const dezembro = { receitas: 6200, despesas: 2900, investimentos: 500, saldo: 2800, quantidadeLancamentos: 4, mes: "2026-12" };
const mes = (chave: string, receitas: number, despesas: number, investimentos: number): TotaisDoMes => ({
  chave,
  receitas,
  despesas,
  investimentos,
  saldo: receitas - despesas - investimentos,
});

describe("FaixaTotais", () => {
  it("mostra o mês, os quatro totais e a quantidade de lançamentos", () => {
    render(<FaixaTotais {...dezembro} />);

    expect(screen.getByRole("heading", { name: "Resumo de dezembro" })).toBeInTheDocument();
    expect(texto("valor-receitas")).toBe("R$ 6.200,00");
    expect(texto("valor-despesas")).toBe("R$ 2.900,00");
    expect(texto("valor-investimentos")).toBe("R$ 500,00");
    expect(texto("valor-saldo")).toBe("R$ 2.800,00");
    expect(screen.getByTestId("valor-receitas")).toHaveClass("text-texto");
    expect(screen.getByTestId("valor-saldo")).toHaveClass("text-receita");
    expect(screen.getByTestId("resumo-lancamentos")).toHaveTextContent("4 lançamentos");
    expect(screen.getByTestId("grade-totais")).toHaveClass("grid-cols-1", "xl:grid-cols-4");
  });

  it("divide a receita entre gasto, investido e o que sobrou", () => {
    render(<FaixaTotais {...dezembro} />);

    expect(screen.getByRole("img", { name: "Da receita: 47% gasto, 8% investido, 45% sobrou" })).toBeInTheDocument();
    expect(screen.getByTestId("parte-gasto").style.flexGrow).toBe("2900");
    expect(screen.getByTestId("parte-investido").style.flexGrow).toBe("500");
    expect(screen.getByTestId("parte-sobrou").style.flexGrow).toBe("2800");
    expect(screen.queryByTestId("aviso-passou")).not.toBeInTheDocument();
  });

  it("deixa a parte pequena sem texto, mas o leitor de tela recebe a porcentagem", () => {
    render(<FaixaTotais {...dezembro} receitas={10000} despesas={9950} investimentos={50} saldo={0} />);

    expect(screen.getByTestId("parte-investido")).toHaveTextContent(/^$/);
    expect(screen.getByRole("img", { name: "Da receita: 100% gasto, <1% investido" })).toBeInTheDocument();
  });

  it("com saídas maiores que a receita, ocupa a barra toda com elas e avisa quanto passou", () => {
    render(<FaixaTotais {...dezembro} receitas={1000} despesas={1200} investimentos={100} saldo={-300} />);

    expect(screen.getByRole("img", { name: "Da receita: 120% gasto, 10% investido" })).toBeInTheDocument();
    expect(screen.queryByTestId("parte-sobrou")).not.toBeInTheDocument();
    expect(texto("aviso-passou")).toBe("As saídas passaram R$ 300,00 do que entrou.");
    expect(screen.getByTestId("valor-saldo")).toHaveClass("text-despesa");
  });

  it("não mostra a barra sem receita nem com filtro de tipo, e usa singular com um lançamento", () => {
    const { rerender } = render(<FaixaTotais {...dezembro} receitas={0} saldo={-3400} quantidadeLancamentos={1} />);
    expect(screen.queryByTestId("barra-receita")).not.toBeInTheDocument();
    expect(screen.queryByTestId("aviso-passou")).not.toBeInTheDocument();
    expect(screen.getByTestId("resumo-lancamentos")).toHaveTextContent(/^1 lançamento$/);

    rerender(<FaixaTotais {...dezembro} despesas={0} investimentos={0} saldo={6200} filtrado />);
    expect(screen.queryByTestId("barra-receita")).not.toBeInTheDocument();
  });

  it("mostra o histórico de cada total e a diferença para o mês anterior", () => {
    render(<FaixaTotais {...dezembro} despesas={2677.8} saldo={3022.2} historico={[mes("2026-10", 3100, 3500, 0), mes("2026-11", 6200, 2900, 400), mes("2026-12", 6200, 2677.8, 500)]} />);

    expect(texto("comparacao-receitas")).toBe("Igual a nov");
    expect(texto("comparacao-despesas")).toBe("R$ 222,20 a menos que nov");
    expect(texto("comparacao-investimentos")).toBe("R$ 100,00 a mais que nov");
    expect(texto("comparacao-saldo")).toBe("R$ 122,20 a mais que nov");

    const barras = within(screen.getByTestId("historico-receitas")).getAllByRole("listitem");
    expect(barras.map((barra) => barra.style.height)).toEqual(["50%", "100%", "100%"]);
    expect(barras[2]).toHaveClass("bg-texto");
    // Parágrafo grande e em negrito parece título para o WAVE.
    expect(screen.getByTestId("valor-receitas").tagName).toBe("DIV");
    const ultima = within(barras[2]).getByRole("img", { name: /^dez: R\$\s6\.200,00$/ });
    expect(ultima).toHaveAttribute("title", ultima.getAttribute("aria-label"));
    // Sem texto dentro da barra, para o WAVE não acusar contraste baixo.
    for (const barra of barras) expect(barra).toHaveTextContent(/^$/);
    // Mês com saldo negativo fica em vermelho.
    expect(within(screen.getByTestId("historico-saldo")).getAllByRole("listitem")[0]).toHaveClass("bg-barra-despesa/25");
  });

  it("diz quando o mês anterior não tem nada", () => {
    render(<FaixaTotais {...dezembro} historico={[mes("2026-11", 0, 0, 0), mes("2026-12", 6200, 2900, 500)]} />);
    expect(texto("comparacao-saldo")).toBe("Nada lançado em nov");
  });

  it("em todos os meses fica sem histórico e sem diferença", () => {
    render(<FaixaTotais {...dezembro} mes="todos" />);
    expect(screen.getByRole("heading", { name: "Resumo de todos os meses" })).toBeInTheDocument();
    expect(screen.getByTestId("barra-receita")).toBeInTheDocument();
    expect(screen.queryByTestId("historico-receitas")).not.toBeInTheDocument();
    expect(screen.queryByTestId("comparacao-receitas")).not.toBeInTheDocument();
  });

  describe("limite do total", () => {
    const limite: LimiteDoTotal = {
      percentual: 60,
      limite: 3720,
      gasto: 2900,
      situacao: "folga",
      receita: { mes: "2026-12", valor: 6200, doMesAnterior: false },
    };

    it("marca o limite na barra e diz quanto resta", () => {
      render(<FaixaTotais {...dezembro} limite={limite} />);
      expect(screen.getByTestId("risco-limite")).toHaveStyle({ left: "60%" });
      expect(screen.getByText("limite 60%")).toBeInTheDocument();
      expect(texto("limite-total")).toBe("Você quer gastar até 60% da receita (R$ 3.720,00). Ainda restam R$ 820,00.");
    });

    it.each([
      // Investido ocupa de 46,8% a 54,8% da barra; gasto, de 0 a 46,8%.
      { caso: "perto do começo", emReais: 3000, parte: "investido", lado: "marginLeft", texto: "8%" },
      { caso: "perto do fim", emReais: 3300, parte: "investido", lado: "marginRight", texto: "8%" },
      { caso: "no meio do gasto", emReais: 1000, parte: "gasto", lado: "marginLeft", texto: "47% gasto" },
    ] as const)("com o risco $caso, o texto fica no lado maior e a barra não muda", ({ emReais, parte, lado, texto: esperado }) => {
      render(<FaixaTotais {...dezembro} limite={{ ...limite, limite: emReais }} />);

      const elemento = screen.getByTestId(`parte-${parte}`);
      expect(elemento).toHaveTextContent(esperado);
      expect(parseFloat((elemento.firstElementChild as HTMLElement).style[lado])).toBeGreaterThan(0);
      expect(elemento.getAttribute("style")).toBe(`flex: ${parte === "gasto" ? 2900 : 500} 0 0px;`);
      // As partes que o risco não corta ficam como antes.
      expect((screen.getByTestId("parte-sobrou").firstElementChild as HTMLElement).getAttribute("style")).toBeNull();
    });

    it("sem espaço em nenhum dos lados do risco, a parte fica sem texto", () => {
      render(<FaixaTotais {...dezembro} investimentos={300} saldo={3000} limite={{ ...limite, limite: 3050 }} />);
      expect(screen.getByTestId("parte-investido")).toHaveTextContent(/^$/);
    });

    it("diz em vermelho quanto passou, também com limite em reais", () => {
      render(<FaixaTotais {...dezembro} limite={{ ...limite, percentual: null, limite: 2500, situacao: "passou" }} />);
      expect(texto("limite-total")).toBe("Você quer gastar até R$ 2.500,00. Passou R$ 400,00.");
      expect(screen.getByText(/Passou/)).toHaveClass("text-despesa");
      expect(screen.getByText("limite")).toBeInTheDocument();
    });

    it("sem receita no mês mostra só a frase, com o mês usado na conta", () => {
      render(<FaixaTotais {...dezembro} receitas={0} saldo={-3400} limite={{ ...limite, receita: { mes: "2026-11", valor: 6200, doMesAnterior: true } }} />);
      expect(screen.queryByTestId("risco-limite")).not.toBeInTheDocument();
      expect(texto("limite-total")).toMatch(/Ainda restam R\$ 820,00\. A conta usa a receita de nov, que ainda é maior\.$/);
    });

    it("limite maior que a barra não tem risco", () => {
      render(<FaixaTotais {...dezembro} limite={{ ...limite, limite: 7000 }} />);
      expect(screen.queryByTestId("risco-limite")).not.toBeInTheDocument();
      expect(screen.getByTestId("limite-total")).toBeInTheDocument();
    });

    it("sem receita nenhuma explica por que não há valor", () => {
      render(<FaixaTotais {...dezembro} receitas={0} limite={{ ...limite, limite: null }} />);
      expect(texto("limite-total")).toBe("Você quer gastar até 60% da receita. O valor aparece quando houver receita lançada.");
    });

    it("sem limite definido não mostra risco nem frase", () => {
      render(<FaixaTotais {...dezembro} />);
      expect(screen.queryByTestId("risco-limite")).not.toBeInTheDocument();
      expect(screen.queryByTestId("limite-total")).not.toBeInTheDocument();
    });
  });

  it("carregando, guarda o lugar da barra e mostra os botões desligados", () => {
    const historico = [mes("2026-11", 6200, 2900, 400), mes("2026-12", 6200, 2900, 500)];
    const { rerender } = render(<FaixaTotais {...dezembro} historico={historico} onImposto={vi.fn()} carregando />);

    expect(screen.getByTestId("lugar-da-barra")).toHaveClass("h-10");
    expect(screen.queryByTestId("barra-receita")).not.toBeInTheDocument();
    expect(screen.queryByTestId("historico-receitas")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Definir limites" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Exportar" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Imposto de renda" })).toBeEnabled();

    rerender(<FaixaTotais {...dezembro} historico={historico} onImposto={vi.fn()} onExportar={vi.fn()} />);
    expect(screen.queryByTestId("lugar-da-barra")).not.toBeInTheDocument();
    expect(screen.getByTestId("barra-receita")).toBeInTheDocument();
    expect(screen.getByTestId("historico-receitas")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Exportar" })).toBeEnabled();
  });

  it("os botões Exportar e Imposto de renda só aparecem com a ação deles", async () => {
    const onExportar = vi.fn();
    const onImposto = vi.fn();
    const { rerender } = render(<FaixaTotais {...dezembro} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();

    rerender(<FaixaTotais {...dezembro} onExportar={onExportar} onImposto={onImposto} />);
    await userEvent.click(screen.getByRole("button", { name: "Imposto de renda" }));
    expect(onImposto).toHaveBeenCalledOnce();
    expect(onExportar).not.toHaveBeenCalled();
  });
});
