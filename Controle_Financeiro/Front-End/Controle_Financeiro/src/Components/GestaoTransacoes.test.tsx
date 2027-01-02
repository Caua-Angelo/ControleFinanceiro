import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import dayjs from "dayjs";
import toast, { Toaster } from "react-hot-toast";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { TipoLancamento } from "../Types/TipoLancamento";
import { alterarTransacao, criarTransacao, excluirTransacoes, importarTransacoes, listarTransacoes, trocarCategoriaDasTransacoes } from "../Services/TransacaoService";
import { atualizarCompraParcelada, criarCompraParcelada, deletarCompraParcelada, listarComprasParceladas, marcarParcelaComoPaga, reabrirParcela } from "../Services/CompraParceladaService";
import { listarRecorrencias } from "../Services/RecorrenciaService";
import { consultarCategoria } from "../Services/CategoriaService";
import { consultarCartoes } from "../Services/CartaoService";
import type { TransacaoResponse } from "../Types/TransacaoResponse";
import type { CompraParceladaResponse } from "../Types/CompraParceladaResponse";
import { Finalidade } from "../Types/Finalidade";
import { GestaoComDados } from "../test/GestaoComDados";
import { definirValoresVisiveis } from "../Utils/valoresVisiveis";
import { erroDaApi } from "../test/erroDaApi";
import { excluirSegurando, segurar } from "../test/interacoes";
import { simularCelular } from "../test/tela";
import { enviarExclusaoPendente } from "../Utils/exclusaoComDesfazer";

vi.mock("../Services/TransacaoService", () => ({
  listarTransacoes: vi.fn(),
  criarTransacao: vi.fn(),
  deletarTransacao: vi.fn(), excluirTransacoes: vi.fn(), trocarCategoriaDasTransacoes: vi.fn(),
  alterarTransacao: vi.fn(),
  importarTransacoes: vi.fn(),
}));
vi.mock("../Services/CompraParceladaService", () => ({
  listarComprasParceladas: vi.fn(),
  criarCompraParcelada: vi.fn(),
  atualizarCompraParcelada: vi.fn(),
  deletarCompraParcelada: vi.fn(),
  marcarParcelaComoPaga: vi.fn(),
  reabrirParcela: vi.fn(),
}));
vi.mock("../Services/RecorrenciaService", () => ({
  listarRecorrencias: vi.fn().mockResolvedValue([]),
  criarRecorrencia: vi.fn(),
  atualizarRecorrencia: vi.fn(),
  pausarRecorrencia: vi.fn(),
  retomarRecorrencia: vi.fn(),
  deletarRecorrencia: vi.fn(),
}));
vi.mock("../Services/CategoriaService", () => ({ consultarCategoria: vi.fn() }));
vi.mock("../Services/CartaoService", () => ({ consultarCartoes: vi.fn() }));

let n = 0;
const transacao = (descricao: string, data: string, tipo: number, finalidade: Finalidade): TransacaoResponse => ({
  id: ++n,
  descricao,
  valor: 100,
  tipo,
  data: `${data}T00:00:00`,
  usuarioId: 1,
  usuarioNome: "Cauã",
  categoriaId: 1,
  categoriaDescricao: "Categoria",
  finalidadeCategoria: finalidade,
});

const NOTEBOOK: CompraParceladaResponse = {
  id: 1,
  descricao: "Notebook",
  valorTotal: 300,
  quantidadeParcelas: 2,
  dataCompra: "2026-10-05T00:00:00",
  cartaoId: 10,
  categoriaId: 2,
  parcelas: [
    { id: 1, numero: 1, valor: 150, dataVencimento: "2026-11-10T00:00:00", paga: false },
    { id: 2, numero: 2, valor: 150, dataVencimento: "2026-12-10T00:00:00", paga: false },
  ],
};

beforeEach(() => {
  vi.mocked(listarTransacoes).mockResolvedValue([
    transacao("Salário de novembro", "2026-11-05", 1, Finalidade.Receita),
    transacao("Mercado de novembro", "2026-11-09", 2, Finalidade.Despesa),
    transacao("Salário de dezembro", "2026-12-05", 1, Finalidade.Receita),
  ]);
  vi.mocked(listarComprasParceladas).mockResolvedValue([NOTEBOOK]);
  vi.mocked(consultarCategoria).mockResolvedValue([
    { id: 1, descricao: "Salário", finalidade: Finalidade.Receita },
    { id: 2, descricao: "Mercado", finalidade: Finalidade.Despesa },
  ]);
  vi.mocked(consultarCartoes).mockResolvedValue([{ id: 10, nome: "Nubank", imagem: "", diaFechamento: 10, diaVencimento: 17 }]);
});

afterEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
});

function renderizar({ mes = "2026-11", tipo = "todos" as number | "todos", lista = "todos" as TipoLancamento, onLista = vi.fn(), onAlterou = vi.fn() } = {}) {
  const resultado = render(<GestaoComDados mes={mes} tipo={tipo} lista={lista} onLista={onLista} onAlterou={onAlterou} />);
  return { ...resultado, onLista, onAlterou };
}

