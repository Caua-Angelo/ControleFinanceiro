import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useDialogo } from "./useDialogo";

const onFechar = vi.fn();

function Tela({ aberto, ocupado }: { aberto?: boolean; ocupado?: boolean }) {
  const dialogo = useDialogo({ onFechar, aberto, ocupado });
  return (
    <>
      <button>Fora</button>
      {aberto !== false && <div ref={dialogo} role="dialog" aria-label="Janela" tabIndex={-1} />}
    </>
  );
}

describe("useDialogo", () => {
  beforeEach(() => onFechar.mockClear());

  it("leva o foco para o diálogo e fecha com Esc", async () => {
    render(<Tela />);
    expect(screen.getByRole("dialog")).toHaveFocus();

    await userEvent.keyboard("a{Escape}");
    expect(onFechar).toHaveBeenCalledTimes(1);
  });

  it("fecha com Esc mesmo se o foco saiu do diálogo", async () => {
    render(<Tela />);
    screen.getByRole("button", { name: "Fora" }).focus();

    await userEvent.keyboard("{Escape}");
    expect(onFechar).toHaveBeenCalledTimes(1);
  });

  it("não fecha com Esc enquanto está ocupado, e volta a fechar depois", async () => {
    const { rerender } = render(<Tela ocupado />);
    await userEvent.keyboard("{Escape}");
    expect(onFechar).not.toHaveBeenCalled();

    rerender(<Tela />);
    await userEvent.keyboard("{Escape}");
    expect(onFechar).toHaveBeenCalledTimes(1);
  });

  it("fechado não escuta o Esc; ao abrir, recebe o foco", async () => {
    const { rerender, unmount } = render(<Tela aberto={false} />);
    await userEvent.keyboard("{Escape}");
    expect(onFechar).not.toHaveBeenCalled();

    rerender(<Tela aberto />);
    expect(screen.getByRole("dialog")).toHaveFocus();

    unmount();
    await userEvent.keyboard("{Escape}");
    expect(onFechar).not.toHaveBeenCalled();
  });
});
