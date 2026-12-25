import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";

import { FiltroTipo } from "./FiltroTipo";

it("abre a lista com o tipo atual marcado e escolhe outro pelo teclado", async () => {
  const onTrocar = vi.fn();
  render(<FiltroTipo valor="todos" onTrocar={onTrocar} />);

  screen.getByRole("combobox", { name: "Tipo de lançamento" }).focus();
  await userEvent.keyboard("{Enter}");
  expect(screen.getAllByRole("option").map((opcao) => opcao.textContent)).toEqual(["Todos os tipos", "Receitas", "Despesas", "Investimentos"]);
  expect(screen.getByRole("option", { selected: true })).toHaveTextContent("Todos os tipos");

  await userEvent.keyboard("{ArrowDown}{ArrowDown}{Enter}");
  expect(onTrocar).toHaveBeenCalledExactlyOnceWith(2);
  expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
});

it("volta para todos e fecha com Esc sem mudar nada", async () => {
  const onTrocar = vi.fn();
  render(<FiltroTipo valor={3} onTrocar={onTrocar} />);

  const filtro = screen.getByRole("combobox");
  expect(filtro).toHaveTextContent("Investimentos");
  filtro.focus();
  await userEvent.keyboard("{Enter}{Home}{Escape}");
  expect(onTrocar).not.toHaveBeenCalled();
  await userEvent.keyboard("{Enter}{Home}{Enter}");
  expect(onTrocar).toHaveBeenCalledExactlyOnceWith("todos");
});
