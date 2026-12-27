import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { CampoSenha } from "./CampoSenha";

it("mostra e esconde a senha pelo teclado, sem perder o texto nem enviar o formulário", async () => {
  const enviar = vi.fn((evento: { preventDefault: () => void }) => evento.preventDefault());
  render(
    <form onSubmit={enviar}>
      <label htmlFor="senha">Senha</label>
      <CampoSenha id="senha" autoComplete="current-password" />
    </form>,
  );
  const campo = screen.getByLabelText("Senha");
  expect(campo).toHaveAttribute("type", "password");

  await userEvent.type(campo, "segredo123");
  await userEvent.tab();
  expect(screen.getByRole("button", { name: "Mostrar senha" })).toHaveFocus();
  await userEvent.keyboard("{Enter}");

  expect(campo).toHaveAttribute("type", "text");
  expect(campo).toHaveValue("segredo123");

  fireEvent.click(screen.getByRole("button", { name: "Esconder senha" }));
  expect(campo).toHaveAttribute("type", "password");
  expect(enviar).not.toHaveBeenCalled();
});
