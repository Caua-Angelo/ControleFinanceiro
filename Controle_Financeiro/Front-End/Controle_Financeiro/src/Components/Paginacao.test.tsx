import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { Paginacao } from "./Paginacao";

const mostrar = (total: number, porPagina = 10, onPagina = vi.fn()) =>
  render(<Paginacao id="teste" nome="cartões" total={total} pagina={1} onPagina={onPagina} porPagina={porPagina} onPorPagina={vi.fn()} />);

it("não aparece quando tudo cabe em 10 itens", () => {
  const { container } = mostrar(10);
  expect(container).toBeEmptyDOMElement();
});

it("com 12 itens, mostra os 10 primeiros e passa para a próxima página", () => {
  const onPagina = vi.fn();
  mostrar(12, 10, onPagina);

  expect(screen.getByText("Mostrando 1–10 de 12 cartões")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Anterior" })).toBeDisabled();
  fireEvent.click(screen.getByRole("button", { name: "Próxima" }));
  expect(onPagina).toHaveBeenCalledWith(2);
});

it("com 12 itens e 25 por página, continua na tela, para a pessoa poder voltar a 10", () => {
  mostrar(12, 25);
  expect(screen.getByLabelText("Por página")).toHaveValue("25");
});
