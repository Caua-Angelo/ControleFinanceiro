import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { CartaoResponse } from "../Services/CartaoService";
import { Finalidade } from "../Types/Finalidade";
import type { TransacaoComCartao } from "../Utils/mesesLancamento";
import { definirValoresVisiveis } from "../Utils/valoresVisiveis";
import { AnaliseGastos } from "./AnaliseGastos";
import { IconeCategoria } from "./IconeCategoria";

const NOMES = ["Mercado", "Lazer", "Saúde", "Transporte", "Pets", "Viagens", "Educação", "Moradia"];
const base = { usuarioId: 1, usuarioNome: "Teste", categoriaDescricao: "Categoria" };
let id = 1;
const receita = (mes: string, valor: number): TransacaoComCartao => ({ ...base, id: id++, descricao: "Salário", valor, tipo: 1, categoriaId: 20, finalidadeCategoria: Finalidade.Receita, data: `${mes}-05` });
const gasto = (mes: string, valor: number, categoriaId = 1, descricao = "Feira"): TransacaoComCartao => ({ ...base, id: id++, descricao, valor, tipo: 2, categoriaId, finalidadeCategoria: Finalidade.Despesa, data: `${mes}-09` });
const aporte = (mes: string, valor: number): TransacaoComCartao => ({ ...base, id: id++, descricao: "MXRF11", valor, tipo: 3, categoriaId: 30, categoriaDescricao: "Ações e fundos", finalidadeCategoria: Finalidade.Investimento, data: `${mes}-07` });

const TRES_MESES = [
  ...["2026-09", "2026-10", "2026-11"].map((mes) => receita(mes, 2400)),
  gasto("2026-09", 900),
  gasto("2026-10", 1200),
  gasto("2026-11", 1500),
  aporte("2026-11", 600),
];

const CATEGORIAS = NOMES.map((descricao, i) => ({ id: i + 1, descricao, finalidade: Finalidade.Despesa }));

const card = async (titulo: string) => (await screen.findByRole("heading", { level: 2, name: titulo })).closest("section")!;
const texto = (elemento: HTMLElement) => elemento.textContent!.replace(/\s/g, " ");
const painel = () => card("Você gasta em média por mês");
const abrir = (transacoes: TransacaoComCartao[], dadosCompletos = true, cartoes: CartaoResponse[] = []) =>
  render(<AnaliseGastos transacoes={transacoes} compras={[]} cartoes={cartoes} meses={3} dadosCompletos={dadosCompletos} categorias={CATEGORIAS} estadoDasCategorias="pronto" />);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(2026, 11, 25, 12) });
});
afterEach(() => {
  act(() => definirValoresVisiveis(true));
  vi.useRealTimers();
});

const provento = (data: string, valor: number): TransacaoComCartao => ({ ...receita("2026-11", valor), id: id++, descricao: "PETR4", categoriaId: 21, categoriaDescricao: "Rendimentos", data });

describe("Proventos no painel do topo", () => {
  it("abre nos gastos e troca só o painel ao clicar em Proventos", async () => {
    abrir([...TRES_MESES, provento("2026-11-10", 40), provento("2027-01-04", 12), provento("2028-08-16", 30)]);

    const topo = await painel();
    expect(within(topo).getByRole("button", { name: "Gastos e investimentos" })).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(within(topo).getByRole("button", { name: "Proventos" }));

    expect(texto(topo)).toContain("Você ainda vai receberR$ 42em proventos até ago/28");
    expect(texto(topo)).toContain("Recebeu desde set/26R$ 40Recebe em janeiroR$ 12");
    expect(within(topo).queryByTestId("curva")).not.toBeInTheDocument();
    expect(await card("No que você gasta")).toBeInTheDocument();

    await userEvent.click(within(topo).getByRole("button", { name: "Gastos e investimentos" }));
    expect(texto(topo)).toContain("Você gasta em média por mês");
  });

  it("sem nada a receber, destaca o que já foi recebido", async () => {
    abrir([...TRES_MESES, provento("2026-11-10", 40)]);

    const topo = await painel();
    await userEvent.click(within(topo).getByRole("button", { name: "Proventos" }));
    expect(texto(topo)).toContain("Você recebeuR$ 40em proventos desde set/26");
    expect(topo).toHaveTextContent("Nenhum provento previsto.");
  });

  it("não mostra o botão para quem não tem provento", async () => {
    abrir(TRES_MESES);
    expect(within(await painel()).queryByRole("button")).not.toBeInTheDocument();
  });
});