describe("GestaoTransacoes: lista do mês", () => {
  it("mostra só as transações do mês do Período e a parcelada com parcela nesse mês", async () => {
    renderizar({ mes: "2026-11" });

    expect((await screen.findAllByText("Salário de novembro")).length).toBeGreaterThan(0);
    expect(screen.getAllByText("Mercado de novembro").length).toBeGreaterThan(0);
    expect(screen.queryByText("Salário de dezembro")).not.toBeInTheDocument();
    expect(screen.getAllByText("Notebook").length).toBeGreaterThan(0);
    expect(screen.getByText(/novembro de 2026/i)).toBeInTheDocument();
  });

  it.each([
    { caso: "transações e parceladas", mes: "2026-11", tipo: "todos", esperado: "2 transações e 1 parcelada" },
    { caso: "só transações", mes: "2026-11", tipo: 1, esperado: "1 transação" },
    { caso: "só parceladas", mes: "2026-11", tipo: "todos", lista: "parceladas", esperado: "1 parcelada" },
    { caso: "nada", mes: "2027-02", tipo: "todos", esperado: "Nenhuma transação" },
  ] as const)("conta no topo o que está na lista: $caso", async ({ esperado, ...tela }) => {
    renderizar(tela);
    expect(await screen.findByText(esperado)).toBeInTheDocument();
    await vi.waitFor(() => expect(listarComprasParceladas).toHaveBeenCalled());
  });

  it("diz que está carregando, sem falar em lista vazia, e não empurra os botões no celular", async () => {
    let responder: (lista: TransacaoResponse[]) => void = () => {};
    vi.mocked(listarTransacoes).mockReturnValueOnce(new Promise((resolve) => (responder = resolve)));
    renderizar({ mes: "2027-02" });

    expect(screen.getByTestId("contagem")).toHaveTextContent("Carregando...");
    expect(screen.queryByText("Nenhuma transação encontrada")).not.toBeInTheDocument();
    expect(screen.getByTestId("contagem").parentElement).toHaveClass("basis-full", "sm:basis-auto");

    responder([]);

    expect(await screen.findByText("Nenhuma transação encontrada")).toBeInTheDocument();
    expect(screen.getByTestId("contagem")).toHaveTextContent("Nenhuma transação");
  });

  it("resume a transação em duas linhas no celular, com o cartão só quando existe", async () => {
    vi.mocked(listarTransacoes).mockResolvedValueOnce([
      transacao("Mercado", "2026-11-09", 2, Finalidade.Despesa),
      { ...transacao("Pizza", "2026-11-08", 2, Finalidade.Despesa), cartaoId: 10 } as TransacaoResponse,
    ]);
    renderizar();

    const [mercado, pizza] = await screen.findAllByTestId("transacao-celular");
    expect(within(mercado).getByText("09/11/2026 · Categoria · Despesa")).toBeInTheDocument();
    expect(within(pizza).getByText("08/11/2026 · Categoria · Despesa · Nubank")).toBeInTheDocument();
    expect(within(pizza).getByRole("button", { name: "Editar" })).toBeInTheDocument();
  });

  it("o campo Categoria tem nome para o leitor de tela", async () => {
    renderizar();

    expect(await screen.findByRole("combobox", { name: "Categoria" })).toBeInTheDocument();
  });

  it("deixa de fora a parcelada sem parcela no mês", async () => {
    renderizar({ mes: "2027-02" });

    await screen.findByRole("heading", { level: 2, name: "Transações" });
    await vi.waitFor(() => expect(listarComprasParceladas).toHaveBeenCalled());
    expect(screen.queryByText("Notebook")).not.toBeInTheDocument();
  });

  it("mostra todos os meses com Todos os meses", async () => {
    renderizar({ mes: "todos" });

    expect((await screen.findAllByText("Salário de dezembro")).length).toBeGreaterThan(0);
    expect(screen.getAllByText("Salário de novembro").length).toBeGreaterThan(0);
    expect(screen.getByText("Todos os meses")).toBeInTheDocument();
  });

  it("segue o tipo da barra e não tem mais o filtro Tipo próprio", async () => {
    renderizar({ mes: "2026-11", tipo: 1 });

    expect((await screen.findAllByText("Salário de novembro")).length).toBeGreaterThan(0);
    expect(screen.queryByText("Mercado de novembro")).not.toBeInTheDocument();
    // Parcelada é despesa: some com o tipo Receita.
    expect(screen.queryByText("Notebook")).not.toBeInTheDocument();
    expect(screen.queryByText("Tipo", { selector: "label" })).not.toBeInTheDocument();
  });

  it("usa o seletor Todas / À vista / Parceladas vindo do Resumo e avisa a troca", async () => {
    const { onLista } = renderizar({ mes: "2026-11", lista: "parceladas" });

    expect(await screen.findByRole("button", { name: "Parceladas" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getAllByText("Notebook").length).toBeGreaterThan(0);
    expect(screen.queryByText("Salário de novembro")).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "À vista" }));
    expect(onLista).toHaveBeenCalledWith("normais");
  });
});

describe("GestaoTransacoes: busca", () => {
  const com = (descricao: string, valor: number, data: string, tipo: number, finalidade: Finalidade) => ({ ...transacao(descricao, data, tipo, finalidade), valor });
  const buscar = async (texto: string) => userEvent.type(await screen.findByLabelText("Buscar"), texto);
  const soma = () => screen.getByRole("group", { name: "Soma do resultado" });

  beforeEach(() => {
    vi.mocked(listarTransacoes).mockResolvedValue([
      com("PETR4", 300, "2026-11-16", 3, Finalidade.Investimento),
      com("PETR4", 18.75, "2026-11-20", 1, Finalidade.Receita),
      com("PETR4", 640, "2026-08-08", 1, Finalidade.Receita),
      com("Farmácia São João", 45.9, "2026-07-03", 2, Finalidade.Despesa),
      com("Padaria", 45, "2026-11-02", 2, Finalidade.Despesa),
    ]);
  });
  afterEach(() => definirValoresVisiveis(true));

  it("acha o ativo em todos os meses e soma por tipo", async () => {
    renderizar({ mes: "2026-11" });
    await buscar("petr4");

    expect(await screen.findByText("3 transações")).toBeInTheDocument();
    expect(screen.getAllByText("08/08/2026").length).toBeGreaterThan(0);
    expect(soma()).toHaveTextContent("Receitas R$ 658,75");
    expect(soma()).toHaveTextContent("Investimentos R$ 300,00");
    expect(soma()).not.toHaveTextContent("Despesas");
  });

  it("fica só no mês quando a pessoa pede, e volta ao mês ao limpar", async () => {
    renderizar({ mes: "2026-11" });
    await buscar("petr4");
    await userEvent.click(screen.getByRole("button", { name: "Só nov/2026" }));

    expect(screen.getByText("2 transações")).toBeInTheDocument();
    expect(screen.queryByText("08/08/2026")).not.toBeInTheDocument();
    expect(soma()).toHaveTextContent("Receitas R$ 18,75");

    await userEvent.click(screen.getByRole("button", { name: "Limpar busca e categoria" }));
    expect(screen.getAllByText("Padaria").length).toBeGreaterThan(0);
    expect(screen.queryByText("Farmácia São João")).not.toBeInTheDocument();
    expect(screen.queryByRole("group", { name: "Soma do resultado" })).not.toBeInTheDocument();
  });

  it("não oferece o seletor de mês com Todos os meses", async () => {
    renderizar({ mes: "todos" });
    await buscar("petr4");

    expect(screen.queryByRole("group", { name: "Onde buscar" })).not.toBeInTheDocument();
  });

  it("acha pelo valor", async () => {
    renderizar({ mes: "2026-11" });
    await buscar("45,90");

    expect(screen.getAllByText("Farmácia São João").length).toBeGreaterThan(0);
    expect(screen.queryByText("Padaria")).not.toBeInTheDocument();
  });

  it("acha a compra parcelada pela parcela e soma o total, ou só a parcela do mês", async () => {
    renderizar({ mes: "2026-11" });
    await buscar("150,00");

    expect((await screen.findAllByText("Notebook")).length).toBeGreaterThan(0);
    expect(soma()).toHaveTextContent("Despesas R$ 300,00");

    await userEvent.click(screen.getByRole("button", { name: "Só nov/2026" }));
    expect(soma()).toHaveTextContent("Despesas R$ 150,00");
  });

  it("continua respeitando o tipo da barra", async () => {
    renderizar({ mes: "2026-11", tipo: 3 });
    await buscar("petr4");

    expect(await screen.findByText("1 transação")).toBeInTheDocument();
  });

  it("esconde a soma com o olhinho fechado", async () => {
    definirValoresVisiveis(false);
    renderizar({ mes: "2026-11" });
    await buscar("petr4");

    expect(soma()).toHaveTextContent("R$ ••••");
    expect(soma()).not.toHaveTextContent(/\d/);
  });
});

