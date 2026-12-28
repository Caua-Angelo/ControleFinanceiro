import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { desligarLembretePeloLink } from "../Services/UsuarioService";
import { erroDaApi } from "../test/erroDaApi";
import { DesligarLembretePage } from "./DesligarLembretePage";

vi.mock("../Services/UsuarioService", () => ({ desligarLembretePeloLink: vi.fn() }));

const desligar = vi.mocked(desligarLembretePeloLink);

function renderizar(hash: string) {
  window.history.replaceState(null, "", `/desligar-lembrete${hash}`);
  render(
    <MemoryRouter initialEntries={["/desligar-lembrete"]}>
      <Routes>
        <Route path="/desligar-lembrete" element={<DesligarLembretePage />} />
        <Route path="/" element={<p>início</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

const clicar = (nome: string) => userEvent.click(screen.getByRole("button", { name: nome }));

describe("DesligarLembretePage", () => {
  beforeEach(() => {
    desligar.mockReset();
  });
  afterEach(() => window.history.replaceState(null, "", "/"));

  it("tira o código da URL e só desliga com o clique", async () => {
    desligar.mockResolvedValue();
    renderizar("#token=7.assinatura");

    expect(window.location.hash).toBe("");
    expect(desligar).not.toHaveBeenCalled();

    await clicar("Desligar");

    expect(desligar).toHaveBeenCalledExactlyOnceWith("7.assinatura");
    expect(await screen.findByRole("status")).toHaveTextContent("Lembrete desligado. Para ligar de novo, use o Perfil");
    await clicar("Ir para o Octapod");
    expect(screen.getByText("início")).toBeInTheDocument();
  });

  it("link alterado: diz que não vale e não oferece desligar de novo", async () => {
    const recusa = erroDaApi(400, "Este link não vale. Para desligar o lembrete, entre no site e use o Perfil.");
    desligar.mockImplementation(() => Promise.reject(recusa));
    renderizar("#token=7.alterado");

    await clicar("Desligar");

    expect(await screen.findByRole("alert")).toHaveTextContent("Este link não vale");
    expect(screen.queryByRole("button", { name: "Desligar" })).not.toBeInTheDocument();
  });

  it("sem código, avisa sem chamar a API", () => {
    renderizar("");

    expect(screen.getByRole("alert")).toHaveTextContent("Este link não vale");
    expect(screen.getByRole("button", { name: "Ir para o Octapod" })).toBeInTheDocument();
    expect(desligar).not.toHaveBeenCalled();
  });

  it("falha de rede: deixa tentar de novo", async () => {
    desligar.mockRejectedValueOnce(new Error("rede")).mockResolvedValueOnce();
    renderizar("#token=7.assinatura");

    await clicar("Desligar");
    expect(await screen.findByRole("alert")).toHaveTextContent("Não foi possível desligar agora. Tente de novo.");

    await clicar("Desligar");
    expect(await screen.findByRole("status")).toHaveTextContent("Lembrete desligado");
  });
});
