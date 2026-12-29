import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type { LimiteDoTotal } from "../Utils/orcamento";
import { FaixaTotais } from "./FaixaTotais";

const texto = (id: string) => (screen.getByTestId(id).textContent ?? "").replace(/\s/g, " ");
const nomesDasPartes = () =>
  within(screen.getByRole("group", { name: "Para onde foi a receita" }))
    .getAllByRole("button")
    .map((parte) => parte.getAttribute("aria-label")!.replace(/\s/g, " "));
const dezembro = { receitas: 6200, despesas: 2900, investimentos: 500, saldo: 2800, quantidadeLancamentos: 4, mes: "2026-12" };

describe("FaixaTotais", () => {
  it("mostra o mês, os três totais, sem o que sobrou, e a quantidade de lançamentos", () => {
    render(<FaixaTotais {...dezembro} />);

    expect(screen.getByRole("heading", { name: "Resumo de dezembro" })).toBeInTheDocument();
    expect(texto("valor-receitas")).toBe("R$ 6.200,00");
    expect(texto("valor-despesas")).toBe("R$ 2.900,00");
    expect(texto("valor-investimentos")).toBe("R$ 500,00");
    expect(screen.getByTestId("grade-totais").children).toHaveLength(3);
    expect(screen.queryByText(/^(Sobrou|Faltou)$/)).not.toBeInTheDocument();
    expect(screen.getByTestId("resumo-lancamentos")).toHaveTextContent("4 transações");
    expect(screen.getByTestId("grade-totais")).toHaveClass("grid-cols-2", "md:flex");
  });

  it("mostra as despesas já com as devoluções descontadas, sem nenhum texto sobre elas", () => {
    render(<FaixaTotais {...dezembro} despesas={3180.1} saldo={2519.9} />);

    expect(texto("valor-despesas")).toBe("R$ 3.180,10");
    expect(screen.queryByText(/devolvid|devolução|estorno/i)).not.toBeInTheDocument();
  });

  it("mostra o investimento negativo do mês como resgatado, sem parte na barra", () => {
    render(<FaixaTotais {...dezembro} receitas={50} despesas={0} investimentos={-200} saldo={250} />);

    expect(texto("valor-investimentos")).toBe("R$ 200,00 resgatado");
    expect(screen.queryByTestId("parte-investido")).not.toBeInTheDocument();
  });

  it("divide a receita entre gasto, investido e o que sobrou", () => {
    render(<FaixaTotais {...dezembro} />);

    expect(nomesDasPartes()).toEqual(["47% gasto: R$ 2.900,00", "8% investido: R$ 500,00", "45% sobrou: R$ 2.800,00"]);
    expect(screen.getByTestId("parte-gasto").style.flexGrow).toBe("2900");
    expect(screen.getByTestId("parte-investido").style.flexGrow).toBe("500");
    expect(screen.getByTestId("parte-sobrou").style.flexGrow).toBe("2800");
    expect(screen.queryByTestId("aviso-passou")).not.toBeInTheDocument();
  });

  it("deixa a parte pequena sem texto, mas o leitor de tela recebe a porcentagem", () => {
    render(<FaixaTotais {...dezembro} receitas={10000} despesas={9950} investimentos={50} saldo={0} />);

    expect(screen.getByTestId("parte-investido")).toHaveTextContent(/^$/);
    expect(nomesDasPartes()).toEqual(["100% gasto: R$ 9.950,00", "<1% investido: R$ 50,00"]);
  });

  it("com saídas maiores que a receita, ocupa a barra toda com elas e avisa quanto passou", () => {
    render(<FaixaTotais {...dezembro} receitas={1000} despesas={1200} investimentos={100} saldo={-300} />);

    expect(nomesDasPartes()).toEqual(["120% gasto: R$ 1.200,00", "10% investido: R$ 100,00"]);
    expect(screen.queryByTestId("parte-sobrou")).not.toBeInTheDocument();
    expect(texto("aviso-passou")).toBe("Você gastou e investiu R$ 300,00 a mais do que recebeu.");
  });

  it("não mostra a barra sem receita nem com filtro de tipo, e usa singular com um lançamento", () => {
    const { rerender } = render(<FaixaTotais {...dezembro} receitas={0} saldo={-3400} quantidadeLancamentos={1} />);
    expect(screen.queryByTestId("barra-receita")).not.toBeInTheDocument();
    expect(screen.queryByTestId("aviso-passou")).not.toBeInTheDocument();
    expect(screen.getByTestId("resumo-lancamentos")).toHaveTextContent(/^1 transação$/);

    rerender(<FaixaTotais {...dezembro} despesas={0} investimentos={0} saldo={6200} filtrado />);
    expect(screen.queryByTestId("barra-receita")).not.toBeInTheDocument();
  });

  it("põe a linha dos gastos no card, sem barrinhas nem diferença para o mês anterior", () => {
    render(<FaixaTotais {...dezembro} grafico={<p>linha dos gastos</p>} />);
    expect(screen.getByTestId("indicadores")).toContainElement(screen.getByText("linha dos gastos"));
    expect(screen.queryByRole("listitem")).not.toBeInTheDocument();
    expect(screen.queryByText(/ que nov/)).not.toBeInTheDocument();
  });

  it("em todos os meses mostra os totais e a barra", () => {
    render(<FaixaTotais {...dezembro} mes="todos" />);
    expect(screen.getByRole("heading", { name: "Resumo de todos os meses" })).toBeInTheDocument();
    expect(screen.getByTestId("barra-receita")).toBeInTheDocument();
  });

  it.each([
    ["receitas", "sobrou", "receita"],
    ["despesas", "gasto", "despesa"],
    ["investimentos", "investido", "investimento"],
  ])("o valor de %s e a parte %s da barra têm a mesma cor", (total, parte, cor) => {
    render(<FaixaTotais {...dezembro} />);
    expect(screen.getByTestId(`valor-${total}`)).toHaveClass(`text-resumo-${cor}`);
    expect(screen.getByTestId(`parte-${parte}`)).toHaveClass(`bg-resumo-${cor}`, "bg-linear-to-r", `from-resumo-${cor}`, `to-resumo-${cor}-forte`);
  });

  describe("balão da barra", () => {
    const balao = () => screen.queryByTestId("balao-da-barra")?.textContent?.replace(/\s/g, " ") ?? null;

    it("aparece com o mouse em cada parte e some quando ele sai da barra", async () => {
      const user = userEvent.setup();
      render(<FaixaTotais {...dezembro} />);
      expect(balao()).toBeNull();

      await user.hover(screen.getByTestId("parte-sobrou"));
      expect(balao()).toBe("sobrouR$ 2.800,00");
      await user.hover(screen.getByTestId("parte-gasto"));
      expect(balao()).toBe("gastoR$ 2.900,00");
      // O mouse pode passar para o balão sem ele sumir.
      fireEvent.pointerOut(screen.getByTestId("parte-gasto"), { pointerType: "mouse", relatedTarget: screen.getByTestId("balao-da-barra") });
      expect(balao()).toBe("gastoR$ 2.900,00");
      await user.hover(screen.getByTestId("resumo-lancamentos"));
      expect(balao()).toBeNull();
    });

    it("abre com o toque, troca de parte e fecha com o toque fora", async () => {
      const user = userEvent.setup();
      render(<FaixaTotais {...dezembro} />);
      const tocar = (id: string) => user.pointer({ keys: "[TouchA]", target: screen.getByTestId(id) });

      await tocar("parte-gasto");
      expect(balao()).toBe("gastoR$ 2.900,00");
      await tocar("parte-investido");
      expect(balao()).toBe("investidoR$ 500,00");
      await tocar("resumo-lancamentos");
      expect(balao()).toBeNull();
    });

    it("fecha com o toque fora mesmo quando o toque não dá foco à parte", () => {
      render(<FaixaTotais {...dezembro} />);
      fireEvent.click(screen.getByTestId("parte-gasto"));
      expect(balao()).toBe("gastoR$ 2.900,00");
      fireEvent.pointerDown(document.body);
      expect(balao()).toBeNull();
    });

    it("segue o foco do teclado e fecha com Esc", async () => {
      const user = userEvent.setup();
      render(<FaixaTotais {...dezembro} />);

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
      render(<FaixaTotais {...dezembro} receitas={1000} despesas={500} investimentos={0} saldo={500} />);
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
    const { rerender } = render(<FaixaTotais {...dezembro} />);
    const partes = ["gasto", "investido", "sobrou"].map((id) => screen.getByTestId(`parte-${id}`));
    expect(partes.map((parte) => parte.style.getPropertyValue("--ordem"))).toEqual(["0", "1", "2"]);
    for (const parte of partes) expect(parte).toHaveClass("enche-parte");

    rerender(<FaixaTotais {...dezembro} mes="2026-11" despesas={3000} saldo={2700} />);
    expect(["gasto", "investido", "sobrou"].map((id) => screen.getByTestId(`parte-${id}`))).toEqual(partes);
    expect(screen.getByTestId("parte-gasto")).toBe(partes[0]);
  });

  it("a barra é contínua, sem espaço entre as partes", () => {
    render(<FaixaTotais {...dezembro} />);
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
      render(<FaixaTotais {...dezembro} limite={limite} />);
      expect(screen.getByTestId("marca-limite")).toHaveStyle({ left: "60%" });
      expect(screen.getByText("limite 60%")).toBeInTheDocument();
      expect(texto("limite-total")).toBe("Seu limite de gastos é 60% da receita (R$ 3.720,00). Ainda dá para gastar R$ 820,00.");
      // A frase fica em cima da barra.
      expect(screen.getByTestId("limite-total").compareDocumentPosition(screen.getByTestId("barra-receita"))).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    });

    it("a marca fica fora da barra, que continua igual", () => {
      const { rerender } = render(<FaixaTotais {...dezembro} />);
      const semLimite = screen.getByTestId("barra-receita").outerHTML;
      rerender(<FaixaTotais {...dezembro} limite={{ ...limite, limite: 3000 }} />);

      expect(screen.getByTestId("barra-receita").outerHTML).toBe(semLimite);
      expect(screen.getByTestId("barra-receita")).not.toContainElement(screen.getByTestId("marca-limite"));
    });

    it("diz em vermelho quanto passou, também com limite em reais", () => {
      render(<FaixaTotais {...dezembro} limite={{ ...limite, percentual: null, limite: 2500, situacao: "passou" }} />);
      expect(texto("limite-total")).toBe("Seu limite de gastos é R$ 2.500,00. Você passou R$ 400,00 do limite.");
      expect(screen.getByText(/Você passou/)).toHaveClass("text-despesa");
      expect(screen.getByText("limite")).toBeInTheDocument();
    });

    it("sem receita no mês mostra só a frase, com o mês usado na conta", () => {
      render(<FaixaTotais {...dezembro} receitas={0} saldo={-3400} limite={{ ...limite, receita: { mes: "2026-11", valor: 6200, doMesAnterior: true } }} />);
      expect(screen.queryByTestId("marca-limite")).not.toBeInTheDocument();
      expect(texto("limite-total")).toMatch(/Ainda dá para gastar R\$ 820,00\. Por enquanto a conta usa a receita de nov, porque a deste mês ainda é menor\.$/);
    });

    it("limite maior que a barra não tem marca", () => {
      render(<FaixaTotais {...dezembro} limite={{ ...limite, limite: 7000 }} />);
      expect(screen.queryByTestId("marca-limite")).not.toBeInTheDocument();
      expect(screen.getByTestId("limite-total")).toBeInTheDocument();
    });

    it("sem receita nenhuma explica por que não há valor", () => {
      render(<FaixaTotais {...dezembro} receitas={0} limite={{ ...limite, limite: null }} />);
      expect(texto("limite-total")).toBe("Seu limite de gastos é 60% da receita. O valor em reais aparece quando você adicionar uma receita.");
    });

    it("sem limite definido não mostra marca nem frase", () => {
      render(<FaixaTotais {...dezembro} />);
      expect(screen.queryByTestId("marca-limite")).not.toBeInTheDocument();
      expect(screen.queryByTestId("limite-total")).not.toBeInTheDocument();
    });
  });

  it("carregando, guarda o lugar da barra e mostra os botões desligados", () => {
    const grafico = <p>linha dos gastos</p>;
    const { rerender } = render(<FaixaTotais {...dezembro} grafico={grafico} onImposto={vi.fn()} carregando />);

    expect(screen.getByTestId("lugar-da-barra")).toHaveClass("h-10");
    expect(screen.queryByTestId("barra-receita")).not.toBeInTheDocument();
    expect(screen.getByTestId("lugar-da-linha")).toBeInTheDocument();
    expect(screen.queryByText("linha dos gastos")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Definir limites" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Baixar Excel ou PDF" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Imposto de renda" })).toBeEnabled();

    rerender(<FaixaTotais {...dezembro} grafico={grafico} onImposto={vi.fn()} onExportar={vi.fn()} />);
    expect(screen.queryByTestId("lugar-da-barra")).not.toBeInTheDocument();
    expect(screen.getByTestId("barra-receita")).toBeInTheDocument();
    expect(screen.queryByTestId("lugar-da-linha")).not.toBeInTheDocument();
    expect(screen.getByText("linha dos gastos")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Baixar Excel ou PDF" })).toBeEnabled();
  });

  it("os botões Exportar e Imposto de renda só aparecem com a ação deles", async () => {
    const onExportar = vi.fn();
    const onImposto = vi.fn();
    const { rerender } = render(<FaixaTotais {...dezembro} />);
    for (const nome of ["Baixar Excel ou PDF", "Imposto de renda"]) expect(screen.queryByRole("button", { name: nome })).not.toBeInTheDocument();

    rerender(<FaixaTotais {...dezembro} onExportar={onExportar} onImposto={onImposto} />);
    await userEvent.click(screen.getByRole("button", { name: "Imposto de renda" }));
    expect(onImposto).toHaveBeenCalledOnce();
    expect(onExportar).not.toHaveBeenCalled();
  });
});