describe("GestaoTransacoes: paginação", () => {
  const compras = (quantidade: number) =>
    Array.from({ length: quantidade }, (_, i) => transacao(`Compra ${i + 1}`, `2026-11-${String(28 - i).padStart(2, "0")}`, 2, Finalidade.Despesa));

  it("volta para a primeira página ao trocar um filtro", async () => {
    vi.mocked(listarTransacoes).mockResolvedValue(compras(23));
    renderizar({ lista: "normais" });

    await userEvent.click(await screen.findByRole("button", { name: "Próxima" }));
    expect(screen.getByText("Página 2 de 3")).toBeInTheDocument();

    await userEvent.type(screen.getByPlaceholderText(/mercado, PETR4/), "Compra");
    expect(screen.getByText("Página 1 de 3")).toBeInTheDocument();
  });

  it("volta para a primeira página ao trocar o mês", async () => {
    vi.mocked(listarTransacoes).mockResolvedValue(compras(23));
    const { rerender } = renderizar({ lista: "normais" });

    await userEvent.click(await screen.findByRole("button", { name: "Próxima" }));
    rerender(<GestaoComDados mes="todos" tipo="todos" lista="normais" onLista={vi.fn()} />);

    expect(screen.getByText("Página 1 de 3")).toBeInTheDocument();
  });

  it("mostra a última página que existe quando a lista encolhe", async () => {
    const lista = compras(11);
    vi.mocked(listarTransacoes).mockResolvedValueOnce(lista).mockResolvedValue(lista.slice(0, 10));
    vi.mocked(excluirTransacoes).mockResolvedValue(undefined as never);
    renderizar({ lista: "normais" });

    await userEvent.click(await screen.findByRole("button", { name: "Próxima" }));
    expect(screen.getByText("Página 2 de 2")).toBeInTheDocument();

    await excluirSegurando(screen.getAllByRole("button", { name: "Excluir" })[0]);

    expect(await screen.findByText("Página 1 de 1")).toBeInTheDocument();
    expect(screen.getAllByText("Compra 1").length).toBeGreaterThan(0);
  });
});

describe("GestaoTransacoes: ordem e tamanho das listas", () => {
  const nomes = () => screen.getAllByTestId("transacao-celular").map((linha) => within(linha).getByText(/^Item/).textContent);
  const itens = () =>
    Array.from({ length: 30 }, (_, i) => ({ ...transacao(`Item ${i + 1}`, `2026-11-${String(30 - i).padStart(2, "0")}`, 2, Finalidade.Despesa), valor: i === 20 ? 900 : 100 + i }));

  it("ordena por valor e por data, e guarda a escolha", async () => {
    vi.mocked(listarTransacoes).mockResolvedValue(itens());
    const { unmount } = renderizar({ lista: "normais" });
    await screen.findAllByTestId("transacao-celular");
    const ordem = screen.getByRole("combobox", { name: "Ordenar por" });

    expect(nomes()[0]).toBe("Item 1");
    await userEvent.click(screen.getByRole("button", { name: "Próxima" }));
    await userEvent.selectOptions(ordem, "Maior valor");
    expect(nomes()[0]).toBe("Item 21");
    expect(screen.getByText("Página 1 de 3")).toBeInTheDocument();
    await userEvent.selectOptions(ordem, "Menor valor");
    expect(nomes()[0]).toBe("Item 1");
    await userEvent.selectOptions(ordem, "Mais antigas");
    expect(nomes()[0]).toBe("Item 30");

    unmount();
    renderizar({ lista: "normais" });
    await screen.findAllByTestId("transacao-celular");
    expect(screen.getByRole("combobox", { name: "Ordenar por" })).toHaveDisplayValue("Mais antigas");
    expect(nomes()[0]).toBe("Item 30");
  });

  it("mostra 10 por página, ou 25 e 50, e volta para a primeira página", async () => {
    vi.mocked(listarTransacoes).mockResolvedValue(itens());
    renderizar({ lista: "normais" });
    expect(await screen.findAllByTestId("transacao-celular")).toHaveLength(10);

    await userEvent.click(screen.getByRole("button", { name: "Próxima" }));
    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Por página" }), "25");
    expect(screen.getByText("Página 1 de 2")).toBeInTheDocument();
    expect(nomes()).toHaveLength(25);

    await userEvent.click(screen.getByRole("button", { name: "Próxima" }));
    expect(nomes()).toHaveLength(5);
    expect(screen.getByText("Mostrando 26–30 de 30 transações")).toBeInTheDocument();
  });

  it("uma preferência guardada que não existe mais vale como a padrão", async () => {
    localStorage.setItem("transacoes-ordem", "sorteio");
    localStorage.setItem("transacoes-por-pagina", "7");
    vi.mocked(listarTransacoes).mockResolvedValue(itens());
    renderizar({ lista: "normais" });
    expect(await screen.findAllByTestId("transacao-celular")).toHaveLength(10);
    expect(nomes()[0]).toBe("Item 1");
  });

  it("a ordem também vale para as compras parceladas", async () => {
    vi.mocked(listarComprasParceladas).mockResolvedValue([
      { ...NOTEBOOK, id: 1, descricao: "Barata" },
      { ...NOTEBOOK, id: 2, descricao: "Cara", valorTotal: 9000, dataCompra: "2026-09-01T00:00:00" },
    ]);
    renderizar({ lista: "parceladas" });
    const compras = () => screen.getAllByRole("button", { name: /^(Barata|Cara)/ }).map((botao) => botao.textContent);
    await screen.findByRole("button", { name: /^Barata/ });
    expect(compras()[0]).toMatch(/^Barata/);

    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Ordenar por" }), "Maior valor");
    expect(compras()[0]).toMatch(/^Cara/);
  });
});

