import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import toast from "react-hot-toast";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ModalImportar } from "./ModalImportar";
import { consultarCartoes } from "../Services/CartaoService";
import { consultarCategoria } from "../Services/CategoriaService";
import { listarComprasParceladas } from "../Services/CompraParceladaService";
import { importarTransacoes, listarTransacoes } from "../Services/TransacaoService";
import { reaproveitar, temRespostaRecente } from "../Services/respostasRecentes";
import { entrarNaConta } from "../test/sessao";
import { erroDaApi } from "../test/erroDaApi";
import { Finalidade } from "../Types/Finalidade";
import { TipoTransacao } from "../Types/TipoTransacao";
import { definirValoresVisiveis } from "../Utils/valoresVisiveis";

vi.mock("../Services/TransacaoService", () => ({ importarTransacoes: vi.fn(), listarTransacoes: vi.fn() }));
vi.mock("../Services/CompraParceladaService", () => ({ listarComprasParceladas: vi.fn() }));
vi.mock("../Services/CategoriaService", () => ({ consultarCategoria: vi.fn() }));
vi.mock("../Services/CartaoService", () => ({ consultarCartoes: vi.fn() }));

const cartao = (id: number, nome: string) => ({ id, nome, imagem: "", diaFechamento: 10, diaVencimento: 17 });
const CONTA = `Data;Descrição;Valor
05/11/2026;Salário;6.200,00
08/11/2026;Mercado Central;-312,40
09/11/2026;Farmácia;-89,90
10/11/2026;Pagamento de fatura;-1.045,20
`;
const FATURA = "date,title,amount\n2026-11-12,Jantar,60.00\n2026-11-13,Mercado Central,40.00\n";

const onFechar = vi.fn();
const onImportou = vi.fn();

function renderizar() {
  render(<ModalImportar onFechar={onFechar} onImportou={onImportou} />);
  return userEvent.setup();
}
const enviar = (user: ReturnType<typeof userEvent.setup>, conteudo: string, nome = "extrato.csv") =>
  user.upload(screen.getByLabelText("Escolher arquivo OFX ou CSV"), new File([conteudo], nome));
const linha = (nome: string) => within(screen.getByRole("listitem", { name: nome }));

