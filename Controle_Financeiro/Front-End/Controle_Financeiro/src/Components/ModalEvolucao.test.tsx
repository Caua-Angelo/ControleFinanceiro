import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { ModalEvolucao } from "./ModalEvolucao";

function Tela({ comCaixinha = false, onFechar = vi.fn() }: { comCaixinha?: boolean; onFechar?: () => void }) {
  const [aberto, setAberto] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setAberto(true)}>
        Expandir gráfico de evolução
      </button>
      {aberto && (
        <ModalEvolucao
          onFechar={() => {
            onFechar();
            setAberto(false);
          }}
        >
          <button type="button">3m</button>
          <button type="button">Tudo</button>
          {comCaixinha && (
            <div role="dialog" aria-label="Novembro de 2026" data-testid="caixa-mes">
              Receitas
            </div>
          )}
        </ModalEvolucao>
      )}
    </>
  );
}

async function abrir(props: Parameters<typeof Tela>[0] = {}) {
  const user = userEvent.setup();
  render(<Tela {...props} />);
  await user.click(screen.getByRole("button", { name: "Expandir gráfico de evolução" }));
  return user;
}

describe("ModalEvolucao", () => {
  it("abre como diálogo modal, com o foco no X, ocupando a tela toda no celular", async () => {
    await abrir();

    const modal = screen.getByRole("dialog", { name: "Evolução financeira" });
    expect(modal).toHaveAttribute("aria-modal", "true");
    expect(modal).toHaveClass("min-h-full", "w-full", "sm:max-w-5xl");
    // Centraliza com margem automática e não com items-center: no celular deitado o painel é mais alto que a tela
    // e o items-center cortaria o topo (título e X) sem deixar rolar até ele.
    expect(modal).toHaveClass("sm:my-auto");
    expect(screen.getByTestId("fundo-modal-evolucao")).toHaveClass("items-start", "overflow-y-auto");
    expect(screen.getByTestId("fundo-modal-evolucao")).not.toHaveClass("sm:items-center");
    expect(screen.getByRole("button", { name: "Fechar gráfico expandido" })).toHaveFocus();
  });

  it("fecha pelo X e devolve o foco ao botão de expandir", async () => {
    const user = await abrir();

    await user.click(screen.getByRole("button", { name: "Fechar gráfico expandido" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Expandir gráfico de evolução" })).toHaveFocus();
  });

  it("fecha com Esc e com clique no fundo, mas não com clique dentro do painel", async () => {
    const user = await abrir();

    await user.click(screen.getByRole("button", { name: "Tudo" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Expandir gráfico de evolução" }));
    await user.click(screen.getByTestId("fundo-modal-evolucao"));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Expandir gráfico de evolução" })).toHaveFocus();
  });

  it("prende o foco: Tab no último volta ao primeiro e Shift+Tab no primeiro vai ao último", async () => {
    const user = await abrir();

    const fechar = screen.getByRole("button", { name: "Fechar gráfico expandido" });
    const tudo = screen.getByRole("button", { name: "Tudo" });
    tudo.focus();
    await user.tab();
    expect(fechar).toHaveFocus();
    await user.tab({ shift: true });
    expect(tudo).toHaveFocus();
  });

  it("com a caixinha do mês aberta, o Esc não fecha o modal", async () => {
    const onFechar = vi.fn();
    const user = await abrir({ comCaixinha: true, onFechar });

    await user.keyboard("{Escape}");

    expect(onFechar).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog", { name: "Evolução financeira" })).toBeInTheDocument();
  });
});