describe("GestaoTransacoes: categoria", () => {
  it("mostra os títulos das colunas e a categoria embaixo do nome no computador", async () => {
    renderizar();
    expect(await screen.findByTestId("titulos-da-lista")).toHaveTextContent("DescriçãoValorDataTipoCartãoAções");
    // Só na linha do computador a categoria é um texto separado.
    expect(screen.getAllByText("Categoria", { selector: "span" })).toHaveLength(2);
  });

  it("o filtro de categoria também vale para as parceladas", async () => {
    vi.mocked(listarComprasParceladas).mockResolvedValue([NOTEBOOK, { ...NOTEBOOK, id: 2, descricao: "Curso", categoriaId: 1 }]);
    renderizar({ lista: "parceladas" });
    await screen.findByRole("button", { name: /^Curso/ });

    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Categoria" }), "Mercado");
    expect(screen.getByRole("button", { name: /^Notebook/ })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^Curso/ })).not.toBeInTheDocument();
  });
});

describe("GestaoTransacoes: excluir compra parcelada", () => {
  it("só exclui depois da confirmação na janela", async () => {
    vi.mocked(deletarCompraParcelada).mockResolvedValue(undefined as never);
    renderizar({ lista: "parceladas" });
    const excluir = await screen.findByRole("button", { name: /Excluir compra/ });

    await userEvent.click(excluir);
    const janela = within(screen.getByRole("dialog", { name: 'Excluir a compra "Notebook"?' }));
    await userEvent.click(janela.getByRole("button", { name: "Cancelar" }));
    expect(deletarCompraParcelada).not.toHaveBeenCalled();

    await userEvent.click(excluir);
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Excluir" }));
    expect(deletarCompraParcelada).toHaveBeenCalledWith(1);
  });
});

describe("GestaoTransacoes: cadastro em modal", () => {
  it("abre o modal, cadastra uma transação normal, fecha e avisa o Resumo", async () => {
    vi.mocked(criarTransacao).mockResolvedValue(undefined as never);
    const user = userEvent.setup();
    const { onAlterou } = renderizar();

    await user.click(await screen.findByRole("button", { name: "+ Nova transação" }));
    const modal = screen.getByRole("dialog", { name: "Nova transação" });
    await user.type(within(modal).getByLabelText("Descrição"), "Freela");
    await user.type(within(modal).getByLabelText("Valor"), "150000");
    await user.clear(within(modal).getByLabelText(/Data/));
    await user.type(within(modal).getByLabelText(/Data/), "2026-11-20");
    await user.selectOptions(within(modal).getByLabelText("Tipo"), "receita");
    await user.selectOptions(await within(modal).findByLabelText(/Categoria/), "1");
    await user.click(within(modal).getByRole("button", { name: "Salvar transação" }));

    await vi.waitFor(() => expect(criarTransacao).toHaveBeenCalledWith(expect.objectContaining({ descricao: "Freela", valor: 1500 })));
    await vi.waitFor(() => expect(screen.queryByRole("dialog", { name: "Nova transação" })).not.toBeInTheDocument());
    expect(onAlterou).toHaveBeenCalled();
  });

  it("cadastra uma compra parcelada no cartão pelo modal", async () => {
    vi.mocked(criarCompraParcelada).mockResolvedValue(undefined as never);
    const user = userEvent.setup();
    const { onAlterou } = renderizar();

    await user.click(await screen.findByRole("button", { name: "+ Nova transação" }));
    const modal = screen.getByRole("dialog", { name: "Nova transação" });
    await user.type(within(modal).getByLabelText("Descrição"), "Geladeira");
    await user.type(within(modal).getByLabelText("Valor"), "320000");
    await user.clear(within(modal).getByLabelText(/Data/));
    await user.type(within(modal).getByLabelText(/Data/), "2026-11-20");
    await user.selectOptions(within(modal).getByLabelText("Tipo"), "despesa");
    await user.click(within(modal).getByRole("button", { name: "Cartão de crédito" }));
    await user.selectOptions(within(modal).getByLabelText(/Cartão/, { selector: "select" }), "10");
    await user.selectOptions(within(modal).getByLabelText(/Parcelas/), "8");
    await user.selectOptions(within(modal).getByLabelText(/Categoria/), "2");
    await user.click(within(modal).getByRole("button", { name: "Salvar compra parcelada" }));

    await vi.waitFor(() =>
      expect(criarCompraParcelada).toHaveBeenCalledWith(expect.objectContaining({ descricao: "Geladeira", valorTotal: 3200, quantidadeParcelas: 8, cartaoId: 10 })),
    );
    await vi.waitFor(() => expect(screen.queryByRole("dialog", { name: "Nova transação" })).not.toBeInTheDocument());
    expect(onAlterou).toHaveBeenCalled();
  });

  it("fecha o modal pelo X sem cadastrar", async () => {
    const user = userEvent.setup();
    renderizar();

    await user.click(await screen.findByRole("button", { name: "+ Nova transação" }));
    await user.click(screen.getByRole("button", { name: "Fechar" }));
    expect(screen.queryByRole("dialog", { name: "Nova transação" })).not.toBeInTheDocument();
    expect(criarTransacao).not.toHaveBeenCalled();
  });
});

describe("GestaoTransacoes: duplicar", () => {
  it("abre o cadastro preenchido com a transação, sem gravar nada", async () => {
    const user = userEvent.setup();
    renderizar({ mes: "2026-11" });

    await user.click((await screen.findAllByRole("button", { name: 'Duplicar "Salário de novembro"' }))[0]);
    const modal = screen.getByRole("dialog", { name: "Nova transação" });

    expect(within(modal).getByLabelText("Descrição")).toHaveValue("Salário de novembro");
    expect(within(modal).getByLabelText("Valor")).toHaveValue("R$ 100,00");
    expect(within(modal).getByLabelText("Tipo")).toHaveValue("receita");
    expect(within(modal).getByLabelText(/Data/)).toHaveValue(dayjs().format("YYYY-MM-DD"));
    expect(criarTransacao).not.toHaveBeenCalled();
  });

  it("não aparece nas compras parceladas", async () => {
    renderizar({ lista: "parceladas" });
    await screen.findByRole("button", { name: "Editar compra" });
    expect(screen.queryByRole("button", { name: /^Duplicar/ })).not.toBeInTheDocument();
  });
});

