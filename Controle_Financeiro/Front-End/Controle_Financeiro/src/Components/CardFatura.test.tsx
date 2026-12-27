import { act, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CardFatura } from "./CardFatura";
import { IconeCategoria } from "./IconeCategoria";
import { Finalidade } from "../Types/Finalidade";
import { faturasDoMes, type CompraDaFatura } from "../Utils/fatura";
import { definirValoresVisiveis } from "../Utils/valoresVisiveis";

const NUBANK = { id: 10, nome: "Nubank", imagem: "nubank.png", diaFechamento: 10, diaVencimento: 17 };

const CATEGORIAS = [
  { id: 1, descricao: "Mercado", finalidade: Finalidade.Despesa },
  { id: 2, descricao: "Casa e eletrônicos", finalidade: Finalidade.Despesa },
];

const item = (id: number, descricaoCompra: string, valor: number, extras: Partial<CompraDaFatura> = {}): CompraDaFatura => ({
  id,
  descricaoCompra,
  valor,
  mes: "2026-12",
  dataCompra: "2026-12-01T00:00:00",
  origem: "parcela",
  paga: false,
  cartaoId: 10,
  categoriaId: 1,
  ...extras,
});

const MERCADO = item(1, "Mercado", 280, { origem: "avista" });
const NOTEBOOK = item(2, "Notebook", 120, { categoriaId: 2 });
const GELADEIRA = item(3, "Geladeira", 100, { paga: true });

function renderizar(compras: CompraDaFatura[], cartao = NUBANK, hoje = "2026-12-01", categorias = CATEGORIAS) {
  const faturas = faturasDoMes(compras, [cartao], "2026-12");
  render(
    <CardFatura
      cartoes={[cartao]}
      categorias={categorias}
      faturasPorCartao={faturas}
      historicoFaturas={[{ chave: "2026-12", mes: "dez/26", total: faturas[0]?.total ?? 0 }]}
      mesFaturaSelecionado="2026-12"
      setMesFaturaSelecionado={vi.fn()}
      loadingFaturas={false}
      totalFaturaAtual={faturas[0]?.total ?? 0}
      quantidadeItensFatura={compras.length}
      hoje={hoje}
      onParceladas={vi.fn()}
      onGerenciarCartoes={vi.fn()}
    />,
  );
}

const linha = (descricao: string) => screen.getByText(descricao).closest("[data-testid=compra-cupom]") as HTMLElement;

const desenho = (elemento: HTMLElement) => elemento.querySelector("path")!.getAttribute("d");
const desenhoDaCategoria = (nome: string) => desenho(render(<IconeCategoria nome={nome} />).container);

afterEach(() => {
  act(() => definirValoresVisiveis(true));
  localStorage.clear();
});

