import { act, render, screen } from "@testing-library/react";
import { Toaster } from "react-hot-toast";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { PRAZO_DESFAZER, enviarExclusaoPendente, excluirComDesfazer, temExclusaoPendente } from "./exclusaoComDesfazer";

const enviar = vi.fn();
const aoSair = vi.fn();
const texto = "Meta excluída.";
const falha = "Não foi possível excluir a meta. Ela voltou para a lista.";

beforeEach(() => {
  vi.useFakeTimers();
  enviar.mockReset().mockResolvedValue(undefined);
  render(<Toaster />);
});

afterEach(async () => {
  await enviarExclusaoPendente();
  vi.useRealTimers();
  vi.clearAllMocks();
});

const pedido = () => ({ texto, falha, enviar, aoSair, aoDesfazer: vi.fn(), aoTerminar: vi.fn() });

describe("excluirComDesfazer", () => {
  it("mostra o aviso com Desfazer e só envia quando o prazo acaba", async () => {
    const exclusao = pedido();
    const { aoDesfazer, aoTerminar } = exclusao;
    act(() => excluirComDesfazer(exclusao));

    expect(screen.getByText(texto)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Desfazer" })).toBeInTheDocument();
    await act(() => vi.advanceTimersByTimeAsync(PRAZO_DESFAZER - 1));
    expect(enviar).not.toHaveBeenCalled();

    await act(() => vi.advanceTimersByTimeAsync(1));
    expect(enviar).toHaveBeenCalledOnce();
    expect(aoTerminar).toHaveBeenCalledWith(true);
    expect(aoDesfazer).not.toHaveBeenCalled();
    expect(temExclusaoPendente()).toBe(false);
  });

  it("Desfazer não envia nada", async () => {
    const exclusao = pedido();
    const { aoDesfazer, aoTerminar } = exclusao;
    act(() => excluirComDesfazer(exclusao));
    expect(screen.getByText(texto)).toBeInTheDocument();

    act(() => screen.getByRole("button", { name: "Desfazer" }).click());
    await act(() => vi.advanceTimersByTimeAsync(PRAZO_DESFAZER * 2));

    expect(aoDesfazer).toHaveBeenCalledOnce();
    expect(enviar).not.toHaveBeenCalled();
    expect(aoTerminar).not.toHaveBeenCalled();
  });

  it("avisa e devolve a transação quando a API recusa", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    enviar.mockRejectedValue(new Error("falhou"));
    const exclusao = pedido();
    const { aoTerminar } = exclusao;
    act(() => excluirComDesfazer(exclusao));

    await act(() => vi.advanceTimersByTimeAsync(PRAZO_DESFAZER));

    expect(aoTerminar).toHaveBeenCalledWith(false);
    expect(screen.getByText(falha)).toBeInTheDocument();
  });

  it("uma exclusão nova confirma a anterior na hora", async () => {
    const primeira = pedido();
    const segunda = { ...pedido(), enviar: vi.fn().mockResolvedValue(undefined) };
    act(() => excluirComDesfazer(primeira));
    await act(async () => excluirComDesfazer(segunda));

    expect(enviar).toHaveBeenCalledOnce();
    expect(segunda.enviar).not.toHaveBeenCalled();
    expect(primeira.aoTerminar).toHaveBeenCalledWith(true);
    expect(temExclusaoPendente()).toBe(true);
  });

  it("quem sai da tela só envia a exclusão que pediu", async () => {
    const dono = {};
    act(() => excluirComDesfazer({ ...pedido(), dono }));

    await act(() => enviarExclusaoPendente({}));
    expect(enviar).not.toHaveBeenCalled();
    await act(() => enviarExclusaoPendente(dono));
    expect(enviar).toHaveBeenCalledOnce();
  });

  it("fechar a página dentro do prazo envia a exclusão mesmo assim", () => {
    act(() => excluirComDesfazer(pedido()));

    window.dispatchEvent(new Event("pagehide"));

    expect(aoSair).toHaveBeenCalledOnce();
    expect(enviar).not.toHaveBeenCalled();
    expect(temExclusaoPendente()).toBe(false);
  });
});
