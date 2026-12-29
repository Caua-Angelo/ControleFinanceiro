import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import toast from "react-hot-toast";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ModalEditarLancamento, type LancamentoEmEdicao } from "./ModalEditarLancamento";
import { atualizarCompraParcelada, criarCompraParcelada } from "../Services/CompraParceladaService";
import { alterarTransacao, deletarTransacao } from "../Services/TransacaoService";
import { Finalidade } from "../Types/Finalidade";

vi.mock("../Services/TransacaoService", () => ({ alterarTransacao: vi.fn(), deletarTransacao: vi.fn() }));
vi.mock("../Services/CompraParceladaService", () => ({ atualizarCompraParcelada: vi.fn(), criarCompraParcelada: vi.fn() }));

const categorias = [{ id: 2, descricao: "Mercado", finalidade: Finalidade.Despesa }];
const cartoes = [{ id: 10, nome: "Nubank", imagem: "", diaFechamento: 10, diaVencimento: 17 }];

const MERCADO: LancamentoEmEdicao = {
  transacao: {
    id: 7,
    descricao: "Supermercado",
    valor: 1234.5,
    tipo: 2,
    data: "2026-11-09T00:00:00",
    usuarioId: 1,
    usuarioNome: "Cauã",
    categoriaId: 2,
    categoriaDescricao: "Mercado",
    finalidadeCategoria: Finalidade.Despesa,
  },
};
const NOTEBOOK: LancamentoEmEdicao = {
  compra: {
    id: 3,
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
  },
};

const onFechar = vi.fn();
const onAlterou = vi.fn().mockResolvedValue(undefined);
const abrir = (lancamento: LancamentoEmEdicao) =>
  render(<ModalEditarLancamento lancamento={lancamento} categorias={categorias} cartoes={cartoes} onFechar={onFechar} onAlterou={onAlterou} />);

afterEach(() => vi.clearAllMocks());

describe("ModalEditarLancamento", () => {
  it("abre com os dados da transação e salva com Enter", async () => {
    vi.mocked(alterarTransacao).mockResolvedValue(undefined as never);
    abrir(MERCADO);
    const valor = screen.getByLabelText("Valor");
    expect(valor).toHaveValue("R$ 1.234,50");

    await userEvent.clear(valor);
    await userEvent.type(valor, "8000{Enter}");

    await vi.waitFor(() => expect(onFechar).toHaveBeenCalledTimes(1));
    expect(alterarTransacao).toHaveBeenCalledWith(7, { descricao: "Supermercado", valor: 80, tipo: 2, categoriaId: 2, data: "2026-11-09", cartaoId: null });
    expect(onAlterou).toHaveBeenCalledTimes(1);
  });

  it("outro Enter enquanto salva não envia de novo", async () => {
    vi.mocked(atualizarCompraParcelada).mockReturnValue(new Promise(() => {}) as never);
    abrir(NOTEBOOK);
    await userEvent.type(screen.getByLabelText("Descrição"), " novo{Enter}{Enter}");
    expect(atualizarCompraParcelada).toHaveBeenCalledTimes(1);
    expect(atualizarCompraParcelada).toHaveBeenCalledWith(3, expect.objectContaining({ descricao: "Notebook novo", quantidadeParcelas: 2, cartaoId: 10 }));
  });

  it("Enter com a categoria faltando marca o campo, leva o foco a ele e não salva", async () => {
    const erro = vi.spyOn(toast, "error");
    abrir(MERCADO);
    await userEvent.selectOptions(screen.getByLabelText("Categoria"), "");
    await userEvent.type(screen.getByLabelText("Valor"), "{Enter}");
    expect(screen.getByLabelText("Categoria")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Categoria")).toHaveAccessibleDescription("Escolha a categoria.");
    expect(screen.getByLabelText("Categoria")).toHaveFocus();
    expect(erro).not.toHaveBeenCalled();
    expect(alterarTransacao).not.toHaveBeenCalled();
  });

  it("sem nada mudado, Esc e clique fora fecham sem perguntar", async () => {
    const { unmount } = abrir(MERCADO);
    await userEvent.keyboard("{Escape}");
    expect(onFechar).toHaveBeenCalledTimes(1);
    unmount();

    abrir(MERCADO);
    await userEvent.pointer({ keys: "[MouseLeft]", target: screen.getByRole("dialog", { name: "Editar transação" }) });
    expect(onFechar).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  });

  it("com a descrição mudada, pergunta antes de descartar", async () => {
    abrir(MERCADO);
    await userEvent.type(screen.getByLabelText("Descrição"), " do mês");
    await userEvent.keyboard("{Escape}");

    const pergunta = screen.getByRole("alertdialog", { name: "Descartar o que você digitou?" });
    expect(screen.getByRole("button", { name: "Continuar editando" })).toHaveFocus();
    expect(onFechar).not.toHaveBeenCalled();

    // O Esc na pergunta só fecha a pergunta.
    await userEvent.keyboard("{Escape}");
    expect(pergunta).not.toBeInTheDocument();
    expect(onFechar).not.toHaveBeenCalled();
    expect(screen.getByLabelText("Descrição")).toHaveValue("Supermercado do mês");

    await userEvent.click(screen.getByRole("button", { name: "Fechar edição" }));
    await userEvent.click(screen.getByRole("button", { name: "Descartar" }));
    expect(onFechar).toHaveBeenCalledTimes(1);
    expect(alterarTransacao).not.toHaveBeenCalled();
  });

  it("o Tab não sai da janela", async () => {
    abrir(MERCADO);
    screen.getByRole("button", { name: "Cancelar" }).focus();
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "Fechar edição" })).toHaveFocus();
    await userEvent.tab({ shift: true });
    expect(screen.getByRole("button", { name: "Cancelar" })).toHaveFocus();
  });

  it("se a API falhar, continua aberta com o que foi digitado", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(alterarTransacao).mockRejectedValue(new Error("sem rede"));
    abrir(MERCADO);
    await userEvent.type(screen.getByLabelText("Descrição"), "!{Enter}");
    await vi.waitFor(() => expect(screen.getByRole("button", { name: "Salvar" })).toBeEnabled());
    expect(screen.getByLabelText("Descrição")).toHaveValue("Supermercado!");
    expect(onFechar).not.toHaveBeenCalled();
    expect(criarCompraParcelada).not.toHaveBeenCalled();
    expect(deletarTransacao).not.toHaveBeenCalled();
  });

  it("com parcela paga, só a descrição e a categoria mudam, e explica por quê", async () => {
    vi.mocked(atualizarCompraParcelada).mockResolvedValue(undefined as never);
    const compra = NOTEBOOK.compra!;
    abrir({ compra: { ...compra, parcelas: compra.parcelas.map((parcela, i) => ({ ...parcela, paga: i === 0 })) } });

    for (const campo of ["Valor total", "Data da compra", "Quantidade de parcelas", "Cartão de crédito"]) {
      expect(screen.getByLabelText(campo)).toBeDisabled();
      expect(screen.getByLabelText(campo)).toHaveAccessibleDescription(/já tem parcela paga/);
    }
    await userEvent.clear(screen.getByLabelText("Descrição"));
    await userEvent.type(screen.getByLabelText("Descrição"), "Notebook do trabalho{Enter}");

    await vi.waitFor(() => expect(onFechar).toHaveBeenCalled());
    expect(atualizarCompraParcelada).toHaveBeenCalledWith(3, {
      descricao: "Notebook do trabalho",
      valorTotal: 300,
      quantidadeParcelas: 2,
      dataCompra: "2026-10-05",
      cartaoId: 10,
      categoriaId: 2,
    });
  });

  it("sem parcela paga, nada fica travado", () => {
    abrir(NOTEBOOK);
    expect(screen.getByLabelText("Valor total")).toBeEnabled();
    expect(screen.queryByText(/já tem parcela paga/)).not.toBeInTheDocument();
  });
});

