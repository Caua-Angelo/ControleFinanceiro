import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { Informacao } from "./Informacao";

const TEXTO = "O preço atual comparado com o preço médio.";
const balao = () => screen.queryByRole("tooltip");
const botao = () => screen.getByRole("button", { name: "Sobre Variação" });

beforeEach(() => {
  render(<Informacao sobre="Variação">{TEXTO}</Informacao>);
});

describe("Informacao", () => {
  it("só mostra a explicação com o mouse em cima", () => {
    expect(balao()).not.toBeInTheDocument();
    fireEvent.pointerEnter(botao().parentElement!, { pointerType: "mouse" });
    expect(balao()).toHaveTextContent(TEXTO);
    fireEvent.pointerLeave(botao().parentElement!, { pointerType: "mouse" });
    expect(balao()).not.toBeInTheDocument();
  });

  it("abre pelo teclado, é lida com o botão e fecha no Esc", async () => {
    await userEvent.tab();
    expect(botao()).toHaveFocus();
    expect(botao()).toHaveAccessibleDescription(TEXTO);
    expect(balao()).toBeVisible();
    await userEvent.keyboard("{Escape}");
    expect(balao()).not.toBeInTheDocument();
  });

  it("numa janela, o Esc fecha só a explicação", async () => {
    const fecharJanela = vi.fn();
    document.addEventListener("keydown", fecharJanela);
    await userEvent.tab();
    await userEvent.keyboard("{Escape}");
    expect(fecharJanela).not.toHaveBeenCalledWith(expect.objectContaining({ key: "Escape" }));
    await userEvent.keyboard("{Escape}");
    expect(fecharJanela).toHaveBeenCalledWith(expect.objectContaining({ key: "Escape" }));
    document.removeEventListener("keydown", fecharJanela);
  });

  it("fecha ao rolar a tela, para não ficar longe do que explica", async () => {
    await userEvent.tab();
    fireEvent.scroll(window);
    expect(balao()).not.toBeInTheDocument();
  });

  it("no celular, abre no toque e fecha ao tocar fora", async () => {
    await userEvent.pointer({ keys: "[TouchA]", target: botao() });
    expect(balao()).toBeVisible();
    await userEvent.pointer({ keys: "[TouchA]", target: document.body });
    expect(balao()).not.toBeInTheDocument();
  });
});
