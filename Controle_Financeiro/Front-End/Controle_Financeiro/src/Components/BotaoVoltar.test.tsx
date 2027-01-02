import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { useProximoPasso } from "../Utils/passosNaTela";
import { BotaoVoltar } from "./BotaoVoltar";

function Onde() {
  const { pathname, search } = useLocation();
  return <p>em {pathname + search}</p>;
}

function AbaCartoes() {
  const navigate = useNavigate();
  return (
    <button type="button" onClick={() => navigate("/cartao")}>
      Gerenciar cartões
    </button>
  );
}

function Ir() {
  const navigate = useNavigate();
  return (
    <button type="button" onClick={() => navigate("/perfil")}>
      Abrir o Perfil
    </button>
  );
}

describe("BotaoVoltar", () => {
  it("volta para a tela anterior com o mês que estava escolhido", async () => {
    render(
      <MemoryRouter initialEntries={["/?aba=cartoes&fatura=2026-11"]}>
        <Routes>
          <Route path="/" element={<><AbaCartoes /><Onde /></>} />
          <Route path="/cartao" element={<BotaoVoltar seNaoHouver="/?aba=cartoes" />} />
        </Routes>
      </MemoryRouter>,
    );

    await userEvent.click(screen.getByRole("button", { name: "Gerenciar cartões" }));
    await userEvent.click(screen.getByRole("button", { name: "Voltar" }));

    expect(screen.getByText("em /?aba=cartoes&fatura=2026-11")).toBeInTheDocument();
  });

  it("quem abriu o endereço direto vai para a tela indicada", async () => {
    render(
      <MemoryRouter initialEntries={["/imposto-de-renda"]}>
        <Routes>
          <Route path="/" element={<Onde />} />
          <Route path="/imposto-de-renda" element={<BotaoVoltar seNaoHouver="/" />} />
        </Routes>
      </MemoryRouter>,
    );

    await userEvent.click(screen.getByRole("button", { name: "Voltar" }));

    expect(screen.getByText("em /")).toBeInTheDocument();
  });

  it("as mudanças de endereço dentro da própria tela não contam", async () => {
    function Secoes() {
      const navigate = useNavigate();
      const proximo = useProximoPasso();
      return (
        <>
          <BotaoVoltar seNaoHouver="/" />
          <button type="button" onClick={() => navigate("/perfil?secao=senha", { state: proximo })}>Senha</button>
          <button type="button" onClick={() => navigate("/perfil?secao=email", { state: proximo })}>E-mail</button>
        </>
      );
    }
    render(
      <MemoryRouter initialEntries={["/", "/transacoes"]} initialIndex={1}>
        <Routes>
          <Route path="/perfil" element={<Secoes />} />
          <Route path="*" element={<Onde />} />
        </Routes>
        <Ir />
      </MemoryRouter>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Abrir o Perfil" }));
    await userEvent.click(screen.getByRole("button", { name: "Senha" }));
    await userEvent.click(screen.getByRole("button", { name: "E-mail" }));
    await userEvent.click(screen.getByRole("button", { name: "Voltar" }));

    expect(screen.getByText("em /transacoes")).toBeInTheDocument();
  });
});
