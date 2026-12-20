import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import Layout from "./layout";

function renderizar(rota = "/categoria") {
  return render(
    <MemoryRouter initialEntries={[rota]}>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<p>Tela do Resumo</p>} />
          <Route path="categoria" element={<p>Tela de Categorias</p>} />
          <Route path="cartao" element={<p>Tela de Cartões</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe("Layout", () => {
  it("mostra Octapod no cabeçalho e no rodapé, sem o nome antigo", () => {
    renderizar();

    expect(within(screen.getByRole("banner")).getByRole("img", { name: "Octapod" })).toBeInTheDocument();
    expect(within(screen.getByRole("contentinfo")).getByText("Octapod")).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/Controle Financeiro/i);
  });

  it("usa fundo oceano nas telas e mantém o cabeçalho em abismo", () => {
    const { container } = renderizar();

    expect(container.firstElementChild).toHaveClass("bg-oceano");
    expect(screen.getByRole("banner")).toHaveClass("bg-abismo");
  });

  it("leva ao Resumo ao clicar no logo", async () => {
    renderizar();

    await userEvent.click(screen.getByRole("link", { name: "Octapod" }));

    expect(screen.getByText("Tela do Resumo")).toBeInTheDocument();
  });

  it("tem no menu do celular os mesmos destinos do menu do computador", async () => {
    renderizar();

    await userEvent.click(screen.getByRole("button", { name: "Abrir menu" }));
    const menu = screen.getByTestId("menu-mobile");

    for (const nome of ["Resumo", "Categorias", "Transações", "Cartões"]) {
      expect(within(menu).getByRole("link", { name: nome })).toBeInTheDocument();
    }
    expect(within(menu).getByRole("button", { name: "Sair" })).toBeInTheDocument();
  });

  it("abre a tela de cartões pelo menu do celular", async () => {
    renderizar();

    await userEvent.click(screen.getByRole("button", { name: "Abrir menu" }));
    await userEvent.click(within(screen.getByTestId("menu-mobile")).getByRole("link", { name: "Cartões" }));

    expect(screen.getByText("Tela de Cartões")).toBeInTheDocument();
  });
});
