import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

describe("setup de testes", () => {
  it("renderiza um elemento e usa os matchers do jest-dom", () => {
    render(<p>Olá, Vitest</p>);

    expect(screen.getByText("Olá, Vitest")).toBeInTheDocument();
  });

  it("tem um stub de ResizeObserver para o Recharts", () => {
    expect(typeof ResizeObserver).toBe("function");
  });
});
