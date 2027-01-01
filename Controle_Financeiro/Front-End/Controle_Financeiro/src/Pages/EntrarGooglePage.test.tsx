import { render, screen } from "@testing-library/react";
import { AxiosError } from "axios";
import { StrictMode } from "react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { loginGoogle } from "../Services/AuthService";
import { erroDaApi } from "../test/erroDaApi";
import { lerVoltaDoGoogle, prepararIdaAoGoogle } from "../Utils/loginGoogle";
import { guardarTelaDepoisDoLogin } from "../Utils/telaDepoisDoLogin";
import { EntrarGooglePage } from "./EntrarGooglePage";

vi.mock("../Services/AuthService", () => ({ loginGoogle: vi.fn() }));

function Destino() {
  const { pathname, state } = useLocation();
  return (
    <p>
      abriu {pathname} {(state as { aviso?: string } | null)?.aviso}
    </p>
  );
}

function abrir(busca: string) {
  render(
    <StrictMode>
      <MemoryRouter initialEntries={[`/entrar-google${busca}`]}>
        <Routes>
          <Route path="/entrar-google" element={<EntrarGooglePage />} />
          <Route path="*" element={<Destino />} />
        </Routes>
      </MemoryRouter>
    </StrictMode>,
  );
}

const voltar = async () => `?code=abc&state=${new URL(await prepararIdaAoGoogle("c", true)).searchParams.get("state")}`;

beforeEach(() => {
  sessionStorage.clear();
  vi.mocked(loginGoogle).mockReset();
});

describe("EntrarGooglePage", () => {
  it("troca o código uma vez só e abre a Visão geral", async () => {
    vi.mocked(loginGoogle).mockResolvedValue("jwt");
    const busca = await voltar();
    abrir(busca);

    expect(await screen.findByText("abriu /")).toBeInTheDocument();
    expect(loginGoogle).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ codigo: "abc", manterConectado: true }));
    expect(lerVoltaDoGoogle(busca)).toBeNull();
  });

  it("volta para a tela em que a pessoa estava", async () => {
    vi.mocked(loginGoogle).mockResolvedValue("jwt");
    guardarTelaDepoisDoLogin({ caminho: "/imposto-de-renda", loginTerminou: true });
    abrir(await voltar());

    expect(await screen.findByText("abriu /imposto-de-renda")).toBeInTheDocument();
  });

  it.each(["?error=access_denied", "?code=abc&state=de-outro", ""])("sem um pedido desta aba (%s), volta ao login sem chamar a API", async (busca) => {
    abrir(busca);

    expect(await screen.findByText("abriu /login")).toBeInTheDocument();
    expect(loginGoogle).not.toHaveBeenCalled();
  });

  it.each([
    [erroDaApi(409, "Já existe uma conta com este e-mail. Entre com a sua senha."), "Entre com a sua senha."],
    [erroDaApi(403, "Esta conta está bloqueada. Fale com a gente pela página de contato."), "Esta conta está bloqueada."],
    [erroDaApi(500, "Erro interno"), "O Octapod não respondeu."],
    [new AxiosError("Network Error", "ERR_NETWORK"), "O Octapod não respondeu."],
  ])("a falha aparece na tela de entrar", async (erro, trecho) => {
    vi.mocked(loginGoogle).mockRejectedValue(erro);
    abrir(await voltar());

    expect(await screen.findByText(/abriu \/login/)).toHaveTextContent(trecho);
  });
});
