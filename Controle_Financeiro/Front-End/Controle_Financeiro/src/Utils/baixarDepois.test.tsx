import { render, screen } from "@testing-library/react";
import { Suspense } from "react";
import { expect, it, vi } from "vitest";

import { baixarDepois } from "./baixarDepois";

const Janela = ({ nome }: { nome: string }) => <p>Janela {nome}</p>;

it("com o código já baixado, abre direto, sem mostrar Carregando", async () => {
  const importar = vi.fn(async () => Janela);
  const Parte = baixarDepois(importar);
  await Parte.baixar();
  const espera = vi.fn(() => null);
  const Espera = espera;

  render(<Suspense fallback={<Espera />}><Parte nome="Limites" /></Suspense>);

  expect(screen.getByText("Janela Limites")).toBeInTheDocument();
  expect(espera).not.toHaveBeenCalled();
  expect(importar).toHaveBeenCalledTimes(1);
});

it("sem o código, mostra Carregando até ele chegar", async () => {
  const Parte = baixarDepois(async () => Janela);

  render(<Suspense fallback={<p>Carregando...</p>}><Parte nome="Limites" /></Suspense>);

  expect(screen.getByText("Carregando...")).toBeInTheDocument();
  expect(await screen.findByText("Janela Limites")).toBeInTheDocument();
});

it("uma falha no download não impede de tentar de novo", async () => {
  const importar = vi.fn(async () => Janela).mockRejectedValueOnce(new Error("sem internet"));
  const Parte = baixarDepois(importar);
  await expect(Parte.baixar()).rejects.toThrow("sem internet");

  render(<Suspense fallback={null}><Parte nome="Limites" /></Suspense>);

  expect(await screen.findByText("Janela Limites")).toBeInTheDocument();
});
