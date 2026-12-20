import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Marca } from "./Marca";
import { OctapodLogo } from "./OctapodLogo";

describe("Marca", () => {
  it("mostra o logo acessível e o nome Octapod", () => {
    render(<Marca />);

    expect(screen.getByRole("img", { name: "Octapod" })).toBeInTheDocument();
    expect(screen.getByText("Octapod")).toBeInTheDocument();
  });

  it("anuncia o nome só uma vez para leitores de tela", () => {
    render(<Marca />);

    expect(screen.getByText("Octapod")).toHaveAttribute("aria-hidden", "true");
  });
});

describe("OctapodLogo", () => {
  it("respeita o tamanho pedido", () => {
    render(<OctapodLogo tamanho={24} />);

    const logo = screen.getByRole("img", { name: "Octapod" });
    expect(logo).toHaveAttribute("width", "24");
    expect(logo).toHaveAttribute("height", "24");
  });
});
