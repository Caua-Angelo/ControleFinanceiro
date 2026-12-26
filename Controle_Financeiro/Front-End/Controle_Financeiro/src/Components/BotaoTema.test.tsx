import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";

import { CHAVE_TEMA } from "../Utils/tema";
import { BotaoTema } from "./BotaoTema";

it("troca o modo da página, guarda a escolha e diz o que o próximo clique faz", async () => {
  render(<BotaoTema />);

  await userEvent.click(screen.getByRole("button", { name: "Usar modo escuro" }));
  expect(document.documentElement).toHaveAttribute("data-tema", "escuro");
  expect(localStorage.getItem(CHAVE_TEMA)).toBe("escuro");

  const botao = screen.getByRole("button", { name: "Usar modo claro" });
  expect(botao).toHaveAttribute("title", "Usar modo claro");
  expect(botao).toHaveClass("alvo-toque");
  await userEvent.click(botao);
  expect(document.documentElement).toHaveAttribute("data-tema", "claro");
  expect(localStorage.getItem(CHAVE_TEMA)).toBe("claro");
});
