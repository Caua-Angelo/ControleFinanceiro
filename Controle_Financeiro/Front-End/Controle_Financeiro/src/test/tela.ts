import { act } from "@testing-library/react";
import { vi } from "vitest";

/** Liga as animações no jsdom, que não tem IntersectionObserver. `entrarNaTela` avisa quem espera aparecer. */
export function simularTela({ movimentoReduzido = false } = {}) {
  const observadores = new Set<{ alvo?: Element; avisar: IntersectionObserverCallback }>();

  class ObservadorDeTeste {
    registro: { alvo?: Element; avisar: IntersectionObserverCallback };
    constructor(avisar: IntersectionObserverCallback) {
      this.registro = { avisar };
      observadores.add(this.registro);
    }
    observe(alvo: Element) {
      this.registro.alvo = alvo;
    }
    disconnect() {
      observadores.delete(this.registro);
    }
  }
  vi.stubGlobal("IntersectionObserver", ObservadorDeTeste);
  vi.stubGlobal("matchMedia", (media: string) => ({
    matches: movimentoReduzido && media.includes("prefers-reduced-motion"),
    media,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));

  const avisar = (isIntersecting: boolean) =>
    act(() => [...observadores].forEach(({ alvo, avisar }) => avisar([{ isIntersecting, target: alvo } as IntersectionObserverEntry], {} as IntersectionObserver)));

  return { entrarNaTela: () => avisar(true), continuarForaDaTela: () => avisar(false), esperando: () => observadores.size };
}

/** Faz a tela ter largura de celular. Desfaça com vi.unstubAllGlobals. */
export function simularCelular() {
  vi.stubGlobal("matchMedia", (media: string) => ({
    matches: media.includes("639px") || media.includes("767px") || media.includes("prefers-reduced-motion"),
    media,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
}
