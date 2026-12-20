import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { LoginPage } from "./LoginPage";

vi.mock("../Services/AuthService", () => ({ login: vi.fn(), Register: vi.fn() }));

describe("LoginPage", () => {
  it("mostra o logo e o nome Octapod no topo", () => {
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole("img", { name: "Octapod" })).toBeInTheDocument();
    expect(screen.getByText("Octapod")).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/Controle Financeiro/i);
    expect(screen.getByRole("img", { name: "Octapod" }).closest(".min-h-screen")).toHaveClass("bg-oceano");
  });
});