describe("GestaoTransacoes: registrar devolução", () => {
  it("só a despesa tem a ação, que abre a nova transação marcada, com a compra e a data de hoje", async () => {
    const user = userEvent.setup();
    renderizar({ mes: "2026-11" });

    await user.click((await screen.findAllByRole("button", { name: 'Registrar devolução de "Mercado de novembro"' }))[0]);
    const modal = screen.getByRole("dialog", { name: "Nova transação" });

    expect(within(modal).getByRole("switch", { name: "Dinheiro devolvido (estorno ou reembolso)" })).toBeChecked();
    expect(within(modal).getByLabelText("Descrição")).toHaveValue("Mercado de novembro");
    expect(within(modal).getByLabelText("Valor")).toHaveValue("R$ 100,00");
    expect(within(modal).getByLabelText("Tipo")).toHaveValue("despesa");
    expect(within(modal).getByLabelText("Data em que o dinheiro voltou")).toHaveValue(dayjs().format("YYYY-MM-DD"));
    expect(screen.queryByRole("button", { name: 'Registrar devolução de "Salário de novembro"' })).not.toBeInTheDocument();
    expect(criarTransacao).not.toHaveBeenCalled();
  });

  it("a devolução aparece em verde, com +, a etiqueta e o tipo Devolução, e não tem a ação", async () => {
    vi.mocked(listarTransacoes).mockResolvedValue([{ ...transacao("Estorno do mercado", "2026-11-12", 2, Finalidade.Despesa), valor: 40, devolucao: true }]);
    renderizar({ mes: "2026-11" });

    const valores = await screen.findAllByText("+ R$ 40,00");
    expect(valores[0]).toHaveClass("text-receita");
    expect(screen.getAllByText("Devolução").length).toBeGreaterThan(1);
    expect(screen.queryByRole("button", { name: /^Registrar devolução/ })).not.toBeInTheDocument();
  });
});

describe("GestaoTransacoes: fechar o modal de edição", () => {
  async function abrirEdicao(lista: TipoLancamento, botao: string) {
    const user = userEvent.setup();
    renderizar({ lista });
    await user.click((await screen.findAllByRole("button", { name: botao }))[0]);
    return user;
  }

  it.each([
    ["transação", "normais", "Editar", "Editar transação"],
    ["compra parcelada", "parceladas", "Editar compra", "Editar compra parcelada"],
  ] as const)("fecha pelo X e por Esc sem salvar (%s)", async (_, lista, botao, nome) => {
    const user = await abrirEdicao(lista, botao);

    // O Esc funciona logo ao abrir, sem clicar em nada.
    expect(screen.getByRole("dialog", { name: nome })).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog", { name: nome })).not.toBeInTheDocument();

    await user.click(screen.getAllByRole("button", { name: botao })[0]);
    await user.type(screen.getByLabelText("Descrição"), " alterada");
    await user.click(screen.getByRole("button", { name: "Fechar edição" }));
    // Com a descrição mudada, pergunta antes de descartar.
    await user.click(screen.getByRole("button", { name: "Descartar" }));
    expect(screen.queryByRole("dialog", { name: nome })).not.toBeInTheDocument();
    // O foco volta para o botão que abriu a janela.
    expect(screen.getAllByRole("button", { name: botao })[0]).toHaveFocus();

    expect(alterarTransacao).not.toHaveBeenCalled();
    expect(atualizarCompraParcelada).not.toHaveBeenCalled();
  });

  it("a pergunta da forma de pagamento dá nome ao grupo de botões", async () => {
    await abrirEdicao("normais", "Editar");

    const grupo = screen.getByRole("group", { name: "Como você pagou?" });
    expect(within(grupo).getByRole("button", { name: "Cartão de crédito" })).toBeInTheDocument();
  });

  it("não fecha enquanto a edição está sendo salva", async () => {
    let responder = () => {};
    vi.mocked(alterarTransacao).mockReturnValue(new Promise((resolve) => (responder = () => resolve(undefined as never))));
    const user = await abrirEdicao("normais", "Editar");

    // A primeira da lista é a despesa "Mercado de novembro"; a categoria certa e a forma de pagamento são exigidas.
    await user.selectOptions(screen.getByLabelText("Tipo"), "1");
    await user.selectOptions(screen.getByLabelText("Categoria", { selector: "#categoria-edit" }), "1");
    await user.click(screen.getByRole("button", { name: "Salvar" }));

    expect(screen.getByRole("button", { name: "Fechar edição" })).toBeDisabled();
    screen.getByLabelText("Descrição", { selector: "#input-descricao" }).focus();
    await user.keyboard("{Escape}");
    expect(screen.getByRole("dialog", { name: "Editar transação" })).toBeInTheDocument();

    responder();
    await vi.waitFor(() => expect(screen.queryByRole("dialog", { name: "Editar transação" })).not.toBeInTheDocument());
  });
});

describe("GestaoTransacoes: valor na edição", () => {
  it.each([
    ["120000", 1200],
    ["120050", 1200.5],
  ])("digitar %s grava %d", async (digitado, valor) => {
    vi.mocked(alterarTransacao).mockResolvedValue(undefined as never);
    const user = userEvent.setup();
    renderizar({ tipo: 1 });
    await user.click((await screen.findAllByRole("button", { name: "Editar" }))[0]);
    const campo = within(screen.getByRole("dialog")).getByLabelText(/Valor/);
    await user.clear(campo);
    await user.type(campo, digitado);
    await user.click(screen.getByRole("button", { name: "Salvar" }));

    await vi.waitFor(() => expect(alterarTransacao).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ valor })));
  });
});

