import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";

import { Finalidade } from "../Types/Finalidade";
import type { Orcamento } from "../Services/OrcamentoService";
import type { Despesa, ReceitaDosLimites } from "../Utils/orcamento";
import { definirValoresVisiveis } from "../Utils/valoresVisiveis";

import { GastosPorCategoria } from "./GastosPorCategoria";
import { IconeCategoria } from "./IconeCategoria";

const NOMES = ["Moradia", "Mercado", "Lazer", "Saúde", "Transporte", "Pets", "Viagens"];

const despesa = (chave: string, categoriaId: number, valor: number, extras: Partial<Despesa> = {}): Despesa => ({
  chave,
  categoriaId,
  valor,
  descricao: `Gasto ${chave}`,
  data: "2026-12-09",
  cartao: null,
  parcela: null,
  ...extras,
});

const DUAS = [despesa("a", 2, 250), despesa("b", 1, 750)];
const SETE = [600, 200, 100, 50, 30, 15, 5].map((valor, i) => despesa(String(i), i + 1, valor));
const DO_MERCADO = [
  despesa("t-1", 2, 30, { descricao: "Padaria", data: "2026-12-11" }),
  despesa("t-2", 2, 620, { descricao: "Feira", data: "2026-11-29", cartao: "Nubank" }),
  despesa("p-1", 2, 100, { descricao: "Freezer", data: "2026-12-17", cartao: "Nubank", parcela: { numero: 2, quantidade: 3 } }),
  despesa("t-3", 1, 250, { descricao: "Aluguel" }),
];

const CATEGORIAS = {
  categorias: NOMES.map((descricao, i) => ({ id: i + 1, descricao, finalidade: Finalidade.Despesa })),
  estadoDasCategorias: "pronto",
} as const;

const itens = () => screen.findAllByRole("listitem");

afterEach(() => {
  act(() => definirValoresVisiveis(true));
});

