import { act, renderHook } from "@testing-library/react";
import { expect, it } from "vitest";

import { definirTema } from "../Utils/tema";
import { cores, coresEscuras, letrasEscuras } from "./cores";
import { useCores } from "./useCores";

it("entrega as cores do modo atual e muda junto com ele", () => {
  const { result } = renderHook(() => useCores());
  expect(result.current).toEqual({ cores, letras: cores });

  act(() => definirTema("escuro"));
  expect(result.current).toEqual({ cores: coresEscuras, letras: letrasEscuras });
});
