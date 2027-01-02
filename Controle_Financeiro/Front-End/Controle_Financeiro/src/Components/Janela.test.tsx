import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { useDialogo } from "../Utils/useDialogo";
import { Janela } from "./Janela";

function Teste({ confirmacao = false, ocupado = false, onFechar = vi.fn(), onEnviar }: { confirmacao?: boolean; ocupado?: boolean; onFechar?: () => void; onEnviar?: () => void }) {
  const { dialogo, fechar } = useDialogo({ onFechar });
  return (
    <Janela dialogo={dialogo} titulo="Editar meta" onFechar={confirmacao ? undefined : fechar} ocupado={ocupado} onEnviar={onEnviar} informacao="Vale a partir de hoje.">
      <button type="submit">Salvar</button>
    </Janela>
  );
}

it("tem o fundo com desfoque, o título de 24px e o X", () => {
  const onFechar = vi.fn();
  render(<Teste onFechar={onFechar} />);

  expect(screen.getByRole("dialog", { name: "Editar meta" })).toHaveClass("bg-abismo/55", "backdrop-blur-sm");
  expect(screen.getByRole("heading", { name: "Editar meta" })).toHaveClass("text-2xl");
  expect(screen.getByRole("button", { name: /^Sobre/ })).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Fechar" }));
  expect(onFechar).toHaveBeenCalled();
});

it("a pergunta de confirmação tem título menor e não tem o X", () => {
  render(<Teste confirmacao />);

  expect(screen.getByRole("heading", { name: "Editar meta" })).toHaveClass("text-xl");
  expect(screen.queryByRole("button", { name: "Fechar" })).toBeNull();
});

it("com onEnviar é um formulário, que não envia de novo enquanto salva", () => {
  const onEnviar = vi.fn();
  const { rerender } = render(<Teste onEnviar={onEnviar} />);
  const formulario = screen.getByRole("button", { name: "Salvar" }).closest("form")!;

  fireEvent.submit(formulario);
  expect(onEnviar).toHaveBeenCalledTimes(1);

  rerender(<Teste onEnviar={onEnviar} ocupado />);
  fireEvent.submit(formulario);
  expect(onEnviar).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("button", { name: "Fechar" })).toBeDisabled();
});
