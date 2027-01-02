import { useState } from "react";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ListaRecorrentes } from "./ListaRecorrentes";
import {
  atualizarRecorrencia,
  deletarRecorrencia,
  listarRecorrencias,
  pausarRecorrencia,
  retomarRecorrencia,
} from "../Services/RecorrenciaService";
import { Finalidade } from "../Types/Finalidade";
import type { RecorrenciaResponse } from "../Types/RecorrenciaResponse";
import { definirValoresVisiveis } from "../Utils/valoresVisiveis";
import { erroDaApi } from "../test/erroDaApi";
import { simularCelular } from "../test/tela";
import { enviarExclusaoPendente } from "../Utils/exclusaoComDesfazer";

vi.mock("../Services/RecorrenciaService", () => ({
  listarRecorrencias: vi.fn(),
  atualizarRecorrencia: vi.fn(),
  pausarRecorrencia: vi.fn(),
  retomarRecorrencia: vi.fn(),
  deletarRecorrencia: vi.fn(),
}));

const ALUGUEL: RecorrenciaResponse = {
  id: 1,
  descricao: "Aluguel",
  valor: 1800,
  tipo: 2,
  categoriaId: 2,
  categoriaDescricao: "Moradia",
  cartaoId: null,
  cartaoNome: null,
  diaDoMes: 10,
  proximaData: "2027-01-10",
  mesFinal: "2027-12-01",
  situacao: "ativa",
};
const STREAMING: RecorrenciaResponse = { ...ALUGUEL, id: 2, descricao: "Streaming", valor: 39.9, cartaoId: 10, cartaoNome: "Nubank", diaDoMes: 20, mesFinal: null, situacao: "pausada" };
const CURSO: RecorrenciaResponse = { ...ALUGUEL, id: 3, descricao: "Curso", proximaData: "2026-07-10", mesFinal: "2026-06-01", situacao: "encerrada" };

const onAlterou = vi.fn();

function Tela() {
  const [versao, setVersao] = useState(1);
  return (
    <ListaRecorrentes
      categorias={[
        { id: 1, descricao: "Salário", finalidade: Finalidade.Receita },
        { id: 2, descricao: "Moradia", finalidade: Finalidade.Despesa },
        { id: 3, descricao: "Lazer", finalidade: Finalidade.Despesa },
      ]}
      cartoes={[{ id: 10, nome: "Nubank", imagem: "", diaFechamento: 10, diaVencimento: 17 }]}
      versao={versao}
      onAlterou={async () => {
        onAlterou();
        setVersao((v) => v + 1);
      }}
    />
  );
}

const item = (nome: string) => screen.findByRole("listitem", { name: nome });

beforeEach(() => {
  vi.mocked(listarRecorrencias).mockResolvedValue([ALUGUEL, STREAMING, CURSO]);
  for (const acao of [pausarRecorrencia, retomarRecorrencia, deletarRecorrencia]) vi.mocked(acao).mockResolvedValue(undefined);
  vi.mocked(atualizarRecorrencia).mockResolvedValue(ALUGUEL);
});