describe("GastosPorCategoria", () => {
  it("mostra nome, valor, % e barra de cada categoria, da maior para a menor", async () => {
    render(<GastosPorCategoria {...CATEGORIAS} mes="2026-12" despesas={DUAS} />);

    const [moradia, mercado] = await itens();
    expect(moradia).toHaveTextContent(/^MoradiaR\$\s750,0075%$/);
    expect(within(moradia).getByTestId("barra-categoria")).toHaveStyle({ width: "75%" });
    expect(mercado).toHaveTextContent(/^MercadoR\$\s250,0025%$/);
    expect(within(mercado).getByTestId("barra-categoria")).toHaveStyle({ width: "25%" });
    expect(screen.getByText("dez/26")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Ver mais/ })).not.toBeInTheDocument();
  });

  it("mostra em cada categoria o mesmo ícone das outras telas, também em 'Ver mais'", async () => {
    render(<GastosPorCategoria {...CATEGORIAS} mes="2026-12" despesas={SETE} />);
    await userEvent.click(screen.getByRole("button", { name: "Ver mais 2 categorias" }));

    const linhas = await itens();
    expect(linhas).toHaveLength(NOMES.length);
    linhas.forEach((linha, i) => {
      const esperado = render(<IconeCategoria nome={NOMES[i]} />).container.querySelector("path")!.getAttribute("d");
      expect(linha.querySelector("svg path")).toHaveAttribute("d", esperado);
    });
  });

  it("categoria desconhecida mostra os três pontinhos e continua com nome e valor", async () => {
    render(<GastosPorCategoria {...CATEGORIAS} mes="2026-12" despesas={[despesa("a", 99, 40)]} />);

    const [linha] = await itens();
    expect(linha.querySelector("svg path")).toHaveAttribute("d", "M6 12h.01M12 12h.01M18 12h.01");
    expect(linha).toHaveTextContent(/^Sem categoriaR\$\s40,00100%$/);
  });

  it("começa com as 5 maiores e mostra as outras em 'Ver mais'", async () => {
    render(<GastosPorCategoria {...CATEGORIAS} mes="2026-12" despesas={SETE} />);
    expect(await itens()).toHaveLength(5);

    await userEvent.click(screen.getByRole("button", { name: "Ver mais 2 categorias" }));
    expect(await itens()).toHaveLength(7);
    // 5 de 1.000 é 0,5%.
    expect((await itens())[6]).toHaveTextContent(/Viagens.*<1%$/);

    await userEvent.click(screen.getByRole("button", { name: "Mostrar menos" }));
    expect(await itens()).toHaveLength(5);
  });

  it("com o olhinho fechado somem os valores, as porcentagens e as barras", async () => {
    render(<GastosPorCategoria {...CATEGORIAS} mes="2026-12" despesas={DUAS} />);
    await itens();

    act(() => definirValoresVisiveis(false));

    expect((await itens())[0]).toHaveTextContent("MoradiaR$ ••••••%");
    expect(screen.getByTestId("gastos-por-categoria")).not.toHaveTextContent(/750|250|75%|25%/);
    expect(screen.queryByTestId("barra-categoria")).not.toBeInTheDocument();
  });

  it("avisa quando não há gasto no período", async () => {
    const { rerender } = render(<GastosPorCategoria {...CATEGORIAS} mes="2026-12" despesas={[]} />);
    expect(await screen.findByText("Nenhum gasto neste mês")).toBeInTheDocument();

    rerender(<GastosPorCategoria {...CATEGORIAS} mes="todos" despesas={[]} />);
    expect(screen.getByText("Nenhum gasto ainda")).toBeInTheDocument();
    expect(screen.getByText("todos os meses")).toBeInTheDocument();
  });

  it("não diz que o mês está sem gasto enquanto as transações carregam", async () => {
    render(<GastosPorCategoria {...CATEGORIAS} mes="2026-12" despesas={[]} carregando />);
    await act(async () => {});

    expect(screen.getByText("Carregando...")).toBeInTheDocument();
    expect(screen.queryByText("Nenhum gasto neste mês")).not.toBeInTheDocument();
  });

  it("espera as categorias e avisa quando elas não carregam", () => {
    const { rerender } = render(<GastosPorCategoria mes="2026-12" despesas={DUAS} categorias={[]} estadoDasCategorias="carregando" />);
    expect(screen.getByText("Carregando...")).toBeInTheDocument();

    rerender(<GastosPorCategoria mes="2026-12" despesas={DUAS} categorias={[]} estadoDasCategorias="falhou" />);
    expect(screen.getByText("Não foi possível carregar as categorias.")).toBeInTheDocument();
  });

  it("clicar na categoria abre os gastos dela, do maior para o menor, com o total igual ao do card", async () => {
    render(<GastosPorCategoria {...CATEGORIAS} mes="2026-12" despesas={DO_MERCADO} />);
    await userEvent.click(await screen.findByRole("button", { name: /^Mercado/ }));

    const modal = within(screen.getByRole("dialog", { name: "Mercado" }));
    expect(modal.getByText("Dezembro de 2026")).toBeInTheDocument();
    expect(modal.getByText("3 gastos · 75% do total")).toBeInTheDocument();
    expect(modal.getByTestId("total-gastos-categoria")).toHaveTextContent(/^R\$\s750,00$/);
    const [feira, freezer, padaria, ...outros] = modal.getAllByRole("listitem");
    expect(feira).toHaveTextContent(/^Feira29\/11\/2026 · NubankR\$\s620,00$/);
    expect(freezer).toHaveTextContent(/^FreezerParcela 2 de 3 · vence 17\/12\/2026 · NubankR\$\s100,00$/);
    expect(padaria).toHaveTextContent(/^Padaria11\/12\/2026R\$\s30,00$/);
    expect(outros).toHaveLength(0);
  });

  it("o modal mostra ao lado do título o mesmo ícone da categoria no card", async () => {
    render(<GastosPorCategoria {...CATEGORIAS} mes="2026-12" despesas={DO_MERCADO} />);
    const mercado = await screen.findByRole("button", { name: /^Mercado/ });
    await userEvent.click(mercado);

    const titulo = within(screen.getByRole("dialog", { name: "Mercado" })).getByRole("heading", { name: "Mercado" });
    const icone = titulo.parentElement!.previousElementSibling!.querySelector("svg path");
    expect(icone).toHaveAttribute("d", mercado.querySelector("svg path")!.getAttribute("d"));
  });

  it("o modal fecha pelo X, por Esc e por clique fora, e devolve o foco à categoria", async () => {
    const user = userEvent.setup();
    render(<GastosPorCategoria {...CATEGORIAS} mes="2026-12" despesas={DO_MERCADO} />);
    const mercado = await screen.findByRole("button", { name: /^Mercado/ });

    const fechamentos = [
      () => user.click(screen.getByRole("button", { name: "Fechar gastos da categoria" })),
      () => user.keyboard("{Escape}"),
      () => user.click(screen.getByTestId("fundo-modal-gastos")),
    ];
    for (const fechar of fechamentos) {
      await user.click(mercado);
      expect(screen.getByRole("button", { name: "Fechar gastos da categoria" })).toHaveFocus();
      await fechar();
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(mercado).toHaveFocus();
    }
  });

  it("com o olhinho fechado o modal mostra as descrições sem os valores nem a %", async () => {
    act(() => definirValoresVisiveis(false));
    render(<GastosPorCategoria {...CATEGORIAS} mes="2026-12" despesas={DO_MERCADO} />);
    await userEvent.click(await screen.findByRole("button", { name: /^Mercado/ }));

    const modal = screen.getByRole("dialog", { name: "Mercado" });
    expect(modal).toHaveTextContent("Feira");
    expect(modal).toHaveTextContent("••% do total");
    expect(modal).not.toHaveTextContent(/750|620|75%/);
  });
});

