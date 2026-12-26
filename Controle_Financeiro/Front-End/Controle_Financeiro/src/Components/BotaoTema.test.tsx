import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";

import { CHAVE_TEMA } from "../Utils/tema";
import { salvarTema } from "../Services/UsuarioService";
import { BotaoTema } from "./BotaoTema";

vi.mock("../Services/UsuarioService", () => ({ getUsuarioLogado: vi.fn(), salvarTema: vi.fn().mockResolvedValue(undefined) }));

it("troca o modo da página, guarda a escolha no navegador e na conta e diz o que o próximo clique faz", async () => {
  render(<BotaoTema />);

  await userEvent.click(screen.getByRole("button", { name: "Usar modo escuro" }));
  expect(document.documentElement).toHaveAttribute("data-tema", "escuro");
  expect(localStorage.getItem(CHAVE_TEMA)).toBe("escuro");
  expect(salvarTema).toHaveBeenLastCalledWith("escuro");

  const botao = screen.getByRole("button", { name: "Usar modo claro" });
  expect(botao).toHaveAttribute("title", "Usar modo claro");
  expect(botao).toHaveClass("alvo-toque");
  await userEvent.click(botao);
  expect(document.documentElement).toHaveAttribute("data-tema", "claro");
  expect(localStorage.getItem(CHAVE_TEMA)).toBe("claro");
  expect(salvarTema).toHaveBeenLastCalledWith("claro");
});