describe("CardFatura", () => {
  it("mostra a parcela paga com a etiqueta e quanto do total já foi pago em parcelas", () => {
    renderizar([MERCADO, NOTEBOOK, GELADEIRA]);

    expect(screen.getByTestId("total-fatura")).toHaveTextContent(/R\$\s500,00/);
    expect(screen.getByTestId("total-pago-fatura")).toHaveTextContent(/^R\$\s100,00 em parcelas já pagas$/);
    expect(within(linha("Geladeira")).getByText("Paga")).toBeInTheDocument();
    expect(within(linha("Notebook")).queryByText("Paga")).not.toBeInTheDocument();
    expect(within(linha("Mercado")).queryByText("Paga")).not.toBeInTheDocument();
  });

  it("marca como prevista só a compra à vista depois de hoje, e a soma no total", () => {
    const futura = { dataCompra: "2026-12-05T00:00:00" };
    renderizar([MERCADO, item(4, "Presente", 50, { origem: "avista", ...futura }), item(5, "Sofá", 70, futura)]);

    expect(within(linha("Presente")).getByText("Previsto")).toBeInTheDocument();
    expect(screen.getAllByText("Previsto")).toHaveLength(1);
    expect(screen.getByTestId("total-cupom")).toHaveTextContent(/R\$\s400,00/);
  });

  it("cada compra, à vista ou parcela, mostra o ícone da categoria com o nome dela", () => {
    renderizar([MERCADO, NOTEBOOK]);

    const mercado = within(linha("Mercado")).getByRole("img", { name: "Mercado" });
    const notebook = within(linha("Notebook")).getByRole("img", { name: "Casa e eletrônicos" });
    expect(mercado).toHaveAttribute("title", "Mercado");
    expect(notebook).toHaveAttribute("title", "Casa e eletrônicos");
    expect(desenho(mercado)).toBe(desenhoDaCategoria("Mercado"));
    expect(desenho(notebook)).toBe(desenhoDaCategoria("Casa e eletrônicos"));
  });

  it("sem as categorias carregadas, mostra os três pontinhos e continua com a descrição e o valor", () => {
    renderizar([NOTEBOOK], NUBANK, "2026-12-01", []);

    const compra = linha("Notebook");
    expect(within(compra).queryByRole("img")).not.toBeInTheDocument();
    expect(desenho(compra)).toBe(desenhoDaCategoria("Outros"));
    expect(compra).toHaveTextContent(/Notebook.*R\$\s120,00/);
  });

  it("o cupom traz a data e o tipo de cada compra e o total no pé, fora da lista que rola", () => {
    renderizar([MERCADO, NOTEBOOK]);

    expect(linha("Mercado")).toHaveTextContent(/R\$\s280,00.*01\/12\/2026 · Compra à vista/);
    expect(linha("Notebook")).toHaveTextContent(/01\/12\/2026 · Parcela/);
    const total = screen.getByTestId("total-cupom");
    expect(total).toHaveTextContent(/^Total · 2 compras\s*R\$\s400,00$/);
    expect(screen.getByRole("group", { name: "Compras da fatura Nubank" })).not.toContainElement(total);
  });

  it("o extrato aparece inteiro no celular e, no computador, rola no cupom e recebe o foco", () => {
    renderizar([MERCADO, NOTEBOOK]);

    const lista = screen.getByRole("group", { name: "Compras da fatura Nubank" });
    expect(lista).toHaveAttribute("tabindex", "0");
    expect(lista).toHaveClass("lg:max-h-[27rem]", "lg:overflow-y-auto");
    expect(lista).not.toHaveClass("max-h-[27rem]", "overflow-y-auto");
  });

  it("sem parcela paga, não mostra o valor já pago", () => {
    renderizar([MERCADO, NOTEBOOK]);

    expect(screen.queryByTestId("total-pago-fatura")).not.toBeInTheDocument();
    expect(screen.queryByText("Paga")).not.toBeInTheDocument();
  });

  it("o olhinho esconde o valor já pago", () => {
    renderizar([GELADEIRA]);
    act(() => definirValoresVisiveis(false));

    expect(screen.getByTestId("total-pago-fatura")).toHaveTextContent("R$ •••• em parcelas já pagas");
  });

  it("mês sem compra diz que não há compras, sem falar em pendentes", () => {
    renderizar([]);

    expect(screen.getByText("Não há compras neste cartão na fatura de dezembro de 2026.")).toBeInTheDocument();
    expect(screen.getByText("Nenhuma compra nas faturas de dezembro de 2026.")).toBeInTheDocument();
    expect(screen.queryByText(/pendente/)).not.toBeInTheDocument();
  });

  it("mostra só o dia de pagar quando o vencimento é dia útil", () => {
    renderizar([MERCADO]);

    expect(screen.getByTestId("pagamento-fatura").textContent).toBe("Pagar até qui, 17/12");
  });

  it("mostra o dia adiado e o motivo quando o vencimento cai no fim de semana", () => {
    renderizar([MERCADO], { ...NUBANK, diaVencimento: 12 });

    expect(screen.getByTestId("pagamento-fatura").textContent).toBe("Pagar até seg, 14/12Vencimento dia 12, sábado.");
  });

  it.each([
    ["na véspera", "2026-12-16", "Pagar até qui, 17/12"],
    ["no próprio dia", "2026-12-17", "Pagar até qui, 17/12"],
    ["no dia seguinte", "2026-12-18", "O prazo foi até qui, 17/12"],
  ])("%s do pagamento mostra o texto certo", (_quando, hoje, texto) => {
    renderizar([MERCADO], NUBANK, hoje);

    expect(screen.getByTestId("pagamento-fatura").textContent).toBe(texto);
  });

  it("no pagamento adiado, o prazo só passa depois do dia útil e o motivo continua", () => {
    renderizar([MERCADO], { ...NUBANK, diaVencimento: 12 }, "2026-12-15");

    expect(screen.getByTestId("pagamento-fatura").textContent).toBe("O prazo foi até seg, 14/12Vencimento dia 12, sábado.");
  });
});
