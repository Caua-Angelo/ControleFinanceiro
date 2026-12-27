import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { PrimeirosPassos } from "./PrimeirosPassos";

describe("PrimeirosPassos", () => {
  it("abre cada passo, marca o que já foi feito e espera o que ainda não pode abrir", async () => {
    const onAbrir = vi.fn();
    const onDispensar = vi.fn();
    render(
      <PrimeirosPassos
        onDispensar={onDispensar}
        passos={[
          { titulo: "Cadastre um cartão", descricao: "Fatura.", feito: true, onAbrir },
          { titulo: "Importe um extrato", descricao: "Banco.", onAbrir },
          { titulo: "Defina limites", descricao: "Gasto." },
        ]}
      />,
    );

    expect(screen.getByRole("heading", { name: "Primeiros passos" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Cadastre um cartão/ })).toHaveTextContent("Feito");
    expect(screen.getByRole("button", { name: /^Importe/ })).not.toHaveTextContent("Feito");
    expect(screen.getByRole("button", { name: /^Defina/ })).toBeDisabled();

    await userEvent.click(screen.getByRole("button", { name: /^Importe/ }));
    expect(onAbrir).toHaveBeenCalledTimes(1);

    await userEvent.click(screen.getByRole("button", { name: "Dispensar" }));
    expect(onDispensar).toHaveBeenCalledTimes(1);
  });
});
