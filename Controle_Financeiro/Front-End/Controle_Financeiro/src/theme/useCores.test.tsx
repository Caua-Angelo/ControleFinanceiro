import { act, render, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { expect, it } from "vitest";

import { definirTema } from "../Utils/tema";
import { cores, coresEscuras, letrasEscuras } from "./cores";
import { RegiaoEscura } from "./RegiaoEscura";
import { useCores } from "./useCores";

it("entrega as cores do modo atual e muda junto com ele", () => {
  const { result } = renderHook(() => useCores());
  expect(result.current).toEqual({ cores, letras: cores });

  act(() => definirTema("escuro"));
  expect(result.current).toEqual({ cores: coresEscuras, letras: letrasEscuras });
});

it("dentro de uma região escura, entrega as cores do modo escuro também no modo claro", () => {
  act(() => definirTema("claro"));
  const regiao = ({ children }: { children: ReactNode }) => <RegiaoEscura>{children}</RegiaoEscura>;
  const { result } = renderHook(() => useCores(), { wrapper: regiao });
  expect(result.current).toEqual({ cores: coresEscuras, letras: letrasEscuras });
});

it("a região escura troca as variáveis do CSS só dentro dela", () => {
  act(() => definirTema("claro"));
  const { getByTestId } = render(<RegiaoEscura data-testid="regiao" className="flex" />);
  expect(getByTestId("regiao")).toHaveAttribute("data-tema", "escuro");
  expect(getByTestId("regiao")).toHaveClass("flex");
  expect(document.documentElement).toHaveAttribute("data-tema", "claro");
});
