import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { PrimeirosPassos, type Passo } from "./PrimeirosPassos";

const cartao = vi.fn();
const extrato = vi.fn();
const PASSOS: Passo[] = [
  { id: "cartao", titulo: "Cadastre um cartão", descricao: "Fatura.", feito: true, onAbrir: cartao },
  { id: "extrato", titulo: "Importe um extrato", descricao: "Banco.", onAbrir: extrato },
  { id: "limites", titulo: "Defina limites", descricao: "Gasto." },
];

const passo = (nome: RegExp) => screen.getByRole("button", { name: nome });
const parte = (nome: string) => screen.getByRole("heading", { level: 3, name: nome }).parentElement!;

function noCelular() {
  vi.stubGlobal("matchMedia", (media: string) => ({ matches: media.includes("max-width: 1023px"), media, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("PrimeirosPassos", () => {
  it("dispensa o card", async () => {
    const onDispensar = vi.fn();
    render(<PrimeirosPassos passos={PASSOS} onDispensar={onDispensar} />);

    expect(screen.getByRole("heading", { name: "Primeiros passos" })).toBeInTheDocument();
    await userEvent.click(passo(/^Dispensar$/));
    expect(onDispensar).toHaveBeenCalledTimes(1);
  });

  it("no computador, começa no primeiro passo que falta, com a parte dele acesa e o botão da ação", async () => {
    render(<PrimeirosPassos passos={PASSOS} onDispensar={vi.fn()} />);

    expect(passo(/^Cadastre um cartão/)).toHaveTextContent("Feito");
    expect(passo(/^Importe/)).toHaveAttribute("aria-pressed", "true");
    expect(parte("Calendário de lançamentos")).toHaveAttribute("data-acesa", "true");
    expect(parte("Fatura do mês")).toHaveAttribute("data-acesa", "false");
    expect(screen.getByText("Exemplo com dados inventados")).toBeInTheDocument();

    await userEvent.click(passo(/^Importar extrato$/));
    expect(extrato).toHaveBeenCalledTimes(1);
  });

  it("no computador, escolher um passo só acende o exemplo, e a ação espera o que ainda não pode abrir", async () => {
    render(<PrimeirosPassos passos={PASSOS} onDispensar={vi.fn()} />);

    await userEvent.click(passo(/^Cadastre/));
    expect(parte("Fatura do mês")).toHaveAttribute("data-acesa", "true");
    expect(parte("Calendário de lançamentos")).toHaveAttribute("data-acesa", "false");
    expect(cartao).not.toHaveBeenCalled();
    await userEvent.click(passo(/^Cadastrar cartão$/));
    expect(cartao).toHaveBeenCalledTimes(1);

    await userEvent.click(passo(/^Defina/));
    expect(passo(/^Definir limites$/)).toBeDisabled();
  });

  it("no celular, não mostra o exemplo, e tocar no passo já o abre", async () => {
    noCelular();
    render(<PrimeirosPassos passos={PASSOS} onDispensar={vi.fn()} />);

    expect(screen.queryByText("Exemplo com dados inventados")).not.toBeInTheDocument();
    expect(passo(/^Cadastre um cartão/)).toHaveTextContent("Feito");
    expect(passo(/^Importe/)).not.toHaveTextContent("Feito");
    expect(passo(/^Defina/)).toBeDisabled();

    await userEvent.click(passo(/^Importe/));
    expect(extrato).toHaveBeenCalledTimes(1);
  });
});
