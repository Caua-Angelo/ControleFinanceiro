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
const abrir = (transacoes: TransacaoComCartao[], dadosCompletos = true, cartoes: CartaoResponse[] = [], periodo = { de: "2026-09", ate: "2026-11" }) =>
  render(<AnaliseGastos transacoes={transacoes} compras={[]} cartoes={cartoes} periodo={periodo} dadosCompletos={dadosCompletos} categorias={CATEGORIAS} estadoDasCategorias="pronto" />);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(2026, 11, 25, 12) });
});
afterEach(() => {
  act(() => definirValoresVisiveis(true));
  vi.useRealTimers();
});

describe("AnaliseGastos", () => {
  it("mostra no topo as médias e de quantos meses elas são", async () => {
    abrir(TRES_MESES);

    const topo = texto(await painel());
    expect(topo).toContain("Você gasta em média por mêsR$ 1.200nos últimos 3 meses completos");
    expect(topo).toContain("RecebeR$ 2.400InvesteR$ 200SobraR$ 1.000");
  });

  it("conta só os meses usados na média", async () => {
    abrir([gasto("2026-10", 900), gasto("2026-11", 1500)]);
    expect(texto(await painel())).toContain("nos últimos 2 meses completos");
  });

  it("com um mês só, diz o nome dele e que faltou dinheiro", async () => {
    abrir([gasto("2026-11", 900)]);

    const topo = texto(await painel());
    expect(topo).toContain("em novembro");
    expect(topo).toContain("FaltaR$ 900");
  });

  it("fala em média só onde o número é média", async () => {
    abrir(TRES_MESES);

    expect(await card("No que você gasta")).toHaveTextContent("Média por mês nos últimos 3 meses completos");
    expect(await card("O que mudou em novembro")).toHaveTextContent("Comparado com a média dos meses anteriores");
    expect(await card("Gastos que se repetem")).toHaveTextContent("Quanto cada um custa, em média, por mês");
    expect(await card("Como você paga")).not.toHaveTextContent(/média/i);
  });

  it("deixa os proventos e os investimentos para a aba Investimentos", async () => {
    abrir([...TRES_MESES, { ...receita("2026-11", 40), categoriaDescricao: "Rendimentos" }]);

    expect(within(await painel()).queryByRole("button")).not.toBeInTheDocument();
    expect(screen.queryByText("No que você investe")).not.toBeInTheDocument();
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
    abrir([gasto("2026-11", 600, 1), gasto("2026-11", 400, 2)]);
    const gastos = await card("No que você gasta");
    expect(gastos).toHaveTextContent("60%dos gastos são em Mercado");

    fireEvent.pointerEnter(within(gastos).getAllByTestId("fatia")[1]);
    expect(gastos).toHaveTextContent("40%dos gastos são em Lazer");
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

    expect(screen.getByText("A análise aparece quando terminar o primeiro mês com transações.")).toBeInTheDocument();
  });

  it("num período antigo, diz de quando a quando em vez de últimos meses", async () => {
    abrir(TRES_MESES, true, [], { de: "2026-09", ate: "2026-10" });

    expect(texto(await painel())).toContain("de set/26 a out/26");
    expect(texto(await card("No que você gasta"))).toContain("Média por mês de set/26 a out/26");
    expect(await card("O que mudou em outubro de 2026")).toBeInTheDocument();
    expect(screen.queryByText(/ainda não acabou/)).not.toBeInTheDocument();
  });

  it("avisa que o mês atual ainda não acabou quando ele entra no período", async () => {
    abrir([...TRES_MESES, gasto("2026-12", 50)], true, [], { de: "2026-09", ate: "2026-12" });

    expect(texto(await painel())).toContain("de set/26 a dez/26");
    expect(screen.getByRole("button", { name: "Sobre o mês atual nas médias" })).toHaveAccessibleDescription("Dezembro ainda não acabou, então as médias podem mudar.");
  });

  it("diz que não há lançamentos quando o período termina antes do primeiro", () => {
    abrir(TRES_MESES, true, [], { de: "2025-01", ate: "2025-06" });

    expect(screen.getByText("Não há transações neste período. Escolha outro para ver a análise.")).toBeInTheDocument();
  });

  it("num período longo, mostra todos os meses na curva e só alguns nomes, com o ano", async () => {
    abrir([gasto("2024-12", 10), ...TRES_MESES], true, [], { de: "2024-12", ate: "2026-11" });

    expect(await screen.findAllByTestId("coluna-da-curva")).toHaveLength(24);
    expect(screen.getAllByTestId("mes-da-curva").map((mes) => mes.textContent)).toEqual(["mar/25", "jul/25", "nov/25", "mar/26", "jul/26", "nov/26"]);
  });

  it("dá fundo ao número que só aparece com o mouse, para não se misturar com o do mês vizinho", async () => {
    abrir([...TRES_MESES, gasto("2026-08", 1000)], true, [], { de: "2026-08", ate: "2026-11" });

    await painel();
    for (const ponto of screen.getAllByTestId("ponto")) expect(within(ponto).getByTestId("numero")).toHaveClass("bg-abismo");
    for (const ponto of screen.getAllByTestId("ponto-destaque")) expect(within(ponto).getByTestId("numero")).not.toHaveClass("bg-abismo");
  });

  it("não mostra médias quando faltou carregar algum dado", () => {
    abrir(TRES_MESES, false);

    expect(screen.getByText(/Não foi possível carregar todas as transações/)).toBeInTheDocument();
    expect(screen.queryByText("Você gasta em média por mês")).not.toBeInTheDocument();
  });
});
