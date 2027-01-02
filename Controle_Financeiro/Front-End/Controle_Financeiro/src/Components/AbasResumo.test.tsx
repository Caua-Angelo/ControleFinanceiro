import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AbasResumo } from "./AbasResumo";
import { simularTela } from "../test/tela";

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

  it("as abas ficam numa linha, com o valor dos cartões", () => {
    render(<Abas />);

    expect(screen.getByRole("tablist")).toHaveClass("flex", "w-full", "sm:w-fit");
    expect(screen.getByRole("tablist")).not.toHaveClass("flex-wrap");
    for (const aba of screen.getAllByRole("tab")) expect(aba).toHaveClass("flex-auto", "whitespace-nowrap", "sm:flex-none");
    expect(screen.getByText("· R$ 1.210")).toBeInTheDocument();
  });

  it("o fundo da aba tem camada própria, senão o Chrome desenha os cantos retos em telas comuns", () => {
    render(<Abas />);

    expect(screen.getByTestId("fundo-da-aba")).toHaveClass("will-change-transform");
    expect(screen.getByTestId("fundo-da-aba").style.clipPath).toContain("round 9px");
  });

  it("a aba ganha fundo com o mouse em cima", () => {
    render(<Abas />);

    expect(screen.getByRole("tab", { name: "Transações" })).toHaveClass("hover:bg-tinta/12");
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
});

describe("AbasResumo: fundo elástico", () => {
  // O jsdom não mede nada: cada aba passa a ter 100px, uma ao lado da outra.
  function medir() {
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(function (this: HTMLElement) {
      return this.getAttribute("role") === "tab" ? 100 : 300;
    });
    vi.spyOn(HTMLElement.prototype, "offsetLeft", "get").mockImplementation(function (this: HTMLElement) {
      return this.getAttribute("role") === "tab" ? [...this.parentElement!.children].indexOf(this) * 100 : 0;
    });
  }
  function espiarAnimacao() {
    const animate = vi.fn();
    Object.assign(HTMLElement.prototype, { animate });
    return animate;
  }
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    delete (HTMLElement.prototype as Partial<HTMLElement>).animate;
  });

  it("estica até cobrir as duas abas e se encolhe na escolhida", async () => {
    medir();
    simularTela();
    const animate = espiarAnimacao();
    render(<Abas />);
    expect(animate).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole("tab", { name: "Transações" }));

    const recortes = animate.mock.calls[0][0].map((quadro: Keyframe) => quadro.clipPath);
    expect(recortes[0]).toContain("inset(0px 200px 0px 0px");
    expect(recortes[1]).toContain("inset(0px 100px 0px 0px");
    expect(recortes.at(-1)).toContain("inset(0px 100px 0px 100px");
  });

  it("com movimento reduzido muda de aba sem animar", async () => {
    medir();
    simularTela({ movimentoReduzido: true });
    const animate = espiarAnimacao();
    render(<Abas />);

    await userEvent.click(screen.getByRole("tab", { name: "Transações" }));

    expect(animate).not.toHaveBeenCalled();
    // O navegador encurta "0px 100px 0px 100px" para "0px 100px".
    expect(screen.getByTestId("fundo-da-aba").style.clipPath).toMatch(/^inset\(0px 100px( 0px 100px)? round/);
  });

  it("arrastar o fundo e soltar abre a aba mais perto", () => {
    medir();
    render(<Abas />);

    const ativa = screen.getByRole("tab", { name: "Visão geral" });
    fireEvent.pointerDown(ativa, { button: 0, clientX: 50 });
    fireEvent.pointerMove(ativa, { clientX: 140 });
    expect(screen.getByText("Ativa: visao-geral")).toBeInTheDocument();
    fireEvent.pointerUp(ativa);

    expect(screen.getByText("Ativa: transacoes")).toBeInTheDocument();
  });

  it("quando o total da fatura chega e a aba dos cartões cresce, o fundo continua na aba certa", () => {
    medir();
    const avisos: Array<() => void> = [];
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(avisar: () => void) {
          avisos.push(avisar);
        }
        observe() {}
        disconnect() {}
      },
    );
    render(<Abas />);

    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(function (this: HTMLElement) {
      return this.getAttribute("role") === "tab" ? 100 : 380;
    });
    avisos.at(-1)!();

    expect(screen.getByTestId("fundo-da-aba").style.clipPath).toContain("inset(0px 280px 0px 0px");
  });

  it("arrastar pouco volta para a mesma aba", () => {
    medir();
    render(<Abas />);

    const ativa = screen.getByRole("tab", { name: "Visão geral" });
    fireEvent.pointerDown(ativa, { button: 0, clientX: 50 });
    fireEvent.pointerMove(ativa, { clientX: 70 });
    fireEvent.pointerUp(ativa);

    expect(screen.getByText("Ativa: visao-geral")).toBeInTheDocument();
    expect(screen.getByTestId("fundo-da-aba").style.clipPath).toContain("inset(0px 200px 0px 0px");
  });
});
