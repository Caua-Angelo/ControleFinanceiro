import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { AxiosError } from "axios";
import toast from "react-hot-toast";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { Register } from "../Services/AuthService";
import { RegisterPage } from "./RegisterPage";

vi.mock("../Services/AuthService", () => ({ login: vi.fn(), Register: vi.fn() }));

describe("RegisterPage", () => {
  it("acima do limite mostra a mensagem de muitas tentativas", async () => {
    const erro = vi.spyOn(toast, "error");
    vi.mocked(Register).mockRejectedValueOnce(
      new AxiosError("429", "ERR_BAD_REQUEST", undefined, null, {
        data: { mensagem: "Muitas tentativas. Tente de novo em alguns minutos." },
        status: 429,
        statusText: "",
        headers: {},
        config: {} as never,
      }),
    );
    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>,
    );

    fireEvent.submit(screen.getByRole("button", { name: "Registrar" }).closest("form")!);

    await waitFor(() => expect(erro).toHaveBeenLastCalledWith("Muitas tentativas. Tente de novo em alguns minutos."));
  });

  it("mostra o logo e o nome Octapod no topo", () => {
    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole("img", { name: "Octapod" })).toBeInTheDocument();
    expect(screen.getByText("Octapod")).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/Controle Financeiro/i);
    expect(screen.getByRole("img", { name: "Octapod" }).closest(".min-h-screen")).toHaveClass("bg-oceano");
  });
});
