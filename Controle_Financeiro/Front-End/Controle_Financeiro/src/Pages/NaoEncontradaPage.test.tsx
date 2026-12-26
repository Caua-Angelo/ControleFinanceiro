import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { expect, it } from "vitest";

import { NaoEncontradaPage } from "./NaoEncontradaPage";

it("mostra o 404 com os tentáculos e leva para o início", () => {
  render(
    <MemoryRouter>
      <NaoEncontradaPage />
    </MemoryRouter>,
  );

  // Como parágrafo, o WAVE avisa que parece um título.
  expect(screen.getByText("404").tagName).toBe("DIV");
  expect(screen.getByRole("heading", { level: 1, name: "Página não encontrada" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Ir para o início" })).toHaveAttribute("href", "/");
  expect(screen.getByTestId("tentaculos")).toHaveAttribute("alt", "");
  expect(document.title).toBe("Página não encontrada · Octapod");
});
