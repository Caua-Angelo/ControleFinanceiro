import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { GestaoTransacoes } from "../Components/GestaoTransacoes";
import { listarTransacoes } from "../Services/TransacaoService";
import { listarComprasParceladas } from "../Services/CompraParceladaService";
import { consultarCategoria } from "../Services/CategoriaService";
import { consultarCartoes } from "../Services/CartaoService";
import { getUsuarioLogado } from "../Services/UsuarioService";
import type { TransacaoResponse } from "../Types/TransacaoResponse";
import { Finalidade } from "../Types/Finalidade";

vi.mock("../Services/OrcamentoService", () => ({ listarOrcamentos: vi.fn().mockResolvedValue([]), definirOrcamentos: vi.fn() }));
vi.mock("../Services/MetaService", () => ({ listarMetas: vi.fn().mockResolvedValue([]) }));
vi.mock("../Services/TransacaoService", () => ({
  listarTransacoes: vi.fn(),
  criarTransacao: vi.fn(),
  deletarTransacao: vi.fn(),
  alterarTransacao: vi.fn(),
}));
vi.mock("../Services/CompraParceladaService", () => ({
  listarComprasParceladas: vi.fn(),
  criarCompraParcelada: vi.fn(),
  atualizarCompraParcelada: vi.fn(),
  deletarCompraParcelada: vi.fn(),
  marcarParcelaComoPaga: vi.fn(),
  reabrirParcela: vi.fn(),
}));
vi.mock("../Services/CategoriaService", () => ({ consultarCategoria: vi.fn() }));
vi.mock("../Services/CartaoService", () => ({ consultarCartoes: vi.fn() }));
vi.mock("../Services/UsuarioService", () => ({ getUsuarioLogado: vi.fn() }));

function transacao(id: number, descricao: string, tipo: number, finalidadeCategoria: Finalidade): TransacaoResponse {
  return {
    id,
    descricao,
    valor: 100 * id,
    tipo,
    data: `2026-12-0${id}T00:00:00`,
    usuarioId: 1,
    usuarioNome: "Cauã",
    categoriaId: id,
    categoriaDescricao: "Categoria",
    finalidadeCategoria,
  };
}

beforeEach(() => {
  vi.mocked(listarTransacoes).mockResolvedValue([
    transacao(1, "Salário", 1, Finalidade.Receita),
    transacao(2, "Mercado", 2, Finalidade.Despesa),
    transacao(3, "Tesouro Direto", 3, Finalidade.Investimento),
  ]);
  vi.mocked(listarComprasParceladas).mockResolvedValue([]);
  vi.mocked(consultarCategoria).mockResolvedValue([]);
  vi.mocked(consultarCartoes).mockResolvedValue([]);
  vi.mocked(getUsuarioLogado).mockResolvedValue({ id: 1, nome: "Cauã", dataNascimento: "1996-01-01", email: "teste@exemplo.com", emailConfirmado: true });
});

afterEach(() => {
  vi.clearAllMocks();
});

async function valorNaLista(descricao: string) {
  const [celula] = await screen.findAllByText(descricao);
  const linha = celula.parentElement as HTMLElement;
  return Array.from(linha.querySelectorAll("div, span")).find((el) => /R\$/.test(el.textContent ?? "") && el.children.length === 0) as HTMLElement;
}

describe("Transações: cores da paleta Octapod", () => {
  it("mostra receita em verde, despesa em vermelho e investimento em azul na lista", async () => {
    render(
      <MemoryRouter>
        <GestaoTransacoes mes="todos" tipo="todos" lista="todos" onLista={vi.fn()} />
      </MemoryRouter>,
    );

    expect(await valorNaLista("Salário")).toHaveClass("text-receita");
    expect(await valorNaLista("Mercado")).toHaveClass("text-despesa");
    expect(await valorNaLista("Tesouro Direto")).toHaveClass("text-investimento");
  });
});

describe("Transações: layout dos cards", () => {
  const nomeLongo = "Cartão Itaú Personnalité Visa Infinite";

  function renderizar() {
    render(
      <MemoryRouter>
        <GestaoTransacoes mes="todos" tipo="todos" lista="todos" onLista={vi.fn()} />
      </MemoryRouter>,
    );
  }

  it("mostra a lista com título de nível 2 e abre o cadastro num modal pelo + Nova transação", async () => {
    renderizar();

    expect(await screen.findByRole("heading", { level: 2, name: "Transações" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { level: 2, name: "Adicionar transação" })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "+ Nova transação" }));
    const modal = screen.getByRole("dialog", { name: "Nova transação" });
    expect(within(modal).getByRole("heading", { level: 2, name: "Adicionar transação" })).toBeInTheDocument();
  });

  it("diferencia o formulário (faixa roxa no topo) da lista, os dois com selo de ícone", async () => {
    renderizar();

    const lista = (await screen.findByRole("heading", { level: 2, name: "Transações" })).closest("section");
    await userEvent.click(screen.getByRole("button", { name: "+ Nova transação" }));
    const adicionar = screen.getByRole("heading", { level: 2, name: "Adicionar transação" }).closest("section");
    expect(adicionar).toHaveAttribute("data-variante", "formulario");
    expect(lista).toHaveAttribute("data-variante", "clara");
    expect(within(adicionar as HTMLElement).getByTestId("selo-card")).toBeInTheDocument();
    expect(within(lista as HTMLElement).getByTestId("selo-card")).toBeInTheDocument();
  });

  it("corta o nome longo do cartão com reticências e mostra o nome completo ao passar o mouse", async () => {
    vi.mocked(consultarCartoes).mockResolvedValue([{ id: 11, nome: nomeLongo, imagem: "", diaFechamento: 25, diaVencimento: 5 }]);
    vi.mocked(listarTransacoes).mockResolvedValue([{ ...transacao(2, "Cinema", 2, Finalidade.Despesa), cartaoId: 11 } as TransacaoResponse]);
    renderizar();

    const celula = await screen.findByTestId("celula-cartao");
    await vi.waitFor(() => expect(celula).toHaveTextContent(nomeLongo));
    expect(celula).toHaveClass("truncate");
    expect(celula).toHaveAttribute("title", `Cartão: ${nomeLongo}`);
  });

  it("usa botões com contorno nas ações da lista e mantém Editar compra desabilitado com parcela paga", async () => {
    vi.mocked(listarComprasParceladas).mockResolvedValue([
      {
        id: 1,
        descricao: "Notebook",
        valorTotal: 300,
        quantidadeParcelas: 2,
        dataCompra: "2026-11-05T00:00:00",
        cartaoId: 11,
        categoriaId: 2,
        parcelas: [
          { id: 1, numero: 1, valor: 150, dataVencimento: "2026-12-10T00:00:00", paga: true },
          { id: 2, numero: 2, valor: 150, dataVencimento: "2027-01-10T00:00:00", paga: false },
        ],
      },
    ]);
    renderizar();

    const [editar] = await screen.findAllByRole("button", { name: "Editar" });
    const [excluir] = screen.getAllByRole("button", { name: "Excluir" });
    expect(editar).toHaveClass("border-tinta", "bg-superficie");
    expect(excluir).toHaveClass("border-despesa!");

    const editarCompra = await screen.findByRole("button", { name: "Editar compra" });
    expect(editarCompra).toBeDisabled();
    expect(screen.getByRole("button", { name: "Excluir compra" })).toBeEnabled();
    // As parcelas já aparecem no carnê, sem precisar abrir.
    expect(screen.queryByRole("button", { name: "Ver parcelas" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Pagar parcela 2 de 2" })).toBeInTheDocument();
  });
});