describe("GastosPorCategoria com limites", () => {
  const RECEITA: ReceitaDosLimites = { mes: "2026-12", valor: 6000, doMesAnterior: false };
  const emReais = (categoriaId: number, valor: number): Orcamento => ({ categoriaId, valor, percentual: null });
  const emPercentual = (categoriaId: number | null, percentual: number): Orcamento => ({ categoriaId, valor: null, percentual });
  const linhaDe = async (nome: string) => (await screen.findByText(nome)).closest("li")!;
  const mostrar = (despesas: Despesa[], limites: Orcamento[], extras: Partial<Parameters<typeof GastosPorCategoria>[0]> = {}) =>
    render(<GastosPorCategoria {...CATEGORIAS} mes="2026-12" despesas={despesas} limites={limites} receita={RECEITA} {...extras} />);

  it("dentro do limite, a barra fica roxa, o risco marca o limite e o texto diz quanto resta", async () => {
    mostrar(DUAS, [emReais(2, 500)]);

    const mercado = await linhaDe("Mercado");
    expect(mercado).toHaveTextContent(/25%Limite de R\$\s500,00Restam R\$\s250,00$/);
    expect(within(mercado).getByTestId("barra-categoria")).toHaveClass("bg-barra-tinta");
    // A barra inteira vale os R$ 1.000,00 gastos no mês.
    expect(within(mercado).getByTestId("barra-categoria")).toHaveStyle({ width: "25%" });
    expect(within(mercado).getByTestId("risco-categoria")).toHaveStyle({ left: "50%" });
    const moradia = await linhaDe("Moradia");
    expect(within(moradia).getByTestId("barra-categoria")).toHaveStyle({ width: "75%" });
    expect(within(moradia).queryByTestId("risco-categoria")).not.toBeInTheDocument();
    expect(moradia).not.toHaveTextContent("Limite");
    expect(screen.getByRole("button", { name: "Sobre o risco nas barras" })).toHaveAccessibleDescription("O risco na barra é o limite da categoria.");
  });

  it("as barras de todas as categorias somam 100%, mesmo com um limite maior que os gastos", async () => {
    mostrar(SETE, [emReais(1, 5000), emReais(2, 100)]);
    await userEvent.click(screen.getByRole("button", { name: /Ver mais/ }));

    const larguras = screen.getAllByTestId("barra-categoria").map((barra) => parseFloat(barra.style.width));
    expect(larguras).toHaveLength(7);
    expect(larguras[0]).toBe(60);
    expect(larguras.reduce((soma, largura) => soma + largura, 0)).toBeCloseTo(100, 5);
  });

  it("limite maior que os gastos do mês fica sem risco até o total chegar nele, e o texto continua", async () => {
    const { unmount } = mostrar(DUAS, [emReais(2, 1000.01)]);
    const mercado = await linhaDe("Mercado");
    expect(within(mercado).queryByTestId("risco-categoria")).not.toBeInTheDocument();
    expect(mercado).toHaveTextContent(/Limite de R\$\s1\.000,01Restam R\$\s750,01$/);
    unmount();

    mostrar(DUAS, [emReais(2, 1000)]);
    expect(within(await linhaDe("Mercado")).getByTestId("risco-categoria")).toHaveStyle({ left: "99.5%" });
  });

  it("acima do limite, a barra fica vermelha e o texto diz quanto passou", async () => {
    mostrar(DUAS, [emReais(2, 200)]);

    const mercado = await linhaDe("Mercado");
    expect(within(mercado).getByTestId("barra-categoria")).toHaveClass("bg-barra-despesa");
    expect(within(mercado).getByText(/^Passou R\$\s50,00$/)).toHaveClass("text-despesa");
  });

  it("acima de 80% do limite, o que resta aparece em amarelo", async () => {
    mostrar(DUAS, [emReais(2, 300)]);

    expect(within(await linhaDe("Mercado")).getByText(/^Restam R\$\s50,00$/)).toHaveClass("text-aviso");
  });

  it("quem passou do limite aparece mesmo fora das 5 maiores", async () => {
    mostrar(SETE, [emReais(7, 4)]);

    expect(await itens()).toHaveLength(6);
    expect(await linhaDe("Viagens")).toHaveTextContent(/Passou R\$\s1,00/);
    await userEvent.click(screen.getByRole("button", { name: "Ver mais 1 categoria" }));
    expect(await itens()).toHaveLength(7);
  });

  it("categoria com limite e sem gasto aparece no fim, sem abrir janela", async () => {
    mostrar(DUAS, [emReais(3, 100)]);

    const [, , lazer] = await itens();
    expect(lazer).toHaveTextContent(/^LazerR\$\s0,000%Limite de R\$\s100,00Restam R\$\s100,00$/);
    expect(within(lazer).queryByRole("button")).not.toBeInTheDocument();
  });

  it("calcula o limite em % pela receita e avisa quando ela é do mês anterior; o do total não vira linha", async () => {
    mostrar(DUAS, [emPercentual(null, 60), emPercentual(2, 5)], { receita: { mes: "2026-11", valor: 6000, doMesAnterior: true } });

    expect(await linhaDe("Mercado")).toHaveTextContent(/Limite de R\$\s300,00/);
    expect(await itens()).toHaveLength(2);
    expect(screen.getByText(/Os limites em % usam a receita de nov, porque a de dez ainda é menor\./)).toBeInTheDocument();
  });

  it("sem receita, explica a falta do limite em %", async () => {
    mostrar(DUAS, [emPercentual(2, 12.5)], { receita: { ...RECEITA, valor: 0 } });

    const mercado = await linhaDe("Mercado");
    expect(mercado).toHaveTextContent(/Limite de 12,5% da receita\. Adicione uma receita neste mês para calcular\.$/);
    expect(within(mercado).queryByTestId("risco-categoria")).not.toBeInTheDocument();
    expect(screen.queryByText(/O risco é o limite/)).not.toBeInTheDocument();
  });

  it("em Todos os meses não mostra limites", async () => {
    mostrar(DUAS, [emReais(2, 200)], { mes: "todos", receita: null });

    expect(await linhaDe("Mercado")).not.toHaveTextContent("Limite");
    expect(screen.queryByTestId("risco-categoria")).not.toBeInTheDocument();
  });

  it("com o olhinho fechado, não mostra o risco, o valor nem se passou", async () => {
    mostrar(DUAS, [emReais(2, 200), emPercentual(1, 50)]);
    await linhaDe("Mercado");
    act(() => definirValoresVisiveis(false));

    expect(screen.queryByTestId("risco-categoria")).not.toBeInTheDocument();
    expect(screen.getByTestId("gastos-por-categoria")).not.toHaveTextContent(/200|Passou|Restam|3\.000/);
  });

  it("se os limites não carregam, avisa e mantém os gastos", async () => {
    mostrar(DUAS, [], { limitesFalharam: true });

    expect(await linhaDe("Mercado")).toHaveTextContent("25%");
    expect(screen.getByText(/Não foi possível carregar os limites/)).toBeInTheDocument();
  });
});
