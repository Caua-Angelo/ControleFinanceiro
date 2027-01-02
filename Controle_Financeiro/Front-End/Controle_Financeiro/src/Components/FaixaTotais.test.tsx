import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type { LimiteDoTotal } from "../Utils/orcamento";
import { CHAVE_VALORES_VISIVEIS } from "../Utils/valoresVisiveis";
import { CardDaReceita, FaixaTotais } from "./FaixaTotais";

const texto = (id: string) => (screen.getByTestId(id).textContent ?? "").replace(/\s/g, " ");
const nomesDasPartes = () =>
  within(screen.getByRole("group", { name: "Para onde foi a receita" }))
    .getAllByRole("button")
    .map((parte) => parte.getAttribute("aria-label")!.replace(/\s/g, " "));
const dezembro = { receitas: 6200, despesas: 2900, investimentos: 500, saldo: 2800 };

describe("FaixaTotais", () => {
  it("mostra a conta do mês, em pé no celular e numa linha a partir de 768px", () => {
    render(<FaixaTotais {...dezembro} />);

    expect(texto("valor-receitas")).toBe("R$ 6.200,00");
    expect(texto("valor-despesas")).toBe("R$ 2.900,00");
    expect(texto("valor-investimentos")).toBe("R$ 500,00");
    expect(texto("valor-saldo")).toBe("R$ 2.800,00");
    expect(screen.getByTestId("indicadores").children).toHaveLength(4);
    expect(screen.getByTestId("indicadores")).toHaveClass("flex-col", "md:flex-row");
  });

  const linha = (id: string) => texto(`indicador-${id}`);

  it("as saídas têm sinal de menos, e as entradas e o saldo, não", () => {
    render(<FaixaTotais {...dezembro} />);
    expect([linha("receitas"), linha("despesas"), linha("investimentos"), linha("saldo")]).toEqual([
      "ReceitasR$ 6.200,00",
      "Despesas− R$ 2.900,00",
      "Investimentos− R$ 500,00",
      "SaldoR$ 2.800,00",
    ]);
  });

  it("com filtro de tipo, ou sem valor, não há sinal", () => {
    const { rerender } = render(<FaixaTotais {...dezembro} filtrado />);
    expect(linha("despesas")).toBe("DespesasR$ 2.900,00");
    rerender(<FaixaTotais {...dezembro} investimentos={0} />);
    expect(linha("investimentos")).toBe("InvestimentosR$ 0,00");
  });

  it("com o olhinho fechado, os quatro valores aparecem iguais", () => {
    localStorage.setItem(CHAVE_VALORES_VISIVEIS, "0");
    render(<FaixaTotais {...dezembro} />);
    for (const id of ["receitas", "despesas", "investimentos", "saldo"]) expect(linha(id)).toMatch(/R\$ ••••$/);
    expect(linha("despesas")).not.toContain("−");
  });

  it("mostra as despesas já com as devoluções descontadas, sem nenhum texto sobre elas", () => {
    render(<FaixaTotais {...dezembro} despesas={3180.1} saldo={2519.9} />);

    expect(texto("valor-despesas")).toBe("R$ 3.180,10");
    expect(screen.queryByText(/devolvid|devolução|estorno/i)).not.toBeInTheDocument();
  });

  it("mostra o investimento negativo do mês como resgatado", () => {
    render(<FaixaTotais receitas={50} despesas={0} investimentos={-200} saldo={250} />);
    expect(texto("valor-investimentos")).toBe("R$ 200,00 resgatado");
    expect(linha("investimentos")).toBe("Investimentos+ R$ 200,00 resgatado");
  });

  it("o saldo negativo fica em vermelho, e com filtro de tipo ele não aparece", () => {
    const { rerender } = render(<FaixaTotais {...dezembro} saldo={-300} />);
    expect(screen.getByTestId("valor-saldo").parentElement).toHaveClass("text-despesa");
    rerender(<FaixaTotais {...dezembro} saldo={-300} filtrado />);
    expect(texto("valor-saldo")).toBe("–");
    expect(screen.getByTestId("valor-saldo").parentElement).not.toHaveClass("text-despesa");
  });
});

