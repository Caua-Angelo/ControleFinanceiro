import { act, render, renderHook, screen } from "@testing-library/react";
import { Toaster } from "react-hot-toast";
import { afterEach, describe, expect, it, vi } from "vitest";

import { enviarExclusaoPendente } from "./exclusaoComDesfazer";
import { semEscondidos, useExclusao } from "./useExclusao";

const LISTA = [{ id: 1 }, { id: 2 }, { id: 3 }];
const pedido = () => ({ texto: "Meta excluída.", falha: "Não foi possível excluir a meta. Ela voltou para a lista.", enviar: vi.fn().mockResolvedValue(undefined), aoSair: vi.fn(), depois: vi.fn() });

function usar() {
  render(<Toaster />);
  const { result, unmount } = renderHook(() => {
    const { escondidos, excluir } = useExclusao();
    return { lista: semEscondidos(LISTA, escondidos).map(({ id }) => id), excluir };
  });
  return { result, unmount };
}

afterEach(async () => {
  await act(() => enviarExclusaoPendente());
  vi.restoreAllMocks();
});

describe("useExclusao", () => {
  it("o item sai na hora e Desfazer o traz de volta no mesmo lugar, sem enviar", async () => {
    const exclusao = pedido();
    const { result } = usar();
    act(() => result.current.excluir([2], exclusao));
    expect(result.current.lista).toEqual([1, 3]);

    act(() => screen.getByRole("button", { name: "Desfazer" }).click());
    expect(result.current.lista).toEqual([1, 2, 3]);
    await act(() => enviarExclusaoPendente());
    expect(exclusao.enviar).not.toHaveBeenCalled();
  });

  it("depois de enviada, continua fora e a lista é buscada de novo", async () => {
    const exclusao = pedido();
    const { result } = usar();
    act(() => result.current.excluir([2], exclusao));
    await act(() => enviarExclusaoPendente());

    expect(exclusao.depois).toHaveBeenCalledOnce();
    expect(result.current.lista).toEqual([1, 3]);
  });

  it("se a API recusa, o item volta com o motivo", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const exclusao = { ...pedido(), enviar: vi.fn().mockRejectedValue(new Error("rede")) };
    const { result } = usar();
    act(() => result.current.excluir([2], exclusao));
    await act(() => enviarExclusaoPendente());

    expect(result.current.lista).toEqual([1, 2, 3]);
    expect(screen.getByText(exclusao.falha)).toBeInTheDocument();
    expect(exclusao.depois).not.toHaveBeenCalled();
  });

  it("sair da tela dentro do prazo envia a exclusão", () => {
    const exclusao = pedido();
    const { result, unmount } = usar();
    act(() => result.current.excluir([2], exclusao));
    unmount();
    expect(exclusao.enviar).toHaveBeenCalledOnce();
  });
});
