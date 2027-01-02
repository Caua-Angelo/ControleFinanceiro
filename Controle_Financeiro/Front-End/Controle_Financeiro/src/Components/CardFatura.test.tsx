import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CardFatura } from "./CardFatura";
import { IconeCategoria } from "./IconeCategoria";
import { Finalidade } from "../Types/Finalidade";
import { faturasDoMes, type CompraDaFatura } from "../Utils/fatura";
import { simularTela } from "../test/tela";
import { definirValoresVisiveis } from "../Utils/valoresVisiveis";
import type { CartaoResponse } from "../Services/CartaoService";
import type { PagamentoFaturaResponse } from "../Services/PagamentoFaturaService";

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

const PERIODO = {
  id: "faturas",
  periodo: { de: "2026-07", ate: "2026-12" },
  onPeriodo: vi.fn(),
  atalhos: [],
  mesDisponivel: () => true,
  permiteAnoSeguinte: () => false,
};

function renderizar(compras: CompraDaFatura[], cartao = NUBANK, hoje = "2026-12-01", categorias = CATEGORIAS) {
  const faturas = faturasDoMes(compras, [cartao], "2026-12");
  render(
    <CardFatura
      cartoes={[cartao]}
      categorias={categorias}
      faturasPorCartao={faturas}
      historicoFaturas={[{ chave: "2026-12", mes: "dez/26", total: faturas[0]?.total ?? 0 }]}
      periodoDoGrafico={PERIODO}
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

/** A compra no extrato; a mesma palavra pode ser também o nome de uma categoria na lista ao lado. */
const linha = (descricao: string) => screen.getAllByTestId("compra-cupom").find((compra) => within(compra).queryByText(descricao)) as HTMLElement;

const desenho = (elemento: HTMLElement) => elemento.querySelector("path")!.getAttribute("d");
const desenhoDaCategoria = (nome: string) => desenho(render(<IconeCategoria nome={nome} />).container);

afterEach(() => {
  act(() => definirValoresVisiveis(true));
  localStorage.clear();
  vi.unstubAllGlobals();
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
    expect(lista).toHaveClass("lg:max-h-[38rem]", "lg:overflow-y-auto");
    expect(lista).not.toHaveClass("max-h-[38rem]", "overflow-y-auto");
  });

  it("marca o cartão escolhido em roxo, sem o verde das receitas", () => {
    renderizar([]);
    const escolhido = screen.getAllByRole("button", { pressed: true }).find((botao) => botao.querySelector("img, svg"))!;
    expect(escolhido).toHaveClass("border-tinta", "bg-tinta/10");
    expect(escolhido.outerHTML).not.toMatch(/receita/);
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

    expect(screen.getByText("Nenhuma compra na fatura de dezembro de 2026")).toBeInTheDocument();
    expect(screen.getByText("Nenhuma compra nas faturas de dezembro de 2026")).toBeInTheDocument();
    expect(screen.queryByText(/pendente/)).not.toBeInTheDocument();
  });

  it("mostra só o dia de pagar quando o vencimento é dia útil", () => {
    renderizar([MERCADO]);

    expect(screen.getByTestId("pagamento-fatura").textContent).toBe("Pagar até qui, 17/12");
  });

  it("mostra o dia adiado e o motivo quando o vencimento cai no fim de semana", () => {
    renderizar([MERCADO], { ...NUBANK, diaVencimento: 12 });

    expect(screen.getByTestId("pagamento-fatura").textContent).toBe("Pagar até seg, 14/12Vence no dia 12, um sábado. Por isso dá para pagar no próximo dia útil.");
  });

  it.each([
    ["na véspera", "2026-12-16", "Pagar até qui, 17/12"],
    ["no próprio dia", "2026-12-17", "Pagar até qui, 17/12"],
    ["no dia seguinte", "2026-12-18", "O prazo para pagar foi até qui, 17/12"],
  ])("%s do pagamento mostra o texto certo", (_quando, hoje, texto) => {
    renderizar([MERCADO], NUBANK, hoje);

    expect(screen.getByTestId("pagamento-fatura").textContent).toBe(texto);
  });

  it("no pagamento adiado, o prazo só passa depois do dia útil e o motivo continua", () => {
    renderizar([MERCADO], { ...NUBANK, diaVencimento: 12 }, "2026-12-15");

    expect(screen.getByTestId("pagamento-fatura").textContent).toBe("O prazo para pagar foi até seg, 14/12Vence no dia 12, um sábado. Por isso dá para pagar no próximo dia útil.");
  });
});