describe("GestaoTransacoes: categoria na edição da compra parcelada", () => {
  async function abrirCompra() {
    vi.mocked(consultarCategoria).mockResolvedValue([
      { id: 1, descricao: "Salário", finalidade: Finalidade.Receita },
      { id: 2, descricao: "Mercado", finalidade: Finalidade.Despesa },
      { id: 3, descricao: "Lazer", finalidade: Finalidade.Despesa },
      { id: 4, descricao: "Criptomoedas", finalidade: Finalidade.Investimento },
    ]);
    const user = userEvent.setup();
    renderizar({ lista: "parceladas" });
    await user.click(await screen.findByRole("button", { name: "Editar compra" }));
    const modal = screen.getByRole("dialog", { name: "Editar compra parcelada" });
    return { user, modal, categoria: within(modal).getByLabelText("Categoria") };
  }

  it("abre com a categoria atual e só lista categorias de despesa", async () => {
    const { categoria } = await abrirCompra();

    expect(categoria).toHaveValue("2");
    expect(within(categoria).getAllByRole("option").map((opcao) => opcao.textContent)).toEqual(["Selecione", "Mercado", "Lazer"]);
  });

  it("salva a categoria nova sem mudar os outros dados", async () => {
    vi.mocked(atualizarCompraParcelada).mockResolvedValue(undefined as never);
    const { user, modal, categoria } = await abrirCompra();

    await user.selectOptions(categoria, "3");
    await user.click(within(modal).getByRole("button", { name: "Salvar" }));

    expect(atualizarCompraParcelada).toHaveBeenCalledWith(1, {
      descricao: "Notebook",
      valorTotal: 300,
      quantidadeParcelas: 2,
      dataCompra: "2026-10-05",
      cartaoId: 10,
      categoriaId: 3,
    });
  });

  it("não salva sem categoria escolhida", async () => {
    const erro = vi.spyOn(toast, "error");
    const { user, modal, categoria } = await abrirCompra();

    await user.selectOptions(categoria, "");
    await user.click(within(modal).getByRole("button", { name: "Salvar" }));

    expect(categoria).toHaveAccessibleDescription("Escolha a categoria.");
    expect(erro).not.toHaveBeenCalled();
    expect(atualizarCompraParcelada).not.toHaveBeenCalled();
  });
});

describe("GestaoTransacoes: valores escondidos pelo olhinho", () => {
  beforeEach(() => localStorage.setItem("valores-visiveis", "0"));
  afterEach(() => localStorage.clear());

  it("esconde os valores da lista e das parceladas, mantendo o sinal", async () => {
    renderizar({ mes: "2026-11" });

    expect((await screen.findAllByText("Salário de novembro")).length).toBeGreaterThan(0);
    expect(screen.getAllByText("Notebook").length).toBeGreaterThan(0);
    expect(document.body.textContent).not.toMatch(/R\$\s?\d/);
    expect(screen.getAllByText("+ R$ ••••").length).toBeGreaterThan(0);
    expect(screen.getAllByText("- R$ ••••").length).toBeGreaterThan(0);
  });

  it("continua mostrando no formulário o valor digitado e a prévia das parcelas", async () => {
    const user = userEvent.setup();
    renderizar();

    await user.click(await screen.findByRole("button", { name: "+ Nova transação" }));
    const modal = screen.getByRole("dialog", { name: "Nova transação" });
    await user.type(within(modal).getByLabelText("Valor"), "320000");
    await user.selectOptions(within(modal).getByLabelText("Tipo"), "despesa");
    await user.click(within(modal).getByRole("button", { name: "Cartão de crédito" }));
    await user.selectOptions(within(modal).getByLabelText(/Parcelas/), "8");

    expect(within(modal).getByLabelText("Valor total")).toHaveValue("R$ 3.200,00");
    const texto = (modal.textContent ?? "").replace(/\s/g, " ");
    expect(texto).toMatch(/R\$ 3\.200,00/);
    expect(texto).toMatch(/R\$ 400,00/);
  });
});

describe("GestaoTransacoes: limites da API", () => {
  const MUITAS_ACOES = "Muitas ações em pouco tempo. Aguarde um minuto e tente de novo.";

  it("mostra a mensagem da API quando a exclusão é recusada", async () => {
    const erro = vi.spyOn(toast, "error");
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(excluirTransacoes).mockRejectedValue(erroDaApi(429, MUITAS_ACOES));
    renderizar();

    await screen.findAllByText("Mercado de novembro");
    await excluirSegurando(screen.getAllByRole("button", { name: "Excluir" })[0]);

    await vi.waitFor(() => expect(erro).toHaveBeenLastCalledWith(MUITAS_ACOES));
    vi.restoreAllMocks();
  });

  it("explica o limite quando os dados não carregam", async () => {
    const erro = vi.spyOn(toast, "error");
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(listarTransacoes).mockRejectedValue(erroDaApi(429, MUITAS_ACOES));
    renderizar();

    await vi.waitFor(() => expect(erro).toHaveBeenLastCalledWith(MUITAS_ACOES, { id: MUITAS_ACOES }));
    vi.restoreAllMocks();
  });
});

describe("GestaoTransacoes: uma busca por mudança", () => {
  it("excluir busca as transações uma vez só, e a transação não volta enquanto a lista recarrega", async () => {
    const sucesso = vi.spyOn(toast, "success");
    vi.mocked(excluirTransacoes).mockResolvedValue(undefined as never);
    renderizar();
    await screen.findAllByText("Mercado de novembro");
    let responder!: (transacoes: TransacaoResponse[]) => void;
    vi.mocked(listarTransacoes).mockClear().mockReturnValue(new Promise((resolve) => (responder = resolve)));

    await excluirSegurando(screen.getAllByRole("button", { name: "Excluir" })[0]);
    await vi.waitFor(() => expect(listarTransacoes).toHaveBeenCalledTimes(1));
    expect(screen.queryByText("Mercado de novembro")).not.toBeInTheDocument();

    responder([transacao("Salário de novembro", "2026-11-05", 1, Finalidade.Receita)]);
    await vi.waitFor(() => expect(screen.getAllByText("Salário de novembro").length).toBeGreaterThan(0));
    expect(screen.queryByText("Mercado de novembro")).not.toBeInTheDocument();
    expect(sucesso).not.toHaveBeenCalled();
    expect(listarTransacoes).toHaveBeenCalledTimes(1);
  });

  it("editar envia só os dados da transação, sem a conta", async () => {
    vi.mocked(alterarTransacao).mockResolvedValue(undefined as never);
    const user = userEvent.setup();
    renderizar({ tipo: 1 });
    await user.click((await screen.findAllByRole("button", { name: "Editar" }))[0]);
    await user.click(screen.getByRole("button", { name: "Salvar" }));

    await vi.waitFor(() => expect(alterarTransacao).toHaveBeenCalled());
    expect(vi.mocked(alterarTransacao).mock.calls[0][1]).toEqual({
      descricao: "Salário de novembro",
      valor: 100,
      tipo: 1,
      categoriaId: 1,
      data: "2026-11-05",
      cartaoId: null,
    });
  });
});

