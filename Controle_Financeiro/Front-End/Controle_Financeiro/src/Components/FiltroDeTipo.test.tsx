import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";

import { FiltroDeTipo } from "./FiltroDeTipo";

const nomes = () => screen.getAllByRole("button").map((botao) => botao.textContent);

it("mostra os tipos com o escolhido marcado e avisa a troca", async () => {
  const onTrocar = vi.fn();
  render(<FiltroDeTipo valor={2} onTrocar={onTrocar} comCartao />);

  expect(nomes()).toEqual(["Todos", "Receitas", "Despesas", "Investimentos", "Cartão"]);
  expect(screen.getAllByRole("button", { pressed: true }).map((botao) => botao.textContent)).toEqual(["Despesas"]);

  await userEvent.click(screen.getByRole("button", { name: "Cartão" }));
  await userEvent.click(screen.getByRole("button", { name: "Investimentos" }));
  expect(onTrocar.mock.calls).toEqual([["cartao"], [3]]);
});

it("fora da Visão geral não oferece Cartão", () => {
  render(<FiltroDeTipo valor="todos" onTrocar={vi.fn()} comCartao={false} />);
  expect(nomes()).toEqual(["Todos", "Receitas", "Despesas", "Investimentos"]);
});
