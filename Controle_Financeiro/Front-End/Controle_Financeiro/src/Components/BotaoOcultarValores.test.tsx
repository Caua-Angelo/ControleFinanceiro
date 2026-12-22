import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";

import { BotaoOcultarValores } from "./BotaoOcultarValores";
import { CHAVE_VALORES_VISIVEIS } from "../Utils/valoresVisiveis";

afterEach(() => localStorage.clear());

describe("BotaoOcultarValores", () => {
  it("começa com o olho aberto e o rótulo Esconder valores", () => {
    render(<BotaoOcultarValores />);
    const botao = screen.getByRole("button", { name: "Esconder valores" });
    expect(botao).toHaveAttribute("aria-pressed", "false");
    expect(botao).toHaveAttribute("title", "Esconder valores");
    expect(screen.queryByTestId("risco-olho")).not.toBeInTheDocument();
  });

  it("ao clicar, risca o olho, troca o rótulo e guarda a escolha", async () => {
    render(<BotaoOcultarValores />);
    await userEvent.click(screen.getByRole("button", { name: "Esconder valores" }));

    const botao = screen.getByRole("button", { name: "Mostrar valores" });
    expect(botao).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByTestId("risco-olho")).toBeInTheDocument();
    expect(localStorage.getItem(CHAVE_VALORES_VISIVEIS)).toBe("0");

    await userEvent.click(botao);
    expect(screen.getByRole("button", { name: "Esconder valores" })).toBeInTheDocument();
  });
});
