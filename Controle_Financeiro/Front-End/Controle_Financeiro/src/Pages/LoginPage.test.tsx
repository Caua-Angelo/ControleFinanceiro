import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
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

  it("o link Esqueci minha senha leva para a tela de recuperação", async () => {
    render(
      <MemoryRouter initialEntries={["/login"]}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/esqueci-senha" element={<p>tela esqueci</p>} />
        </Routes>
      </MemoryRouter>,
    );

    await userEvent.click(screen.getByRole("button", { name: "Esqueci minha senha" }));

    expect(screen.getByText("tela esqueci")).toBeInTheDocument();
  });

  it("mostra a mensagem de senha alterada vinda da tela de nova senha", () => {
    render(
      <MemoryRouter initialEntries={[{ pathname: "/login", state: { mensagem: "Senha alterada. Entre com a nova senha." } }]}>
        <LoginPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole("status")).toHaveTextContent("Senha alterada. Entre com a nova senha.");
  });
});
