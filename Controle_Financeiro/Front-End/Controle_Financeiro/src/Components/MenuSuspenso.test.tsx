import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

import { MenuSuspenso } from "./MenuSuspenso";

function renderizar(onAbrir = vi.fn()) {
  render(
    <MemoryRouter>
      <MenuSuspenso
        rotulo="Mais ações"
        classeDoBotao=""
        itens={[{ rotulo: "Baixar", onAbrir }, { rotulo: "Imposto", para: "/imposto-de-renda" }, { rotulo: "Desligado" }]}
      >
        ⋯
      </MenuSuspenso>
      <button type="button">Depois</button>
    </MemoryRouter>,
  );
  return { botao: screen.getByRole("button", { name: "Mais ações" }), onAbrir };
}

describe("MenuSuspenso", () => {
  it("abre, faz a ação escolhida e fecha", async () => {
    const { botao, onAbrir } = renderizar();
    expect(botao).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(botao);
    expect(botao).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: "Imposto" })).toHaveAttribute("href", "/imposto-de-renda");
    expect(screen.getByRole("button", { name: "Desligado" })).toBeDisabled();

    await userEvent.click(screen.getByRole("button", { name: "Baixar" }));
    expect(onAbrir).toHaveBeenCalledOnce();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
    expect(botao).toHaveFocus();
  });

  it("fecha com Esc, devolvendo o foco ao botão, e com um clique fora", async () => {
    const { botao } = renderizar();
    await userEvent.click(botao);
    await userEvent.tab();
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
    expect(botao).toHaveFocus();

    await userEvent.click(botao);
    await userEvent.click(document.body);
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });

  it("fecha quando o Tab sai da lista", async () => {
    const { botao } = renderizar();
    await userEvent.click(botao);
    await userEvent.tab();
    await userEvent.tab();
    expect(screen.getByRole("list")).toBeInTheDocument();
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "Depois" })).toHaveFocus();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });
});
