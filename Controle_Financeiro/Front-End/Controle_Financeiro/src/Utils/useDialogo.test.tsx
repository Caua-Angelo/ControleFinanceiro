import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useDialogo } from "./useDialogo";

const onFechar = vi.fn();

function Tela({ aberto, ocupado }: { aberto?: boolean; ocupado?: boolean }) {
  const { dialogo } = useDialogo({ onFechar, aberto, ocupado });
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

function Janela({ nome, onFechar: fecharJanela, alterado, children }: { nome: string; onFechar: () => void; alterado?: boolean; children?: React.ReactNode }) {
  const { dialogo, fechar, confirmacao } = useDialogo({ onFechar: fecharJanela, alterado });
  return (
    <div ref={dialogo} role="dialog" aria-label={nome} tabIndex={-1} data-testid={`fundo-${nome}`}>
      <div>
        <button>Primeiro de {nome}</button>
        <button onClick={fechar}>Fechar {nome}</button>
      </div>
      {children}
      {confirmacao}
    </div>
  );
}

function Pilha({ alterado }: { alterado?: boolean }) {
  const [abertas, setAbertas] = useState(0);
  return (
    <>
      <button onClick={() => setAbertas(1)}>Abrir</button>
      {abertas >= 1 && (
        <Janela nome="meta" alterado={alterado} onFechar={() => setAbertas(0)}>
          <button onClick={() => setAbertas(2)}>Excluir</button>
          {abertas === 2 && <Janela nome="confirmação" onFechar={() => setAbertas(1)} />}
        </Janela>
      )}
    </>
  );
}

describe("useDialogo: comportamento de toda janela", () => {
  it("o foco volta para quem abriu, e a página atrás não rola enquanto está aberta", async () => {
    render(<Pilha />);
    await userEvent.click(screen.getByRole("button", { name: "Abrir" }));
    expect(document.body.style.overflow).toBe("hidden");

    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Abrir" })).toHaveFocus();
    expect(document.body.style.overflow).toBe("");
  });

  it("o Tab dá a volta dentro da janela", async () => {
    render(<Pilha />);
    await userEvent.click(screen.getByRole("button", { name: "Abrir" }));
    screen.getByRole("button", { name: "Excluir" }).focus();

    await userEvent.tab();
    expect(screen.getByRole("button", { name: "Primeiro de meta" })).toHaveFocus();
    await userEvent.tab({ shift: true });
    expect(screen.getByRole("button", { name: "Excluir" })).toHaveFocus();
  });

  it("clique no fundo fecha, e clique dentro não", async () => {
    render(<Pilha />);
    await userEvent.click(screen.getByRole("button", { name: "Abrir" }));
    await userEvent.click(screen.getByRole("button", { name: "Primeiro de meta" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await userEvent.pointer({ keys: "[MouseLeft]", target: screen.getByTestId("fundo-meta") });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("com uma janela em cima de outra, o Esc fecha só a de cima", async () => {
    render(<Pilha />);
    await userEvent.click(screen.getByRole("button", { name: "Abrir" }));
    await userEvent.click(screen.getByRole("button", { name: "Excluir" }));

    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog", { name: "confirmação" })).not.toBeInTheDocument();
    expect(screen.getByRole("dialog", { name: "meta" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Excluir" })).toHaveFocus();
    expect(document.body.style.overflow).toBe("hidden");
  });

  it("com algo alterado, pergunta antes de fechar; Continuar editando mantém, Descartar fecha", async () => {
    render(<Pilha alterado />);
    await userEvent.click(screen.getByRole("button", { name: "Abrir" }));

    await userEvent.keyboard("{Escape}");
    expect(screen.getByRole("alertdialog", { name: "Descartar o que você digitou?" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Continuar editando" })).toHaveFocus();
    await userEvent.click(screen.getByRole("button", { name: "Continuar editando" }));
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(screen.getByRole("dialog", { name: "meta" })).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Fechar meta" }));
    await userEvent.click(screen.getByRole("button", { name: "Descartar" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Abrir" })).toHaveFocus();
  });
});
