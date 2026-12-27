import { vi } from "vitest";

/** Faz o navegador dizer que a placa de vídeo tem este nome. */
export function simularPlacaDeVideo(nome = "Apple GPU") {
  const gl = { RENDERER: 1, getExtension: () => null, getParameter: () => nome };
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(gl as unknown as RenderingContext);
}