afterEach(() => {
  act(() => definirValoresVisiveis(true));
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

describe("ListaRecorrentes", () => {
  it("mostra dia, próxima data, fim, cartão e situação, com as ações de cada uma", async () => {
    render(<Tela />);

    const aluguel = await item("Aluguel");
    expect(aluguel).toHaveTextContent("Despesa · Todo dia 10 · próxima em 10/01/2027 · até dezembro de 2027");
    expect(aluguel).toHaveTextContent("Ativa");
    // Uma linha por item, sem caixa em volta.
    expect(aluguel.className).not.toMatch(/rounded|border|bg-/);
    expect(aluguel.parentElement).toHaveClass("divide-y", "divide-borda");
    expect(aluguel).toHaveTextContent(/− R\$\s1\.800,00/);
    expect(within(aluguel).getAllByRole("button").map((b) => b.textContent)).toEqual(["Editar", "Pausar", "Excluir"]);

    const streaming = await item("Streaming");
    expect(streaming).toHaveTextContent("Pausada");
    expect(streaming).toHaveTextContent("Todo dia 20 · Nubank");
    expect(streaming).not.toHaveTextContent("próxima");
    expect(within(streaming).getAllByRole("button").map((b) => b.textContent)).toEqual(["Editar", "Retomar", "Excluir"]);

    const curso = await item("Curso");
    expect(curso).toHaveTextContent("Encerrada");
    expect(within(curso).getAllByRole("button").map((b) => b.textContent)).toEqual(["Editar", "Excluir"]);
  });

  it("os valores seguem o olhinho", async () => {
    render(<Tela />);
    const aluguel = await item("Aluguel");

    act(() => definirValoresVisiveis(false));

    expect(aluguel).toHaveTextContent("− R$ ••••");
    expect(aluguel).not.toHaveTextContent("1.800");
  });

  it("pausar e retomar chamam a API e recarregam a lista", async () => {
    const user = userEvent.setup();
    render(<Tela />);

    await user.click(within(await item("Aluguel")).getByRole("button", { name: "Pausar" }));
    expect(pausarRecorrencia).toHaveBeenCalledWith(1);
    await vi.waitFor(() => expect(listarRecorrencias).toHaveBeenCalledTimes(2));

    await user.click(within(await item("Streaming")).getByRole("button", { name: "Retomar" }));
    expect(retomarRecorrencia).toHaveBeenCalledWith(2);
    await vi.waitFor(() => expect(onAlterou).toHaveBeenCalledTimes(2));
  });

  it("excluir avisa que as transações ficam e só exclui com a confirmação", async () => {
    const user = userEvent.setup();
    render(<Tela />);
    const excluir = within(await item("Aluguel")).getByRole("button", { name: "Excluir" });

    await user.click(excluir);
    const janela = screen.getByRole("dialog", { name: 'Excluir a repetição de "Aluguel"?' });
    expect(janela).toHaveTextContent("As transações que já entraram continuam na lista.");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(deletarRecorrencia).not.toHaveBeenCalled();

    await user.click(excluir);
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Excluir" }));
    await vi.waitFor(() => expect(screen.queryByText("Aluguel")).not.toBeInTheDocument());
    expect(deletarRecorrencia).not.toHaveBeenCalled();
    await act(() => enviarExclusaoPendente());
    expect(deletarRecorrencia).toHaveBeenCalledWith(1);
  });

  it("Enter num campo da edição salva uma vez só", async () => {
    vi.mocked(atualizarRecorrencia).mockReturnValue(new Promise(() => {}) as never);
    const user = userEvent.setup();
    render(<Tela />);
    await user.click(within(await item("Aluguel")).getByRole("button", { name: "Editar" }));

    await user.type(screen.getByLabelText("Valor por mês"), "{Enter}{Enter}");
    expect(atualizarRecorrencia).toHaveBeenCalledTimes(1);
  });

  it("editar manda os campos e fecha", async () => {
    const user = userEvent.setup();
    render(<Tela />);
    await user.click(within(await item("Aluguel")).getByRole("button", { name: "Editar" }));
    const modal = within(screen.getByRole("dialog", { name: "Editar repetição" }));

    expect(modal.getByLabelText("Valor por mês")).toHaveValue("R$ 1.800,00");
    expect(modal.queryByRole("option", { name: "Salário" })).not.toBeInTheDocument();
    await user.clear(modal.getByLabelText("Valor por mês"));
    await user.type(modal.getByLabelText("Valor por mês"), "195000");
    await user.selectOptions(modal.getByLabelText("Dia do mês"), "15");
    await user.selectOptions(modal.getByLabelText("Repetir até (opcional)"), "");
    await user.selectOptions(modal.getByLabelText("Cartão de crédito"), "10");
    await user.click(modal.getByRole("button", { name: "Salvar" }));

    expect(atualizarRecorrencia).toHaveBeenCalledWith(1, {
      descricao: "Aluguel",
      valor: 1950,
      categoriaId: 2,
      cartaoId: 10,
      diaDoMes: 15,
      mesFinal: null,
    });
    await vi.waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(onAlterou).toHaveBeenCalledTimes(1);
  });

  it("editar uma encerrada mantém o mês final que já passou, e o Esc fecha sem salvar", async () => {
    const user = userEvent.setup();
    render(<Tela />);
    await user.click(within(await item("Curso")).getByRole("button", { name: "Editar" }));

    expect(screen.getByLabelText("Repetir até (opcional)")).toHaveValue("2026-06-01");
    await user.keyboard("{Escape}");

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(atualizarRecorrencia).not.toHaveBeenCalled();
  });

  it("quando a API recusa a edição, mostra o motivo e continua aberto", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(atualizarRecorrencia).mockRejectedValue(erroDaApi(400, "O mês final não pode ser antes do primeiro lançamento."));
    const user = userEvent.setup();
    render(<Tela />);
    await user.click(within(await item("Aluguel")).getByRole("button", { name: "Editar" }));
    await user.click(screen.getByRole("button", { name: "Salvar" }));

    await vi.waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("O mês final não pode ser antes do primeiro lançamento."));
    expect(screen.getByRole("dialog", { name: "Editar repetição" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Salvar" })).toBeEnabled();
  });

  it("vazia, explica como criar", async () => {
    vi.mocked(listarRecorrencias).mockResolvedValue([]);
    render(<Tela />);

    expect(await screen.findByText("Nenhuma transação se repete todo mês")).toBeInTheDocument();
    expect(screen.getByText(/toque em "\+ Nova transação" e ligue "Repetir todo mês"/)).toBeInTheDocument();
  });

  it("vazia no celular, fala do + do menu de baixo", async () => {
    simularCelular();
    vi.mocked(listarRecorrencias).mockResolvedValue([]);
    render(<Tela />);

    expect(await screen.findByText(/toque em "\+" e ligue "Repetir todo mês"/)).toBeInTheDocument();
    vi.unstubAllGlobals();
  });

  it("se a lista não carrega, avisa em vez de dizer que está vazia", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(listarRecorrencias).mockRejectedValue(new Error("falhou"));
    render(<Tela />);

    expect(await screen.findByText("Não foi possível carregar as transações que se repetem.")).toBeInTheDocument();
    expect(screen.queryByText("Nenhuma transação se repete todo mês")).not.toBeInTheDocument();
  });

  it("se a lista não carrega, Tentar de novo busca outra vez", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(listarRecorrencias).mockRejectedValueOnce(new Error("rede"));
    render(<Tela />);
    expect(await screen.findByRole("alert")).toHaveTextContent(/Não foi possível carregar/);

    await userEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(await item("Aluguel")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
