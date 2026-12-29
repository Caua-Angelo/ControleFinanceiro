import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { IconeFatura, IconeGrafico, IconeLista, IconeMais, IconeMoeda, IconeRelogio } from "./IconesSecao";

describe("ícones dos selos", () => {
  it.each([
    ["gráfico", IconeGrafico],
    ["relógio", IconeRelogio],
    ["fatura", IconeFatura],
    ["mais", IconeMais],
    ["lista", IconeLista],
    ["moeda", IconeMoeda],
  ])("o ícone %s é decorativo e herda a cor do texto", (_, Icone) => {
    const { container } = render(<Icone />);
    const svg = container.querySelector("svg");

    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveAttribute("stroke", "currentColor");
  });
});