describe("CardFatura, destaque por categoria", () => {
  const VISA = { id: 20, nome: "Visa", imagem: "", diaFechamento: 10, diaVencimento: 17 };
  const FATURAS = [MERCADO, NOTEBOOK, GELADEIRA, item(6, "Feira", 40, { cartaoId: 20 }), item(7, "Padaria", 30, { mes: "2027-01" })];
  const rolar = vi.fn();

  function Tela({ mes }: { mes: string }) {
    return (
      <CardFatura
        cartoes={[NUBANK, VISA]}
        categorias={CATEGORIAS}
        faturasPorCartao={faturasDoMes(FATURAS, [NUBANK, VISA], mes)}
        historicoFaturas={[]}
        periodoDoGrafico={PERIODO}
        mesFaturaSelecionado={mes}
        setMesFaturaSelecionado={vi.fn()}
        loadingFaturas={false}
        totalFaturaAtual={0}
        quantidadeItensFatura={0}
        hoje="2026-12-01"
        onParceladas={vi.fn()}
        onGerenciarCartoes={vi.fn()}
      />
    );
  }

  const categoria = (nome: string) => screen.getByRole("button", { name: new RegExp(`^${nome}.*da fatura`) });
  const acesas = () => screen.getAllByTestId("compra-cupom").filter((compra) => compra.dataset.acesa === "true");

  beforeEach(() => {
    rolar.mockClear();
    Element.prototype.scrollIntoView = rolar;
  });
  afterEach(() => {
    delete (Element.prototype as Partial<Element>).scrollIntoView;
  });

  it("começa sem destaque e sem rolar a tela", () => {
    render(<Tela mes="2026-12" />);

    expect(acesas()).toHaveLength(0);
    expect(linha("Notebook")).not.toHaveClass("text-texto-suave");
    expect(rolar).not.toHaveBeenCalled();
  });

  it("destaca as compras da categoria, clareia as outras, mantém o total e volta ao normal ao tocar de novo", () => {
    render(<Tela mes="2026-12" />);
    fireEvent.click(categoria("Mercado"));

    expect(categoria("Mercado")).toHaveAttribute("aria-pressed", "true");
    expect(acesas()).toEqual([linha("Mercado"), linha("Geladeira")]);
    expect(linha("Notebook")).toHaveClass("text-texto-suave");
    expect(screen.getByTestId("total-cupom")).toHaveTextContent(/3 compras\s*R\$\s500,00/);

    fireEvent.click(categoria("Mercado"));
    expect(acesas()).toHaveLength(0);
    expect(linha("Notebook")).not.toHaveClass("text-texto-suave");
  });

  it("rola até a primeira compra destacada, sem animação para quem pediu menos movimento", () => {
    render(<Tela mes="2026-12" />);
    fireEvent.click(categoria("Mercado"));

    expect(rolar).toHaveBeenCalledExactlyOnceWith({ block: "nearest", behavior: "auto" });
    expect(rolar.mock.contexts[0]).toBe(linha("Mercado"));
  });

  it("rola com animação quando ela está ligada", () => {
    simularTela();
    render(<Tela mes="2026-12" />);
    fireEvent.click(categoria("Mercado"));

    expect(rolar).toHaveBeenCalledWith({ block: "nearest", behavior: "smooth" });
  });

  it("trocar de cartão ou de mês tira o destaque", () => {
    const { rerender } = render(<Tela mes="2026-12" />);
    fireEvent.click(categoria("Mercado"));
    fireEvent.click(screen.getByRole("button", { name: /^Visa/ }));
    expect(linha("Feira")).toBeInTheDocument();
    expect(acesas()).toHaveLength(0);

    fireEvent.click(screen.getByRole("button", { name: /Nubank/ }));
    fireEvent.click(categoria("Casa e eletrônicos"));
    fireEvent.click(categoria("Mercado"));
    rerender(<Tela mes="2027-01" />);
    expect(linha("Padaria")).toBeInTheDocument();
    expect(acesas()).toHaveLength(0);
  });

  it("no celular, mostra a categoria em cima das compras, e Limpar tira o destaque sem perder o foco", () => {
    vi.stubGlobal("matchMedia", (media: string) => ({ matches: media.includes("max-width: 1023px") || media.includes("prefers-reduced-motion"), media, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
    render(<Tela mes="2026-12" />);
    fireEvent.click(categoria("Mercado"));

    expect(rolar).toHaveBeenCalledWith({ block: "center", behavior: "auto" });
    expect(screen.getByTestId("resumo-destaque")).toHaveTextContent(/^Mercado · R\$\s380,00Limpar$/);

    fireEvent.click(screen.getByRole("button", { name: "Limpar" }));
    expect(acesas()).toHaveLength(0);
    expect(screen.queryByTestId("resumo-destaque")).not.toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Compras da fatura Nubank" })).toHaveFocus();
  });

  it("no computador, não repete a categoria em cima das compras", () => {
    render(<Tela mes="2026-12" />);
    fireEvent.click(categoria("Mercado"));

    expect(screen.queryByTestId("resumo-destaque")).not.toBeInTheDocument();
  });
});

describe("CardFatura, pagamento da fatura e limite", () => {
  const pago = (id: number, valor: number, data = "2026-12-05"): PagamentoFaturaResponse => ({ id, cartaoId: 10, mes: "2026-12-01", valor, data });

  function comPagamentos(pagamentos: PagamentoFaturaResponse[], { cartao = { ...NUBANK, limite: 5000 } as CartaoResponse, compras = [MERCADO, NOTEBOOK], hoje = "2026-12-11", onPagamentos = vi.fn().mockResolvedValue(undefined), onGerenciarCartoes = vi.fn(), onExcluirPagamento = vi.fn() } = {}) {
    const faturas = faturasDoMes(compras, [cartao], "2026-12", pagamentos);
    render(
      <CardFatura
        cartoes={[cartao]}
        categorias={CATEGORIAS}
        faturasPorCartao={faturas}
        historicoFaturas={[{ chave: "2026-12", mes: "dez/26", total: faturas[0]?.total ?? 0 }]}
        periodoDoGrafico={PERIODO}
        mesFaturaSelecionado="2026-12"
        setMesFaturaSelecionado={vi.fn()}
        loadingFaturas={false}
        totalFaturaAtual={faturas[0]?.total ?? 0}
        quantidadeItensFatura={compras.length}
        hoje={hoje}
        onParceladas={vi.fn()}
        onGerenciarCartoes={onGerenciarCartoes}
        comprasNasFaturas={compras}
        pagamentosFatura={pagamentos}
        onPagamentos={onPagamentos}
        onExcluirPagamento={onExcluirPagamento}
      />,
    );
    return { onPagamentos, onGerenciarCartoes, onExcluirPagamento };
  }

  it("fatura toda paga mostra a data, a etiqueta em todas as compras e não oferece pagar de novo", () => {
    comPagamentos([pago(1, 400)]);

    expect(screen.getByTestId("pagamento-fatura")).toHaveTextContent("Paga em 05/12/2026");
    expect(screen.queryByText(/Pagar até|O prazo para pagar/)).not.toBeInTheDocument();
    expect(within(linha("Mercado")).getByText("Paga")).toBeInTheDocument();
    expect(within(linha("Notebook")).getByText("Paga")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Paguei a fatura" })).not.toBeInTheDocument();
    expect(screen.getByTestId("total-cupom")).toHaveTextContent(/R\$\s400,00/);
  });

  it("paga em parte, mostra quanto foi pago e quanto falta, e o prazo continua", () => {
    comPagamentos([pago(1, 150)], { hoje: "2026-12-01" });

    expect(screen.getByTestId("situacao-fatura")).toHaveTextContent(/R\$\s150,00 pagos · faltam R\$\s250,00/);
    expect(screen.getByTestId("pagamento-fatura")).toHaveTextContent(/Pagar até/);
    expect(screen.getByRole("button", { name: "Paguei a fatura" })).toBeInTheDocument();
  });

  it("lista os pagamentos e exclui um depois de confirmar", async () => {
    const { onExcluirPagamento } = comPagamentos([pago(7, 150)]);

    const lista = screen.getByTestId("pagamentos-da-fatura");
    expect(within(lista).getByText("05/12/2026", { exact: false })).toHaveTextContent(/05\/12\/2026 · R\$\s150,00/);
    fireEvent.click(within(lista).getByRole("button", { name: "Excluir o pagamento de 05/12/2026" }));
    const janela = screen.getByRole("dialog", { name: "Excluir o pagamento de 05/12/2026?" });
    expect(janela).toHaveTextContent(/volta a faltar nesta fatura e a ocupar o limite/);
    fireEvent.click(within(janela).getByRole("button", { name: "Excluir" }));

    expect(onExcluirPagamento).toHaveBeenCalledWith(7);
  });

  it("abre a janela de pagar com o que falta", () => {
    comPagamentos([pago(1, 150)], { hoje: "2026-12-01" });

    fireEvent.click(screen.getByRole("button", { name: "Paguei a fatura" }));

    expect(screen.getByRole("dialog", { name: "Paguei a fatura Nubank" })).toBeInTheDocument();
    expect(screen.getByLabelText("Valor pago")).toHaveValue("R$ 250,00");
    expect(screen.getByLabelText("Dia em que pagou")).toHaveValue("2026-12-01");
  });

  it("mostra o limite, o usado e o disponível do cartão escolhido", () => {
    comPagamentos([pago(1, 150)], { hoje: "2026-12-01" });

    const limite = screen.getByTestId("limite-do-cartao");
    expect(within(limite).getByRole("heading", { name: "Limite do Nubank" })).toBeInTheDocument();
    expect(limite).toHaveTextContent(/R\$\s5\.000,00/);
    expect(within(limite).getByRole("button", { name: "Sobre o limite" })).toHaveAccessibleDescription(/Juros e anuidade não entram/);
    expect(screen.getByTestId("limite-usado")).toHaveTextContent(/R\$\s250,00/);
    expect(screen.getByTestId("limite-disponivel")).toHaveTextContent(/R\$\s4\.750,00/);
    expect(screen.getByTestId("barra-do-limite")).toHaveStyle({ width: "5%" });
  });

  it("acima do limite, a barra fica cheia e o texto diz quanto passou", () => {
    comPagamentos([], { cartao: { ...NUBANK, limite: 100 }, hoje: "2026-12-01" });

    expect(screen.getByTestId("barra-do-limite")).toHaveStyle({ width: "100%" });
    expect(screen.getByTestId("limite-do-cartao")).toHaveTextContent(/Passou R\$\s300,00 do limite\./);
  });

  it("o olhinho esconde os valores e a barra do limite", () => {
    act(() => definirValoresVisiveis(false));
    comPagamentos([], { hoje: "2026-12-01" });

    expect(screen.getByTestId("limite-usado")).toHaveTextContent("R$ ••••");
    expect(screen.queryByTestId("barra-do-limite")).not.toBeInTheDocument();
  });

  it("sem limite, oferece informar o limite", () => {
    const { onGerenciarCartoes } = comPagamentos([], { cartao: NUBANK, hoje: "2026-12-01" });

    fireEvent.click(within(screen.getByTestId("limite-do-cartao")).getByRole("button", { name: "Informar o limite" }));
    expect(onGerenciarCartoes).toHaveBeenCalled();
  });

  it("com o olhinho fechado, a confirmação de excluir o pagamento esconde o valor", () => {
    act(() => definirValoresVisiveis(false));
    comPagamentos([pago(7, 150)]);
    fireEvent.click(screen.getByRole("button", { name: "Excluir o pagamento de 05/12/2026" }));

    const janela = screen.getByRole("dialog", { name: "Excluir o pagamento de 05/12/2026?" });
    expect(janela).toHaveTextContent("O valor de R$ •••• volta a faltar");
    expect(janela.textContent).not.toContain("150");
  });
});
