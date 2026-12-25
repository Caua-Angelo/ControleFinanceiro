import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";

import { AbasResumo } from "./AbasResumo";

const ABAS = [
  { id: "visao-geral", rotulo: "Visão geral" },
  { id: "transacoes", rotulo: "Transações" },
  { id: "cartoes", rotulo: "Cartões · R$ 1.210" },
];

function Abas() {
  const [ativa, setAtiva] = useState("visao-geral");
  return (
    <>
      <AbasResumo abas={ABAS} ativa={ativa} onTrocar={setAtiva} />
      <p>Ativa: {ativa}</p>
    </>
  );
}

describe("AbasResumo", () => {
  it("mostra as abas num tablist, com só a ativa na ordem do Tab", () => {
    render(<Abas />);

    expect(screen.getByRole("tablist", { name: "Seções do resumo" })).toBeInTheDocument();
    const abas = screen.getAllByRole("tab");
    expect(abas.map((aba) => aba.textContent)).toEqual(["Visão geral", "Transações", "Cartões · R$ 1.210"]);
    expect(abas[0]).toHaveAttribute("aria-selected", "true");
    expect(abas[0]).toHaveAttribute("tabindex", "0");
    expect(abas[1]).toHaveAttribute("tabindex", "-1");
    expect(abas[2]).toHaveAttribute("aria-controls", "painel-cartoes");
  });

  it("no celular as três abas dividem a largura numa linha (quebrando só se não couberem)", () => {
    render(<Abas />);

    expect(screen.getByRole("tablist")).toHaveClass("flex", "flex-wrap", "sm:flex-nowrap");
    expect(screen.getByRole("tablist")).not.toHaveClass("grid-cols-2");
    for (const aba of screen.getAllByRole("tab")) expect(aba).toHaveClass("flex-1", "whitespace-nowrap", "sm:flex-none");
  });

  it("troca de aba ao clicar", async () => {
    render(<Abas />);

    await userEvent.click(screen.getByRole("tab", { name: "Transações" }));

    expect(screen.getByRole("tab", { name: "Transações" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("Ativa: transacoes")).toBeInTheDocument();
  });

  it("troca com as setas, dá a volta e vai ao início e ao fim com Home e End", async () => {
    const user = userEvent.setup();
    render(<Abas />);

    screen.getByRole("tab", { name: "Visão geral" }).focus();

    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Transações" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: "Transações" })).toHaveFocus();

    await user.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(screen.getByRole("tab", { name: /^Cartões/ })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: /^Cartões/ })).toHaveFocus();

    await user.keyboard("{Home}");
    expect(screen.getByRole("tab", { name: "Visão geral" })).toHaveFocus();

    await user.keyboard("{End}");
    expect(screen.getByText("Ativa: cartoes")).toBeInTheDocument();
  });

  it("no celular divide as abas em linhas de duas", () => {
    render(<Abas />);

    for (const aba of screen.getAllByRole("tab")) expect(aba).toHaveClass("basis-[45%]", "sm:basis-auto");
  });
});
