import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useLocation } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { MenuDeBaixo } from "./MenuDeBaixo";

function Endereco() {
  const { pathname, search, state } = useLocation();
  return <p data-testid="endereco">{pathname + search + JSON.stringify(state)}</p>;
}

function renderizar(rota: string) {
  render(
    <MemoryRouter initialEntries={[rota]}>
      <label>
        Nome <input />
      </label>
      <label>
        <input type="checkbox" /> Aceito
      </label>
      <MenuDeBaixo />
      <Endereco />
    </MemoryRouter>,
  );
}

const menu = () => screen.queryByRole("navigation", { name: "Menu principal" });

describe("MenuDeBaixo", () => {
  it("tem as cinco abas com o + no meio, e marca a aberta", () => {
    renderizar("/?aba=cartoes");

    expect([...menu()!.children].map((item) => item.getAttribute("aria-label") ?? item.textContent)).toEqual(["Geral", "Transações", "Nova transação", "Cartões", "Análise", "Invest."]);
    expect(within(menu()!).getAllByRole("link", { current: "page" })).toEqual([screen.getByRole("link", { name: "Cartões" })]);
    for (const opcao of within(menu()!).getAllByRole("link")) expect(opcao).toHaveClass("min-h-[48px]");
  });

  it("fora das abas, nenhuma opção fica marcada", () => {
    renderizar("/perfil");
    expect(screen.queryByRole("link", { current: "page" })).not.toBeInTheDocument();
  });

  it("troca de aba sem perder o mês", async () => {
    renderizar("/?mes=2026-11&aba=cartoes");

    await userEvent.click(screen.getByRole("link", { name: "Análise" }));
    expect(screen.getByTestId("endereco")).toHaveTextContent("/?mes=2026-11&aba=analise");
    await userEvent.click(screen.getByRole("link", { name: "Geral" }));
    expect(screen.getByTestId("endereco")).toHaveTextContent("/?mes=2026-11null");
  });

  it("o + pede o cadastro na aba aberta e, fora do Resumo, na Visão geral", async () => {
    renderizar("/?aba=analise");
    await userEvent.click(screen.getByRole("button", { name: "Nova transação" }));
    expect(screen.getByTestId("endereco")).toHaveTextContent('/?aba=analise{"novaTransacao":true}');
  });

  it("no Perfil, o + abre a Visão geral", async () => {
    renderizar("/perfil");
    await userEvent.click(screen.getByRole("button", { name: "Nova transação" }));
    expect(screen.getByTestId("endereco")).toHaveTextContent('/?aba=visao-geral{"novaTransacao":true}');
  });

  it("some enquanto a pessoa digita e volta ao sair do campo", () => {
    renderizar("/");

    act(() => screen.getByLabelText("Nome").focus());
    expect(menu()).not.toBeInTheDocument();
    act(() => screen.getByLabelText("Nome").blur());
    expect(menu()).toBeInTheDocument();
    act(() => screen.getByLabelText("Aceito").focus());
    expect(menu()).toBeInTheDocument();
  });
});
