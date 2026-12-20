import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import Transacao from "./Transacao";
import { listarTransacoes } from "../Services/TransacaoService";
import { listarComprasParceladas } from "../Services/CompraParceladaService";
import { consultarCategoria } from "../Services/CategoriaService";
import { consultarCartoes } from "../Services/CartaoService";
import { getUsuarioLogado } from "../Services/UsuarioService";
import type { TransacaoResponse } from "../Types/TransacaoResponse";
import { Finalidade } from "../Types/Finalidade";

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
  vi.mocked(getUsuarioLogado).mockResolvedValue({ id: 1, nome: "Cauã", idade: 30, email: "teste@exemplo.com" });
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
        <Transacao />
      </MemoryRouter>,
    );

    expect(await valorNaLista("Salário")).toHaveClass("text-receita");
    expect(await valorNaLista("Mercado")).toHaveClass("text-despesa");
    expect(await valorNaLista("Tesouro Direto")).toHaveClass("text-investimento");
  });
});