describe("GestaoTransacoes: previstas", () => {
  it("mostra a etiqueta só depois de hoje, no computador e no celular", async () => {
    vi.mocked(listarTransacoes).mockResolvedValue([
      transacao("IPVA", dayjs().add(1, "day").format("YYYY-MM-DD"), 2, Finalidade.Despesa),
      transacao("Mercado", dayjs().format("YYYY-MM-DD"), 2, Finalidade.Despesa),
    ]);
    renderizar({ mes: "todos" });

    await screen.findAllByText("IPVA");
    const etiquetas = screen.getAllByText("Previsto");
    expect(etiquetas).toHaveLength(2);
    etiquetas.forEach((etiqueta) => expect(etiqueta.parentElement).toHaveTextContent("IPVA"));
  });
});

describe("GestaoTransacoes: recorrentes", () => {
  it("mostra a etiqueta só nas transações lançadas por uma recorrência", async () => {
    vi.mocked(listarTransacoes).mockResolvedValue([
      { ...transacao("Aluguel", "2026-11-10", 2, Finalidade.Despesa), recorrenciaId: 5 },
      { ...transacao("Mercado", "2026-11-09", 2, Finalidade.Despesa), recorrenciaId: null },
    ]);
    renderizar();

    await screen.findAllByText("Aluguel");
    // Uma linha do computador e um cartão do celular.
    const etiquetas = screen.getAllByText("Todo mês", { ignore: "button" });
    expect(etiquetas).toHaveLength(2);
    etiquetas.forEach((etiqueta) => expect(etiqueta.parentElement).toHaveTextContent("Aluguel"));
  });

  it("a lista Recorrentes troca as transações, os filtros e as parceladas pelas recorrências", async () => {
    renderizar({ lista: "recorrentes" });

    expect(await screen.findByText("Nenhuma transação se repete todo mês")).toBeInTheDocument();
    expect(screen.queryByText("Salário de novembro")).not.toBeInTheDocument();
    expect(screen.queryByText("Notebook")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Buscar")).not.toBeInTheDocument();
    expect(screen.queryByText("Nenhuma transação encontrada")).not.toBeInTheDocument();
    expect(screen.queryByText(/resultado\(s\)/)).not.toBeInTheDocument();
  });

  it("só busca as recorrências depois das transações, que é quando as vencidas são lançadas", async () => {
    let responder!: (transacoes: TransacaoResponse[]) => void;
    vi.mocked(listarTransacoes).mockReturnValue(new Promise((resolve) => (responder = resolve)));
    renderizar({ lista: "recorrentes" });

    await vi.waitFor(() => expect(listarTransacoes).toHaveBeenCalled());
    expect(listarRecorrencias).not.toHaveBeenCalled();

    responder([]);
    await vi.waitFor(() => expect(listarRecorrencias).toHaveBeenCalledTimes(1));
  });
});

describe("GestaoTransacoes: importar extrato", () => {
  it("abre a janela e, depois de importar, atualiza a lista e o Resumo", async () => {
    vi.mocked(importarTransacoes).mockResolvedValue({ importadas: 1, repetidas: 0 });
    const user = userEvent.setup();
    const { onAlterou } = renderizar();
    await screen.findAllByText("Mercado de novembro");

    await user.click(screen.getByRole("button", { name: "Importar extrato" }));
    await user.upload(screen.getByLabelText("Escolher arquivo OFX ou CSV"), new File(["Data;Descrição;Valor\n20/11/2026;Mercado de novembro;-35,00\n"], "extrato.csv"));
    // A categoria vem do histórico; aqui ela não combina com o tipo, então é escolhida à mão.
    await user.selectOptions(await screen.findByLabelText("Categoria", { selector: "[aria-invalid]" }), "Mercado");
    vi.mocked(listarTransacoes).mockResolvedValue([transacao("Veio do extrato", "2026-11-20", 2, Finalidade.Despesa)]);
    await user.click(screen.getByRole("button", { name: "Importar 1 transação" }));

    expect((await screen.findAllByText("Veio do extrato")).length).toBeGreaterThan(0);
    expect(onAlterou).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

describe("GestaoTransacoes: carnê das compras parceladas", () => {
  const paga = (id: number, compra = NOTEBOOK): CompraParceladaResponse => ({
    ...compra,
    parcelas: compra.parcelas.map((parcela) => (parcela.id === id ? { ...parcela, paga: true } : parcela)),
  });

  it("paga a parcela pela folha, carimba e avisa o Resumo", async () => {
    vi.mocked(listarComprasParceladas).mockResolvedValueOnce([NOTEBOOK]).mockResolvedValue([paga(1)]);
    vi.mocked(marcarParcelaComoPaga).mockResolvedValue(undefined as never);
    const { onAlterou } = renderizar({ lista: "parceladas" });

    await userEvent.click(await screen.findByRole("button", { name: "Pagar parcela 1 de 2" }));

    expect(marcarParcelaComoPaga).toHaveBeenCalledWith(1);
    expect(await screen.findByRole("button", { name: "Desfazer o pagamento da parcela 1 de 2" })).toHaveTextContent("Pago");
    expect(onAlterou).toHaveBeenCalled();
  });

  it("reabre a parcela pelo carimbo", async () => {
    vi.mocked(listarComprasParceladas).mockResolvedValueOnce([paga(1)]).mockResolvedValue([NOTEBOOK]);
    vi.mocked(reabrirParcela).mockResolvedValue(undefined as never);
    renderizar({ lista: "parceladas" });

    await userEvent.click(await screen.findByRole("button", { name: "Desfazer o pagamento da parcela 1 de 2" }));

    expect(reabrirParcela).toHaveBeenCalledWith(1);
    expect(await screen.findByRole("button", { name: "Pagar parcela 1 de 2" })).toBeInTheDocument();
  });

  it("mostra 10 compras por página e soma o que falta em todas as páginas", async () => {
    vi.mocked(listarComprasParceladas).mockResolvedValue(
      Array.from({ length: 11 }, (_, i) => ({ ...NOTEBOOK, id: i + 1, descricao: `Item ${i + 1}`, dataCompra: `2026-10-${20 - i}T00:00:00` })),
    );
    renderizar({ lista: "parceladas" });

    expect(await screen.findByTestId("resumo-parceladas")).toHaveTextContent("11 compras, falta pagar R$ 3.300,00");
    expect(screen.getByRole("button", { name: /^Item 10/ })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^Item 11/ })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Próxima" }));
    expect(screen.getByRole("region", { name: "Carnê de Item 11" })).toBeInTheDocument();
  });
});

describe("GestaoTransacoes: desfazer a exclusão", () => {
  it("a transação some na hora e volta com Desfazer, sem chamar a API", async () => {
    render(<Toaster />);
    renderizar({ lista: "normais" });
    await screen.findAllByText("Mercado de novembro");

    await segurar(screen.getAllByRole("button", { name: "Excluir" })[1], () => expect(screen.queryByText("Mercado de novembro")).not.toBeInTheDocument());
    await userEvent.click(await screen.findByRole("button", { name: "Desfazer" }));

    expect((await screen.findAllByText("Mercado de novembro")).length).toBeGreaterThan(0);
    await enviarExclusaoPendente();
    expect(excluirTransacoes).not.toHaveBeenCalled();
  });
});

describe("GestaoTransacoes: selecionar várias", () => {
  async function selecionar() {
    const user = userEvent.setup();
    const tela = renderizar({ lista: "normais" });
    await screen.findAllByText("Mercado de novembro");
    await user.click(screen.getByRole("button", { name: "Selecionar" }));
    return { user, ...tela };
  }
  const caixinha = (descricao: string) => screen.getAllByRole("checkbox", { name: `Selecionar "${descricao}"` })[0];

  it("marca uma a uma ou todas as do filtro e mostra quantas", async () => {
    const { user } = await selecionar();
    const barra = screen.getByTestId("barra-da-selecao");
    expect(within(barra).getByRole("status")).toHaveTextContent("0 selecionadas");

    await user.click(caixinha("Mercado de novembro"));
    expect(within(barra).getByRole("status")).toHaveTextContent("1 selecionada");

    await user.click(within(barra).getByRole("checkbox", { name: "Marcar todas as 2" }));
    expect(within(barra).getByRole("status")).toHaveTextContent("2 selecionadas");
    expect(caixinha("Salário de novembro")).toBeChecked();
  });

  it("trocar o filtro limpa a seleção", async () => {
    const { user, rerender } = await selecionar();
    await user.click(caixinha("Mercado de novembro"));

    rerender(<GestaoComDados mes="2026-12" tipo="todos" lista="normais" onLista={vi.fn()} onAlterou={vi.fn()} />);
    rerender(<GestaoComDados mes="2026-11" tipo="todos" lista="normais" onLista={vi.fn()} onAlterou={vi.fn()} />);

    await vi.waitFor(() => expect(screen.queryByText("1 selecionada")).not.toBeInTheDocument());
  });

  it("exclui as marcadas depois de confirmar, com a soma de cada tipo", async () => {
    const { user } = await selecionar();
    await user.click(within(screen.getByTestId("barra-da-selecao")).getByRole("checkbox", { name: "Marcar todas as 2" }));
    await user.click(within(screen.getByTestId("barra-da-selecao")).getByRole("button", { name: "Excluir" }));

    const janela = screen.getByRole("dialog", { name: "Excluir 2 transações?" });
    expect(janela.textContent?.replace(/\s/g, " ")).toMatch(/Elas somam R\$ 100,00 em receitas e R\$ 100,00 em despesas\./);
    await user.click(within(janela).getByRole("button", { name: /Excluir/ }));

    expect(screen.queryByText("Mercado de novembro")).not.toBeInTheDocument();
    expect(screen.queryByText("Salário de novembro")).not.toBeInTheDocument();
    await enviarExclusaoPendente();
    expect(excluirTransacoes).toHaveBeenCalledTimes(1);
    expect(vi.mocked(excluirTransacoes).mock.calls[0][0]).toHaveLength(2);
  });

  it("não troca a categoria com tipos diferentes e explica por quê", async () => {
    const { user } = await selecionar();
    await user.click(within(screen.getByTestId("barra-da-selecao")).getByRole("checkbox", { name: "Marcar todas as 2" }));

    const botao = screen.getByRole("button", { name: "Trocar categoria" });
    expect(botao).toBeDisabled();
    expect(botao).toHaveAccessibleDescription(/marque só transações do mesmo tipo/);
  });

  it("troca a categoria das marcadas do mesmo tipo", async () => {
    vi.mocked(trocarCategoriaDasTransacoes).mockResolvedValue(undefined as never);
    const sucesso = vi.spyOn(toast, "success");
    const { user } = await selecionar();
    await user.click(caixinha("Mercado de novembro"));
    await user.click(screen.getByRole("button", { name: "Trocar categoria" }));

    const janela = screen.getByRole("dialog", { name: "Trocar a categoria de 1 transação" });
    await user.click(within(janela).getByRole("button", { name: /Trocar|Salvar/ }));
    expect(within(janela).getByText("Escolha a categoria.")).toBeInTheDocument();
    expect(within(janela).queryByRole("option", { name: "Salário" })).not.toBeInTheDocument();

    await user.selectOptions(within(janela).getByLabelText("Categoria nova"), "Mercado");
    await user.click(within(janela).getByRole("button", { name: /Trocar|Salvar/ }));

    await vi.waitFor(() => expect(trocarCategoriaDasTransacoes).toHaveBeenCalledWith([expect.any(Number)], 2));
    await vi.waitFor(() => expect(sucesso).toHaveBeenCalledWith("Categoria trocada em 1 transação."));
    vi.restoreAllMocks();
  });
});

describe("GestaoTransacoes: filtros no celular", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("mostra só a busca, abre os outros filtros pelo botão e conta a categoria em uso", async () => {
    simularCelular();
    const user = userEvent.setup();
    renderizar({ mes: "2026-11" });
    const filtros = await screen.findByRole("button", { name: "Filtros" });

    expect(screen.getByLabelText("Buscar")).toBeVisible();
    expect(screen.getByLabelText("Categoria")).not.toBeVisible();
    expect(filtros).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("button", { name: "+ Nova transação" })).not.toBeInTheDocument();

    await user.click(filtros);
    expect(filtros).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByLabelText("Ordenar por")).toBeVisible();
    await user.selectOptions(screen.getByLabelText("Categoria"), (await within(screen.getByLabelText("Categoria")).findAllByRole("option"))[1]);
    await user.click(filtros);

    expect(screen.getByLabelText("Categoria")).not.toBeVisible();
    expect(filtros).toHaveAccessibleName("Filtros (1)");
  });

  it("no computador, os filtros ficam sempre abertos", async () => {
    renderizar({ mes: "2026-11" });
    expect(await screen.findByLabelText("Categoria")).toBeVisible();
    expect(screen.queryByRole("button", { name: /^Filtros/ })).not.toBeInTheDocument();
  });
});