describe("ModalEditarLancamento: dinheiro devolvido", () => {
  const caixa = () => screen.getByRole("switch", { name: "Dinheiro devolvido (estorno ou reembolso)" });

  it("marca uma despesa como devolução e tira as parcelas", async () => {
    vi.mocked(alterarTransacao).mockResolvedValue(undefined as never);
    abrir(MERCADO);
    await userEvent.click(screen.getByRole("button", { name: "Cartão de crédito" }));
    expect(screen.getByLabelText("Parcelas")).toBeInTheDocument();

    await userEvent.click(caixa());

    expect(screen.queryByLabelText("Parcelas")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Data em que o dinheiro voltou")).toHaveValue("2026-11-09");
    await userEvent.selectOptions(screen.getByLabelText("Cartão de crédito", { selector: "select" }), "10");
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    await vi.waitFor(() => expect(onFechar).toHaveBeenCalledTimes(1));
    expect(alterarTransacao).toHaveBeenCalledWith(7, { descricao: "Supermercado", valor: 1234.5, tipo: 2, categoriaId: 2, data: "2026-11-09", cartaoId: 10, devolucao: true });
  });

  it("abre marcada numa devolução, e desmarcar grava sem a marca", async () => {
    vi.mocked(alterarTransacao).mockResolvedValue(undefined as never);
    abrir({ transacao: { ...MERCADO.transacao!, devolucao: true } });
    expect(caixa()).toBeChecked();

    await userEvent.click(caixa());
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    await vi.waitFor(() => expect(alterarTransacao).toHaveBeenCalledTimes(1));
    expect(vi.mocked(alterarTransacao).mock.calls[0][1]).not.toHaveProperty("devolucao");
  });

  it("converte um reembolso antigo: receita de Reembolsos vira despesa com a devolução", async () => {
    vi.mocked(alterarTransacao).mockResolvedValue(undefined as never);
    const comReembolsos = [...categorias, { id: 9, descricao: "Reembolsos", finalidade: Finalidade.Receita }];
    render(
      <ModalEditarLancamento
        lancamento={{ transacao: { ...MERCADO.transacao!, descricao: "Reembolso consulta", valor: 200, tipo: 1, categoriaId: 9, categoriaDescricao: "Reembolsos", finalidadeCategoria: Finalidade.Receita } }}
        categorias={comReembolsos}
        cartoes={cartoes}
        onFechar={onFechar}
        onAlterou={onAlterou}
      />,
    );
    expect(screen.getByTestId("aviso-reembolso")).toBeInTheDocument();

    await userEvent.selectOptions(screen.getByLabelText("Tipo"), "2");
    await userEvent.click(screen.getByRole("button", { name: "Dinheiro / Débito / Pix" }));
    await userEvent.click(caixa());
    await userEvent.selectOptions(screen.getByLabelText("Categoria"), "2");
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    await vi.waitFor(() => expect(alterarTransacao).toHaveBeenCalledTimes(1));
    expect(alterarTransacao).toHaveBeenCalledWith(7, expect.objectContaining({ tipo: 2, categoriaId: 2, cartaoId: null, devolucao: true }));
  });
});

