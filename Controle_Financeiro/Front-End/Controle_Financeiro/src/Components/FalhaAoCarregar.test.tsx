import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";

import { FalhaAoCarregar } from "./FalhaAoCarregar";

it("diz o que falhou e espera a nova tentativa, sem repetir o pedido nem perder o foco", async () => {
  let terminar!: () => void;
  const onTentar = vi.fn(() => new Promise<void>((resolve) => (terminar = resolve)));
  render(<FalhaAoCarregar mensagem="Não foi possível carregar os cartões." onTentar={onTentar} />);
  expect(screen.getByRole("alert")).toHaveTextContent("Não foi possível carregar os cartões.");

  await userEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));
  const tentando = screen.getByRole("button", { name: "Tentando..." });
  expect(tentando).toHaveFocus();
  expect(tentando).toHaveAttribute("aria-disabled", "true");
  await userEvent.click(tentando);
  expect(onTentar).toHaveBeenCalledOnce();

  await act(async () => terminar());
  expect(screen.getByRole("button", { name: "Tentar de novo" })).toHaveFocus();
});