describe("AnaliseGastos", () => {
  it("mostra no topo as médias e de quantos meses elas são", async () => {
    abrir(TRES_MESES);

    const topo = texto(await painel());
    expect(topo).toContain("Você gasta em média por mêsR$ 1.200nos últimos 3 meses");
    expect(topo).toContain("GanhaR$ 2.400InvesteR$ 200SobraR$ 1.000");
  });

  it("conta só os meses usados na média", async () => {
    abrir([gasto("2026-10", 900), gasto("2026-11", 1500)]);
    expect(texto(await painel())).toContain("nos últimos 2 meses");
  });

  it("com um mês só, diz o nome dele e que faltou dinheiro", async () => {
    abrir([gasto("2026-11", 900)]);

    const topo = texto(await painel());
    expect(topo).toContain("em novembro");
    expect(topo).toContain("FaltaR$ 900");
  });

  it("fala em média só onde o número é média", async () => {
    abrir(TRES_MESES);

    expect(await card("No que você gasta")).toHaveTextContent("Média por mês nos últimos 3 meses");
    expect(await card("O que mudou em novembro")).toHaveTextContent("Comparado com a sua média");
    expect(await card("Gastos que se repetem")).toHaveTextContent("Média de cada um");
    expect(await card("Como você paga")).not.toHaveTextContent(/média/i);
    expect(await card("No que você investe")).not.toHaveTextContent(/média/i);
  });

  it("mostra em que a pessoa investe, com o total e os ativos", async () => {
    abrir([...TRES_MESES, aporte("2026-10", 300)]);

    const investe = texto(await card("No que você investe"));
    expect(investe).toContain("R$ 900em 3 meses");
    expect(investe).toContain("Ações e fundos100%");
    expect(investe).toContain("MXRF11 R$ 900");
  });

  it("mostra o que mudou e o que se repete", async () => {
    abrir(TRES_MESES);

    expect(texto(await card("O que mudou em novembro"))).toContain("R$ 450a mais em Mercado");
    expect(texto(await card("Gastos que se repetem"))).toContain("Feira R$ 1.200");
  });

  it("mostra a imagem de cada cartão, o ícone padrão e o desenho de dinheiro", async () => {
    const cartao = (id: number, nome: string, imagem: string) => ({ id, nome, imagem, diaFechamento: 28, diaVencimento: 28 }) as CartaoResponse;
    abrir([{ ...gasto("2026-10", 600), cartaoId: 1 }, { ...gasto("2026-10", 100), cartaoId: 2 }, gasto("2026-10", 300)], true, [
      cartao(1, "Nubank", "nubank.png"),
      cartao(2, "Outro banco", ""),
    ]);

    const itens = within(await card("Como você paga")).getAllByRole("listitem");
    expect(itens.map((item) => item.textContent)).toEqual(["Nubank60%", "Sem cartão30%", "Outro banco10%"]);
    expect(itens[0].querySelector("img")!.getAttribute("src")).toMatch(/Nubank/);
    expect(within(itens[1]).getByTestId("desenho-dinheiro")).toBeInTheDocument();
    expect(within(itens[2]).getByTestId("icone-cartao")).toBeInTheDocument();
  });

  it("abre os gastos da categoria no período", async () => {
    abrir(TRES_MESES);

    await userEvent.click(await screen.findByRole("button", { name: /Mercado/ }));

    const janela = screen.getByRole("dialog", { name: "Mercado" });
    expect(within(janela).getAllByRole("listitem")).toHaveLength(3);
    expect(texto(janela)).toContain("R$ 3.600,00");
  });

  it("junta em Outras a partir da 6ª categoria e abre cada uma", async () => {
    abrir(NOMES.map((nome, i) => gasto("2026-11", 100 + i, i + 1, nome)));
    const gastos = await card("No que você gasta");
    expect(within(gastos).getAllByTestId("fatia")).toHaveLength(6);
    expect(within(gastos).queryByRole("button", { name: /Mercado/ })).not.toBeInTheDocument();
    const outras = within(gastos).getByRole("button", { name: /^Outras/ });
    expect(texto(outras)).toBe("OutrasR$ 303");

    await userEvent.click(outras);
    expect(outras).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(within(gastos).getByRole("button", { name: /Mercado/ }));

    expect(screen.getByRole("dialog", { name: "Mercado" })).toBeInTheDocument();
  });

  it("pinta o ícone de cada categoria com a cor da fatia dela", async () => {
    abrir(NOMES.map((nome, i) => gasto("2026-11", 100 + i, i + 1, nome)));
    const gastos = await card("No que você gasta");

    const fatias = within(gastos).getAllByTestId("fatia").map((fatia) => fatia.getAttribute("class")!.match(/stroke-(\S+)/)![1]);
    const icones = within(gastos).getAllByRole("button").map((botao) => botao.querySelector("span")!.className.match(/bg-(\S+)/)![1]);
    expect(icones).toEqual(fatias);
  });

  // O extrato do cartão tem a mesma conferência em CardFatura.test.tsx: as duas telas usam o mesmo desenho.
  it("usa o desenho comum do app para o ícone de cada categoria", async () => {
    abrir(NOMES.slice(0, 5).map((_, i) => gasto("2026-11", 500 - i, i + 1)));

    const gastos = within(await card("No que você gasta"));
    for (const nome of NOMES.slice(0, 5)) {
      const comum = render(<IconeCategoria nome={nome} />).container.querySelector("path")!.getAttribute("d");
      expect(gastos.getByRole("button", { name: new RegExp(nome) }).querySelector("path")).toHaveAttribute("d", comum);
    }
  });

  it("mostra no centro a categoria da fatia sob o mouse", async () => {
    abrir([gasto("2026-11", 600, 1), gasto("2026-11", 400, 2), aporte("2026-11", 600)]);
    const gastos = await card("No que você gasta");
    const investe = await card("No que você investe");
    expect(gastos).toHaveTextContent("60%é Mercado");

    fireEvent.pointerEnter(within(gastos).getAllByTestId("fatia")[1]);
    expect(gastos).toHaveTextContent("40%é Lazer");

    fireEvent.pointerEnter(within(investe).getByTestId("fatia"));
    expect(investe).toHaveTextContent("100%é Ações e fundos");
  });

  it("com 6 categorias, mostra todas pelo nome", async () => {
    abrir(NOMES.slice(0, 6).map((nome, i) => gasto("2026-11", 100 + i, i + 1, nome)));
    const gastos = await card("No que você gasta");

    expect(within(gastos).getAllByRole("button")).toHaveLength(6);
    expect(within(gastos).queryByRole("button", { name: /^Outras/ })).not.toBeInTheDocument();
  });

  it("com o olhinho fechado, esconde números e fatias, mas mantém as curvas", async () => {
    act(() => definirValoresVisiveis(false));
    const { container } = abrir(TRES_MESES);
    await screen.findByRole("button", { name: /Mercado/ });

    expect(container.textContent).not.toMatch(/R\$\s*\d|\d%/);
    expect(screen.queryAllByTestId("fatia")).toHaveLength(0);
    expect(screen.getAllByTestId("curva")).toHaveLength(2);
  });

  it("explica quando ainda não há mês completo", () => {
    abrir([gasto("2026-12", 50)]);

    expect(screen.getByText("A análise aparece depois do seu primeiro mês completo com lançamentos.")).toBeInTheDocument();
  });

  it("não mostra médias quando faltou carregar algum dado", () => {
    abrir(TRES_MESES, false);

    expect(screen.getByText(/Não foi possível carregar todos os lançamentos/)).toBeInTheDocument();
    expect(screen.queryByText("Você gasta em média por mês")).not.toBeInTheDocument();
  });
});
