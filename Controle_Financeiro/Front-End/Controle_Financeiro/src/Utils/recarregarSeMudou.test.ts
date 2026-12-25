import { beforeEach, expect, it, vi } from "vitest";

import { recarregarSeMudou } from "./recarregarSeMudou";

const recarregar = vi.fn();
recarregarSeMudou(recarregar);

function falharAoBaixar() {
  const evento = new Event("vite:preloadError", { cancelable: true });
  window.dispatchEvent(evento);
  return evento;
}

beforeEach(() => {
  recarregar.mockClear();
  sessionStorage.clear();
});

it("recarrega a página quando a tela pedida não existe mais", () => {
  expect(falharAoBaixar().defaultPrevented).toBe(true);
  expect(recarregar).toHaveBeenCalledTimes(1);
});

it("não recarrega em laço quando a falha continua", () => {
  falharAoBaixar();

  expect(falharAoBaixar().defaultPrevented).toBe(false);
  expect(recarregar).toHaveBeenCalledTimes(1);
});
