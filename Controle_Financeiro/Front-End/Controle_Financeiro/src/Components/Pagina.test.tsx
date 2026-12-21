import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Pagina } from "./Pagina";

describe("Pagina", () => {
  it("centraliza o conteúdo com largura máxima de 1600px e respiro lateral", () => {
    const { container } = render(
      <Pagina>
        <p>Conteúdo</p>
      </Pagina>,
    );

    expect(screen.getByText("Conteúdo")).toBeInTheDocument();
    expect(container.firstElementChild).toHaveClass("max-w-400", "mx-auto", "w-full");
  });
});
