import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Rosca } from "./Rosca";

const TRES = [
  { valor: 50, cor: "stroke-tinta" },
  { valor: 30, cor: "stroke-receita" },
  { valor: 20, cor: "stroke-despesa" },
];
const fatias = () => screen.queryAllByTestId("fatia");

describe("Rosca", () => {
  it("desenha fatias proporcionais, uma depois da outra", () => {
    render(<Rosca fatias={TRES} oculto={false}>{() => "centro"}</Rosca>);

    expect(fatias().map((f) => f.getAttribute("stroke-dasharray"))).toEqual(["49.5 100", "29.5 100", "19.5 100"]);
    expect(fatias().map((f) => Math.abs(Number(f.getAttribute("stroke-dashoffset"))))).toEqual([0, 50, 80]);
    expect(screen.getByText("centro")).toBeInTheDocument();
  });

  it("mostra um pedacinho de uma fatia minúscula", () => {
    render(<Rosca fatias={[{ valor: 9999, cor: "a" }, { valor: 1, cor: "b" }]} oculto={false} />);
    expect(fatias()[1]).toHaveAttribute("stroke-dasharray", "0.5 100");
  });

  it("com uma fatia só, fecha a volta sem corte", () => {
    render(<Rosca fatias={[{ valor: 10, cor: "a" }]} oculto={false} />);
    expect(fatias()).toHaveLength(1);
    expect(fatias()[0]).not.toHaveAttribute("stroke-dasharray");
  });

  it("avisa o centro qual fatia está sob o mouse e apaga as outras", () => {
    const { container, rerender } = render(<Rosca fatias={TRES} oculto={false}>{(apontada) => `fatia ${apontada}`}</Rosca>);
    expect(screen.getByText("fatia null")).toBeInTheDocument();

    fireEvent.pointerEnter(fatias()[1]);
    expect(screen.getByText("fatia 1")).toBeInTheDocument();
    expect(fatias().map((f) => f.classList.contains("opacity-40"))).toEqual([true, false, true]);

    rerender(<Rosca fatias={TRES} oculto>{(apontada) => `fatia ${apontada}`}</Rosca>);
    expect(screen.getByText("fatia null")).toBeInTheDocument();

    rerender(<Rosca fatias={TRES} oculto={false}>{(apontada) => `fatia ${apontada}`}</Rosca>);
    fireEvent.pointerLeave(container.querySelector("svg")!);
    expect(screen.getByText("fatia null")).toBeInTheDocument();
  });

  it("no celular, a fatia tocada continua no centro depois que o dedo levanta", () => {
    const { container } = render(<Rosca fatias={TRES} oculto={false}>{(apontada) => `fatia ${apontada}`}</Rosca>);

    fireEvent.pointerEnter(fatias()[2], { pointerType: "touch" });
    fireEvent.pointerLeave(container.querySelector("svg")!, { pointerType: "touch" });
    expect(screen.getByText("fatia 2")).toBeInTheDocument();
  });

  it("escondida ou sem valores, vira um anel de uma cor só", () => {
    const { container, rerender } = render(<Rosca fatias={TRES} oculto />);
    expect(fatias()).toHaveLength(0);
    expect(container.querySelectorAll("circle")).toHaveLength(1);

    rerender(<Rosca fatias={[]} oculto={false} />);
    expect(fatias()).toHaveLength(0);
  });
});
