import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { AxiosError, AxiosHeaders } from "axios";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { EsqueciSenhaPage } from "./EsqueciSenhaPage";
import { pedirRecuperacaoSenha } from "../Services/AuthService";

vi.mock("../Services/AuthService", () => ({ pedirRecuperacaoSenha: vi.fn() }));

const pedir = vi.mocked(pedirRecuperacaoSenha);

function renderizar() {
  return render(
    <MemoryRouter>
      <EsqueciSenhaPage />
    </MemoryRouter>,
  );
}

describe("EsqueciSenhaPage", () => {
  beforeEach(() => {
    pedir.mockReset();
  });

  it("e-mail inválido avisa sem chamar a API", async () => {
    renderizar();

    await userEvent.type(screen.getByLabelText("E-mail"), "nao-e-email");
    await userEvent.click(screen.getByRole("button", { name: "Enviar link" }));

    expect(screen.getByLabelText("E-mail")).toHaveAccessibleDescription("Escreva um e-mail válido, como nome@exemplo.com.");
    expect(pedir).not.toHaveBeenCalled();
  });

  it("depois de enviar mostra a mensagem neutra e a dica do spam", async () => {
    pedir.mockResolvedValue("Se o e-mail estiver cadastrado, você vai receber um link para criar uma nova senha.");
    renderizar();

    await userEvent.type(screen.getByLabelText("E-mail"), " fulano@exemplo.com ");
    await userEvent.click(screen.getByRole("button", { name: "Enviar link" }));

    expect(pedir).toHaveBeenCalledWith("fulano@exemplo.com");
    const status = await screen.findByRole("status");
    expect(status).toHaveTextContent("Se o e-mail estiver cadastrado");
    expect(status).toHaveTextContent("caixa de spam");
    expect(screen.queryByLabelText("E-mail")).not.toBeInTheDocument();
  });

  it("acima do limite mostra a mensagem de muitas tentativas", async () => {
    pedir.mockRejectedValue(
      new AxiosError("429", "ERR_BAD_REQUEST", undefined, null, {
        data: { mensagem: "Muitas tentativas. Tente de novo em alguns minutos." },
        status: 429,
        statusText: "",
        headers: new AxiosHeaders(),
        config: { headers: new AxiosHeaders() },
      }),
    );
    renderizar();

    await userEvent.type(screen.getByLabelText("E-mail"), "fulano@exemplo.com");
    await userEvent.click(screen.getByRole("button", { name: "Enviar link" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Muitas tentativas. Tente de novo em alguns minutos.");
  });

  it("usa o mesmo fundo e cartão do login e tem link de volta", () => {
    renderizar();

    const titulo = screen.getByRole("heading", { name: "Esqueci minha senha" });
    expect(titulo.closest(".min-h-screen")).toHaveClass("bg-oceano");
    expect(titulo.closest(".max-w-md")).toHaveClass("w-full", "rounded-2xl", "p-6");
    expect(screen.getByRole("button", { name: "Voltar para o login" })).toBeInTheDocument();
  });
});
