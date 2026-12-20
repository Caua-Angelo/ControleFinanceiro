import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import Cartao from "./Cartao";
import { consultarCartoes } from "../Services/CartaoService";

vi.mock("../Services/CartaoService", () => ({
  consultarCartoes: vi.fn(),
  criarCartao: vi.fn(),
  alterarCartao: vi.fn(),
  deletarCartao: vi.fn(),
}));

describe("Cartões: cores da paleta Octapod", () => {
  it("renderiza com a API mockada e usa a cor da marca no botão de novo cartão", async () => {
    vi.mocked(consultarCartoes).mockResolvedValue([{ id: 1, nome: "Nubank", imagem: "nubank.png", diaFechamento: 10, diaVencimento: 17 }]);

    render(
      <MemoryRouter>
        <Cartao />
      </MemoryRouter>,
    );

    expect(await screen.findByText("Nubank")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "+ Novo cartão" })).toHaveClass("bg-tinta");
  });
});
