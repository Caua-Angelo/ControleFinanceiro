import { act, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getUsuarioLogado } from "../Services/UsuarioService";
import { logout } from "../Services/AuthService";
import { definirEmailPendente } from "../Utils/emailPendente";
import { lerTelaDepoisDoLogin } from "../Utils/telaDepoisDoLogin";
import { PrivateRoute } from "./PrivateRoute";

vi.mock("../Services/UsuarioService", () => ({ getUsuarioLogado: vi.fn() }));

const paginaMontada = vi.fn();
function Pagina() {
  paginaMontada();
  return <p>dados da conta</p>;
}

function renderizar(rota = "/") {
  render(
    <MemoryRouter initialEntries={[rota]}>
      <Routes>
        <Route
          path="/*"
          element={
            <PrivateRoute>
              <Pagina />
            </PrivateRoute>
          }
        />
        <Route path="/login" element={<p>tela de login</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("PrivateRoute", () => {
  beforeEach(() => {
    paginaMontada.mockClear();
    vi.mocked(getUsuarioLogado).mockResolvedValue({ id: 1, nome: "Ana", dataNascimento: "1996-01-01", email: "ana@teste.com", emailConfirmado: false });
  });

  it("sem token vai para o login", () => {
    renderizar();
    expect(screen.getByText("tela de login")).toBeInTheDocument();
  });

  it("com e-mail confirmado mostra a página", () => {
    localStorage.setItem("token", "jwt");
    renderizar();
    expect(screen.getByText("dados da conta")).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("com e-mail pendente mostra o modal sem montar a página", async () => {
    localStorage.setItem("token", "jwt");
    definirEmailPendente(true);
    renderizar();

    expect(screen.getByRole("dialog", { name: "Confirme seu e-mail" })).toBeInTheDocument();
    expect(await screen.findByText("ana@teste.com")).toBeInTheDocument();
    expect(paginaMontada).not.toHaveBeenCalled();
  });

  it("troca a página pelo modal quando a API avisa no meio do uso, e volta depois", async () => {
    localStorage.setItem("token", "jwt");
    renderizar();

    act(() => definirEmailPendente(true));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.queryByText("dados da conta")).not.toBeInTheDocument();
    await screen.findByText("ana@teste.com");

    act(() => definirEmailPendente(false));
    expect(screen.getByText("dados da conta")).toBeInTheDocument();
  });

  it("guarda o link aberto sem login, sem dizer que o login terminou", () => {
    renderizar("/imposto-de-renda?ano=2026");
    expect(screen.getByText("tela de login")).toBeInTheDocument();
    expect(lerTelaDepoisDoLogin()).toEqual({ caminho: "/imposto-de-renda?ano=2026", loginTerminou: false });
  });

  it("o endereço do início não é guardado", () => {
    renderizar("/");
    expect(lerTelaDepoisDoLogin()).toBeNull();
  });

  it("Sair não guarda a tela", () => {
    localStorage.setItem("token", "jwt");
    definirEmailPendente(true);
    renderizar("/perfil");
    act(() => logout());
    expect(screen.getByText("tela de login")).toBeInTheDocument();
    expect(lerTelaDepoisDoLogin()).toBeNull();
  });
});
