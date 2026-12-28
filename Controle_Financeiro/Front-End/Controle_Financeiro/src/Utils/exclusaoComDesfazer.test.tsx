import { act, render, screen } from "@testing-library/react";
import { Toaster } from "react-hot-toast";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { excluirTransacoes, excluirTransacoesAoSair } from "../Services/TransacaoService";

import { PRAZO_DESFAZER, enviarExclusaoPendente, excluirComDesfazer, temExclusaoPendente } from "./exclusaoComDesfazer";

vi.mock("../Services/TransacaoService", () => ({ excluirTransacoes: vi.fn(), excluirTransacoesAoSair: vi.fn() }));

beforeEach(() => {
  vi.useFakeTimers();
  vi.mocked(excluirTransacoes).mockResolvedValue(undefined as never);
  render(<Toaster />);
});

afterEach(async () => {
  await enviarExclusaoPendente();
  vi.useRealTimers();
  vi.clearAllMocks();
});

const callbacks = () => ({ aoDesfazer: vi.fn(), aoTerminar: vi.fn() });

describe("excluirComDesfazer", () => {
  it("mostra o aviso com Desfazer e só envia quando o prazo acaba", async () => {
    const { aoDesfazer, aoTerminar } = callbacks();
    act(() => excluirComDesfazer([7], { aoDesfazer, aoTerminar }));

    expect(screen.getByText("Transação excluída.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Desfazer" })).toBeInTheDocument();
    await act(() => vi.advanceTimersByTimeAsync(PRAZO_DESFAZER - 1));
    expect(excluirTransacoes).not.toHaveBeenCalled();

    await act(() => vi.advanceTimersByTimeAsync(1));
    expect(excluirTransacoes).toHaveBeenCalledWith([7]);
    expect(aoTerminar).toHaveBeenCalledWith(true);
    expect(aoDesfazer).not.toHaveBeenCalled();
    expect(temExclusaoPendente()).toBe(false);
  });

  it("Desfazer não envia nada", async () => {
    const { aoDesfazer, aoTerminar } = callbacks();
    act(() => excluirComDesfazer([1, 2], { aoDesfazer, aoTerminar }));
    expect(screen.getByText("2 transações excluídas.")).toBeInTheDocument();

    act(() => screen.getByRole("button", { name: "Desfazer" }).click());
    await act(() => vi.advanceTimersByTimeAsync(PRAZO_DESFAZER * 2));

    expect(aoDesfazer).toHaveBeenCalledOnce();
    expect(excluirTransacoes).not.toHaveBeenCalled();
    expect(aoTerminar).not.toHaveBeenCalled();
  });

  it("avisa e devolve a transação quando a API recusa", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(excluirTransacoes).mockRejectedValue(new Error("falhou"));
    const { aoDesfazer, aoTerminar } = callbacks();
    act(() => excluirComDesfazer([3], { aoDesfazer, aoTerminar }));

    await act(() => vi.advanceTimersByTimeAsync(PRAZO_DESFAZER));

    expect(aoTerminar).toHaveBeenCalledWith(false);
    expect(screen.getByText(/Ela voltou para a lista\./)).toBeInTheDocument();
  });

  it("uma exclusão nova confirma a anterior na hora", async () => {
    const primeira = callbacks();
    const segunda = callbacks();
    act(() => excluirComDesfazer([1], primeira));
    await act(async () => excluirComDesfazer([2], segunda));

    expect(excluirTransacoes).toHaveBeenCalledTimes(1);
    expect(excluirTransacoes).toHaveBeenCalledWith([1]);
    expect(primeira.aoTerminar).toHaveBeenCalledWith(true);
    expect(temExclusaoPendente()).toBe(true);
  });

  it("fechar a página dentro do prazo envia a exclusão mesmo assim", () => {
    act(() => excluirComDesfazer([9], callbacks()));

    window.dispatchEvent(new Event("pagehide"));

    expect(excluirTransacoesAoSair).toHaveBeenCalledWith([9]);
    expect(temExclusaoPendente()).toBe(false);
  });
});