beforeEach(() => {
  vi.mocked(listarTransacoes).mockResolvedValue([
    {
      id: 1, descricao: "Mercado Central", valor: 50, tipo: TipoTransacao.Despesa, usuarioId: 1, usuarioNome: "Cauã",
      categoriaId: 2, categoriaDescricao: "Mercado", finalidadeCategoria: Finalidade.Despesa, data: "2026-09-01T00:00:00",
    },
  ]);
  vi.mocked(listarComprasParceladas).mockResolvedValue([]);
  vi.mocked(consultarCategoria).mockResolvedValue([
    { id: 1, descricao: "Trabalho", finalidade: Finalidade.Receita },
    { id: 2, descricao: "Mercado", finalidade: Finalidade.Despesa },
    { id: 3, descricao: "Saúde", finalidade: Finalidade.Despesa },
    { id: 4, descricao: "Reserva", finalidade: Finalidade.Investimento },
  ]);
  vi.mocked(consultarCartoes).mockResolvedValue([cartao(10, "Nubank"), cartao(11, "Amazon")]);
  vi.mocked(importarTransacoes).mockResolvedValue({ importadas: 3, repetidas: 0 });
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

describe("ModalImportar", () => {
  it("não usa uma lista de antes para procurar repetidos", async () => {
    entrarNaConta("1");
    await reaproveitar("/transacoes", async () => []);
    vi.mocked(listarTransacoes).mockImplementationOnce(async () => {
      expect(temRespostaRecente("/transacoes")).toBe(false);
      return [];
    });
    await enviar(renderizar(), CONTA);

    expect(await screen.findByText("extrato.csv · 4 linhas")).toBeInTheDocument();
  });

  it("confere, completa as categorias e importa só as linhas escolhidas", async () => {
    const sucesso = vi.spyOn(toast, "success");
    const user = renderizar();
    await enviar(user, CONTA);

    expect(await screen.findByText("extrato.csv · 4 linhas")).toBeInTheDocument();
    expect(linha("Mercado Central").getByLabelText("Categoria")).toHaveValue("2");
    expect(linha("Pagamento de fatura").getByRole("checkbox")).not.toBeChecked();
    expect(linha("Pagamento de fatura").getByText("É o pagamento da fatura. As compras já aparecem no cartão")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Falta a categoria em 2 linhas" })).toBeDisabled();
    expect(importarTransacoes).not.toHaveBeenCalled();

    // Em lote, a categoria só vale para as linhas do mesmo tipo.
    await user.selectOptions(screen.getByLabelText("2 linhas sem categoria"), "Trabalho");
    expect(linha("Salário").getByLabelText("Categoria")).toHaveValue("1");
    expect(linha("Farmácia").getByLabelText("Categoria")).toHaveValue("");
    await user.selectOptions(linha("Farmácia").getByLabelText("Categoria"), "Saúde");
    const descricao = linha("Farmácia").getByLabelText("Descrição");
    await user.type(descricao, " São João");
    await user.click(screen.getByRole("button", { name: "Importar 3 transações" }));

    await vi.waitFor(() => expect(onFechar).toHaveBeenCalled());
    const comuns = { identificador: expect.stringMatching(/^[0-9a-f]{64}$/), cartaoId: null };
    expect(importarTransacoes).toHaveBeenCalledExactlyOnceWith([
      { ...comuns, data: "2026-11-05", descricao: "Salário", valor: 6200, tipo: TipoTransacao.Receita, categoriaId: 1 },
      { ...comuns, data: "2026-11-08", descricao: "Mercado Central", valor: 312.4, tipo: TipoTransacao.Despesa, categoriaId: 2 },
      { ...comuns, data: "2026-11-09", descricao: "Farmácia São João", valor: 89.9, tipo: TipoTransacao.Despesa, categoriaId: 3 },
    ]);
    expect(onImportou).toHaveBeenCalledTimes(1);
    expect(sucesso).toHaveBeenCalledWith("3 transações importadas.");
  });

  it("trocar o tipo pede uma categoria do tipo novo", async () => {
    const user = renderizar();
    await enviar(user, CONTA);
    await screen.findByTestId("botoes-da-janela");

    await user.selectOptions(linha("Mercado Central").getByLabelText("Tipo"), "Investimento");

    const categoria = linha("Mercado Central").getByLabelText("Categoria");
    expect(categoria).toHaveValue("");
    expect(within(categoria).getAllByRole("option").map((o) => o.textContent)).toEqual(["Categoria", "Reserva"]);
  });

  it("a linha pode virar devolução, com as categorias de despesa, e vai com a marca", async () => {
    const user = renderizar();
    await enviar(user, CONTA);
    await screen.findByTestId("botoes-da-janela");
    const tipo = linha("Salário").getByLabelText("Tipo");
    expect(within(tipo).getAllByRole("option").map((o) => o.textContent)).toEqual(["Receita", "Despesa", "Investimento", "Devolução"]);

    await user.selectOptions(tipo, "Devolução");
    const categoria = linha("Salário").getByLabelText("Categoria");
    expect(within(categoria).getAllByRole("option").map((o) => o.textContent)).toEqual(["Categoria", "Mercado", "Saúde"]);
    await user.selectOptions(categoria, "Saúde");
    await user.selectOptions(linha("Farmácia").getByLabelText("Categoria"), "Saúde");
    await user.click(screen.getByRole("button", { name: "Importar 3 transações" }));

    await vi.waitFor(() =>
      expect(importarTransacoes).toHaveBeenCalledWith(expect.arrayContaining([expect.objectContaining({ descricao: "Salário", tipo: TipoTransacao.Despesa, categoriaId: 3, devolucao: true })])),
    );
  });

  it("na fatura, só mostra as linhas depois de escolher o cartão", async () => {
    const user = renderizar();
    await enviar(user, FATURA);
    const origem = await screen.findByLabelText("De onde são as transações");
    expect(within(origem).getAllByRole("option").map((o) => o.textContent)).toEqual(["Escolha o cartão", "Cartão Nubank", "Cartão Amazon"]);
    expect(screen.queryByRole("listitem")).not.toBeInTheDocument();

    await user.selectOptions(origem, "Cartão Amazon");
    expect(await screen.findAllByRole("listitem")).toHaveLength(2);
    await user.click(linha("Jantar").getByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: "Importar 1 transação" }));

    await vi.waitFor(() =>
      expect(importarTransacoes).toHaveBeenCalledWith([expect.objectContaining({ descricao: "Mercado Central", valor: 40, tipo: TipoTransacao.Despesa, cartaoId: 11 })]),
    );
  });

  it("com um cartão só, já escolhe; sem nenhum, explica", async () => {
    vi.mocked(consultarCartoes).mockResolvedValueOnce([]).mockResolvedValueOnce([cartao(10, "Nubank")]);
    const user = renderizar();
    await enviar(user, FATURA);
    expect(await screen.findByRole("alert")).toHaveTextContent("Cadastre o cartão");

    await enviar(user, FATURA);
    expect(await screen.findByLabelText("De onde são as transações")).toHaveValue("10");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("arquivo que não dá para ler: explica e deixa escolher outro", async () => {
    const user = renderizar();
    await enviar(user, "isto não é um extrato");
    expect(await screen.findByRole("alert")).toHaveTextContent("Não encontramos a data, a descrição e o valor");

    await enviar(user, CONTA);
    expect(await screen.findByTestId("botoes-da-janela")).toBeInTheDocument();
  });

  it("não mostra a conferência se os lançamentos da conta não carregarem", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(listarTransacoes).mockRejectedValue(new Error("sem rede"));
    const user = renderizar();
    await enviar(user, CONTA);
    expect(await screen.findByRole("alert")).toHaveTextContent("Não foi possível ler o arquivo. Tente de novo.");
    expect(screen.queryByTestId("botoes-da-janela")).not.toBeInTheDocument();
  });

  it("quando a API recusa, mostra o motivo e mantém o que foi preenchido", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(importarTransacoes).mockRejectedValue(erroDaApi(409, "A importação passa do limite."));
    const user = renderizar();
    await enviar(user, "Data;Descrição;Valor\n08/11/2026;Mercado Central;-10,00\n");
    await user.click(await screen.findByRole("button", { name: "Importar 1 transação" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("A importação passa do limite.");
    expect(linha("Mercado Central").getByLabelText("Categoria")).toHaveValue("2");
    expect(screen.getByRole("button", { name: "Importar 1 transação" })).toBeEnabled();
    expect(onImportou).not.toHaveBeenCalled();
  });

  it("enquanto importa, não aceita outro toque nem fecha com Esc", async () => {
    let terminar: (resultado: { importadas: number; repetidas: number }) => void = () => {};
    vi.mocked(importarTransacoes).mockReturnValue(new Promise((resolve) => (terminar = resolve)));
    const sucesso = vi.spyOn(toast, "success");
    const user = renderizar();
    await enviar(user, "Data;Descrição;Valor\n08/11/2026;Mercado Central;-10,00\n");
    await user.dblClick(await screen.findByRole("button", { name: "Importar 1 transação" }));

    expect(await screen.findByRole("button", { name: "Importando..." })).toBeDisabled();
    screen.getByRole("dialog").focus();
    await user.keyboard("{Escape}");
    expect(onFechar).not.toHaveBeenCalled();

    terminar({ importadas: 0, repetidas: 1 });
    await vi.waitFor(() => expect(onFechar).toHaveBeenCalled());
    expect(importarTransacoes).toHaveBeenCalledTimes(1);
    expect(sucesso).toHaveBeenCalledWith("0 transações importadas. 1 já estava importada.");
  });

  it("com o olhinho fechado, esconde o valor de cada linha", async () => {
    act(() => definirValoresVisiveis(false));
    await enviar(renderizar(), CONTA);
    await screen.findByText("extrato.csv · 4 linhas");

    expect(screen.getByRole("dialog").textContent).not.toMatch(/6\.200|312,40|89,90|1\.045/);
    expect(screen.getAllByText(/R\$\s••••/).length).toBeGreaterThan(0);
    act(() => definirValoresVisiveis(true));
  });
});