describe("CardDaReceita", () => {
  it("o investimento negativo do mês não tem parte na barra", () => {
    render(<CardDaReceita receitas={50} despesas={0} investimentos={-200} saldo={250} />);
    expect(screen.queryByTestId("parte-investido")).not.toBeInTheDocument();
  });

  it("a legenda, embaixo da barra, diz a % da receita de cada parte", () => {
    render(<CardDaReceita {...dezembro} />);
    const itens = within(screen.getByTestId("legenda-da-barra")).getAllByRole("listitem");
    expect(itens.map((item) => item.textContent)).toEqual(["47% gasto", "8% investido", "45% sobrou"]);
    expect(screen.getByTestId("barra-receita")).toHaveTextContent(/^$/);
  });

  it("a barra tem 14px, com 24px de área de clique", () => {
    render(<CardDaReceita {...dezembro} />);
    expect(screen.getByTestId("barra-receita")).toHaveClass("h-6");
    expect(screen.getByTestId("parte-gasto").firstElementChild).toHaveClass("h-3.5");
  });

  it("divide a receita entre gasto, investido e o que sobrou", () => {
    render(<CardDaReceita {...dezembro} />);

    expect(nomesDasPartes()).toEqual(["47% gasto: R$ 2.900,00", "8% investido: R$ 500,00", "45% sobrou: R$ 2.800,00"]);
    expect(screen.getByTestId("parte-gasto").style.flexGrow).toBe("2900");
    expect(screen.getByTestId("parte-investido").style.flexGrow).toBe("500");
    expect(screen.getByTestId("parte-sobrou").style.flexGrow).toBe("2800");
    expect(screen.queryByTestId("aviso-passou")).not.toBeInTheDocument();
  });

  it("a parte de menos de 1% aparece como <1%", () => {
    render(<CardDaReceita {...dezembro} receitas={10000} despesas={9950} investimentos={50} saldo={0} />);

    expect(nomesDasPartes()).toEqual(["100% gasto: R$ 9.950,00", "<1% investido: R$ 50,00"]);
  });

  it("com saídas maiores que a receita, ocupa a barra toda com elas e avisa quanto passou", () => {
    render(<CardDaReceita {...dezembro} receitas={1000} despesas={1200} investimentos={100} saldo={-300} />);

    expect(nomesDasPartes()).toEqual(["120% gasto: R$ 1.200,00", "10% investido: R$ 100,00"]);
    expect(screen.queryByTestId("parte-sobrou")).not.toBeInTheDocument();
    expect(texto("aviso-passou")).toBe("Você gastou e investiu R$ 300,00 a mais do que recebeu.");
  });

  it("sem receita ou com filtro de tipo, diz por que não há barra", () => {
    const { rerender } = render(<CardDaReceita {...dezembro} receitas={0} saldo={-3400} />);
    expect(screen.queryByTestId("barra-receita")).not.toBeInTheDocument();
    expect(screen.queryByTestId("aviso-passou")).not.toBeInTheDocument();
    expect(screen.getByText("A barra aparece quando houver uma receita no mês.")).toBeInTheDocument();

    rerender(<CardDaReceita {...dezembro} despesas={0} investimentos={0} saldo={6200} filtrado />);
    expect(screen.queryByTestId("barra-receita")).not.toBeInTheDocument();
    expect(screen.getByText("Escolha Todos para ver a barra do mês inteiro.")).toBeInTheDocument();
  });

  it.each([
    ["receitas", "sobrou", "receita"],
    ["despesas", "gasto", "despesa"],
    ["investimentos", "investido", "investimento"],
  ])("o valor de %s e a parte %s da barra têm a mesma cor", (total, parte, cor) => {
    render(
      <>
        <FaixaTotais {...dezembro} />
        <CardDaReceita {...dezembro} />
      </>,
    );
    expect(screen.getByTestId(`valor-${total}`).parentElement).toHaveClass(`text-resumo-${cor}`);
    expect(screen.getByTestId(`parte-${parte}`).firstElementChild).toHaveClass(`bg-resumo-${cor}`);
  });

  describe("balão da barra", () => {
    const balao = () => screen.queryByTestId("balao-da-barra")?.textContent?.replace(/\s/g, " ") ?? null;

    it("aparece com o mouse em cada parte e some quando ele sai da barra", async () => {
      const user = userEvent.setup();
      render(<CardDaReceita {...dezembro} />);
      expect(balao()).toBeNull();

      await user.hover(screen.getByTestId("parte-sobrou"));
      expect(balao()).toBe("sobrouR$ 2.800,00");
      await user.hover(screen.getByTestId("parte-gasto"));
      expect(balao()).toBe("gastoR$ 2.900,00");
      // O mouse pode passar para o balão sem ele sumir.
      fireEvent.pointerOut(screen.getByTestId("parte-gasto"), { pointerType: "mouse", relatedTarget: screen.getByTestId("balao-da-barra") });
      expect(balao()).toBe("gastoR$ 2.900,00");
      await user.hover(screen.getByRole("heading"));
      expect(balao()).toBeNull();
    });

    it("abre com o toque, troca de parte e fecha com o toque fora", async () => {
      const user = userEvent.setup();
      render(<CardDaReceita {...dezembro} />);
      const tocar = (id: string) => user.pointer({ keys: "[TouchA]", target: screen.getByTestId(id) });

      await tocar("parte-gasto");
      expect(balao()).toBe("gastoR$ 2.900,00");
      await tocar("parte-investido");
      expect(balao()).toBe("investidoR$ 500,00");
      await tocar("para-onde-foi");
      expect(balao()).toBeNull();
    });

    it("fecha com o toque fora mesmo quando o toque não dá foco à parte", () => {
      render(<CardDaReceita {...dezembro} />);
      fireEvent.click(screen.getByTestId("parte-gasto"));
      expect(balao()).toBe("gastoR$ 2.900,00");
      fireEvent.pointerDown(document.body);
      expect(balao()).toBeNull();
    });

    it("segue o foco do teclado e fecha com Esc", async () => {
      const user = userEvent.setup();
      render(<CardDaReceita {...dezembro} />);

      await user.tab();
      expect(balao()).toBe("gastoR$ 2.900,00");
      await user.keyboard("{Escape}");
      expect(balao()).toBeNull();
      await user.tab();
      expect(balao()).toBe("investidoR$ 500,00");
      await user.tab();
      expect(balao()).toBe("sobrouR$ 2.800,00");
      await user.tab();
      expect(balao()).toBeNull();
    });

    it("acompanha o mouse e, pelo teclado, fica no meio da parte", async () => {
      const user = userEvent.setup();
      render(<CardDaReceita {...dezembro} receitas={1000} despesas={500} investimentos={0} saldo={500} />);
      vi.spyOn(screen.getByTestId("barra-receita").parentElement!, "getBoundingClientRect").mockReturnValue({ left: 100, width: 200 } as DOMRect);
      const lugar = () => screen.getByTestId("balao-da-barra").style.getPropertyValue("--lugar");

      await user.pointer({ target: screen.getByTestId("parte-sobrou"), coords: { clientX: 220 } });
      expect(lugar()).toBe("60%");
      await user.pointer({ target: screen.getByTestId("parte-sobrou"), coords: { clientX: 280 } });
      expect(lugar()).toBe("90%");

      await user.tab();
      expect(lugar()).toBe("25%");
    });
  });

  it("a barra enche uma parte depois da outra e não recomeça ao trocar de mês", () => {
    const { rerender } = render(<CardDaReceita {...dezembro} />);
    const partes = ["gasto", "investido", "sobrou"].map((id) => screen.getByTestId(`parte-${id}`));
    expect(partes.map((parte) => parte.style.getPropertyValue("--ordem"))).toEqual(["0", "1", "2"]);
    for (const parte of partes) expect(parte).toHaveClass("enche-parte");

    rerender(<CardDaReceita {...dezembro} despesas={3000} saldo={2700} />);
    expect(["gasto", "investido", "sobrou"].map((id) => screen.getByTestId(`parte-${id}`))).toEqual(partes);
    expect(screen.getByTestId("parte-gasto")).toBe(partes[0]);
  });

  it("a barra é contínua, sem espaço entre as partes", () => {
    render(<CardDaReceita {...dezembro} />);
    expect(screen.getByTestId("barra-receita").className).not.toMatch(/\bgap-/);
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
      render(<CardDaReceita {...dezembro} limite={limite} />);
      expect(screen.getByTestId("marca-limite")).toHaveStyle({ left: "60%" });
      expect(screen.getByText("limite 60%")).toBeInTheDocument();
      expect(texto("limite-total")).toBe("Seu limite de gastos é 60% da receita (R$ 3.720,00). Ainda dá para gastar R$ 820,00.");
      // A frase fica em cima da barra.
      expect(screen.getByTestId("limite-total").compareDocumentPosition(screen.getByTestId("barra-receita"))).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    });

    it("a marca fica fora da barra, que continua igual", () => {
      const { rerender } = render(<CardDaReceita {...dezembro} />);
      const semLimite = screen.getByTestId("barra-receita").outerHTML;
      rerender(<CardDaReceita {...dezembro} limite={{ ...limite, limite: 3000 }} />);

      expect(screen.getByTestId("barra-receita").outerHTML).toBe(semLimite);
      expect(screen.getByTestId("barra-receita")).not.toContainElement(screen.getByTestId("marca-limite"));
    });

    it("diz em vermelho quanto passou, também com limite em reais", () => {
      render(<CardDaReceita {...dezembro} limite={{ ...limite, percentual: null, limite: 2500, situacao: "passou" }} />);
      expect(texto("limite-total")).toBe("Seu limite de gastos é R$ 2.500,00. Você passou R$ 400,00 do limite.");
      expect(screen.getByText(/Você passou/)).toHaveClass("text-despesa");
      expect(screen.getByText("limite")).toBeInTheDocument();
    });

    it("sem receita no mês mostra só a frase, com o mês usado na conta", () => {
      render(<CardDaReceita {...dezembro} receitas={0} saldo={-3400} limite={{ ...limite, receita: { mes: "2026-11", valor: 6200, doMesAnterior: true } }} />);
      expect(screen.queryByTestId("marca-limite")).not.toBeInTheDocument();
      expect(texto("limite-total")).toMatch(/^Seu limite de gastos é 60% da receita de nov \(R\$ 3\.720,00\)\. Ainda dá para gastar R\$ 820,00\. Por enquanto a conta usa a receita de nov, porque a deste mês ainda é menor\.$/);
    });

    it("limite maior que a barra não tem marca", () => {
      render(<CardDaReceita {...dezembro} limite={{ ...limite, limite: 7000 }} />);
      expect(screen.queryByTestId("marca-limite")).not.toBeInTheDocument();
      expect(screen.getByTestId("limite-total")).toBeInTheDocument();
    });

    it("sem receita nenhuma explica por que não há valor", () => {
      render(<CardDaReceita {...dezembro} receitas={0} limite={{ ...limite, limite: null }} />);
      expect(texto("limite-total")).toBe("Seu limite de gastos é 60% da receita. O valor em reais aparece quando você adicionar uma receita.");
    });

    it("sem limite definido não mostra marca nem frase", () => {
      render(<CardDaReceita {...dezembro} />);
      expect(screen.queryByTestId("marca-limite")).not.toBeInTheDocument();
      expect(screen.queryByTestId("limite-total")).not.toBeInTheDocument();
    });
  });

  it("carregando, guarda o lugar da barra e mostra Definir limites desligado", async () => {
    const onDefinirLimites = vi.fn();
    const { rerender } = render(<CardDaReceita {...dezembro} receitas={0} carregando />);

    expect(screen.getByTestId("lugar-da-barra")).toBeInTheDocument();
    expect(screen.queryByText(/A barra aparece/)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Definir limites" })).toBeDisabled();

    rerender(<CardDaReceita {...dezembro} onDefinirLimites={onDefinirLimites} />);
    expect(screen.queryByTestId("lugar-da-barra")).not.toBeInTheDocument();
    expect(screen.getByTestId("barra-receita")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Definir limites" }));
    expect(onDefinirLimites).toHaveBeenCalledOnce();
  });
});
