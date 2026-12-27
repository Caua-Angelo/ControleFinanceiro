import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ModalExcluir } from "./ModalExcluir";

const onFechar = vi.fn();
const onConfirmar = vi.fn();

function abrir() {
  render(
    <ModalExcluir titulo='Excluir o cartão "Nubank"?' onFechar={onFechar} onConfirmar={onConfirmar}>
      Só o cartão será apagado.
    </ModalExcluir>,
  );
}

afterEach(() => vi.clearAllMocks());

describe("ModalExcluir", () => {
  it("diz o que será apagado e começa com o foco em Cancelar", () => {
    abrir();
    expect(screen.getByRole("dialog", { name: 'Excluir o cartão "Nubank"?' })).toHaveAccessibleDescription("Só o cartão será apagado.");
    expect(screen.getByRole("button", { name: "Cancelar" })).toHaveFocus();
  });

  it.each(["{Enter}", "{Escape}"])("%s logo ao abrir desiste, sem excluir", async (tecla) => {
    abrir();
    await userEvent.keyboard(tecla);
    expect(onFechar).toHaveBeenCalledTimes(1);
    expect(onConfirmar).not.toHaveBeenCalled();
  });

  it("Excluir fecha e confirma uma vez", async () => {
    abrir();
    await userEvent.click(screen.getByRole("button", { name: "Excluir" }));
    expect(onFechar).toHaveBeenCalledTimes(1);
    expect(onConfirmar).toHaveBeenCalledTimes(1);
  });
});
