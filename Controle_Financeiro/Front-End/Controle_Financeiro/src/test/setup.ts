import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";
import { descartarRespostas } from "../Services/respostasRecentes";

// Os pagamentos de fatura vêm junto com os lançamentos em quase toda tela. Sem pagamento, por padrão;
// quem testa os pagamentos troca a resposta com vi.mocked.
vi.mock("../Services/PagamentoFaturaService", () => ({
  listarPagamentosFatura: vi.fn().mockResolvedValue([]),
  registrarPagamentoFatura: vi.fn(),
  excluirPagamentoFatura: vi.fn(),
}));

// O jsdom não implementa ResizeObserver, usado pelo ResponsiveContainer do Recharts.
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

if (!("ResizeObserver" in globalThis)) {
  (globalThis as unknown as { ResizeObserver: typeof ResizeObserverStub }).ResizeObserver = ResizeObserverStub;
}

// O jsdom não rola a página; quem testa a rolagem troca esta função.
if (typeof window !== "undefined") window.scrollTo = () => {};

// Falta o IntersectionObserver. O matchMedia do jsdom responde que nada combina, então é trocado sempre:
// aqui os testes rodam como num aparelho com "reduzir movimento", para nada ficar no meio de uma animação; quem testa animação usa simularTela, de test/tela.ts.
if (!("IntersectionObserver" in globalThis)) {
  (globalThis as unknown as { IntersectionObserver: typeof ResizeObserverStub }).IntersectionObserver = ResizeObserverStub;
}
if (typeof window !== "undefined") {
  window.matchMedia = ((media: string) => ({
    matches: media.includes("prefers-reduced-motion"),
    media,
    addEventListener() {},
    removeEventListener() {},
  })) as unknown as typeof window.matchMedia;
}

// A captura do ponteiro do jsdom recusa os toques simulados pelos testes, que não têm um ponteiro ativo.
Element.prototype.setPointerCapture = () => {};
Element.prototype.releasePointerCapture = () => {};
Element.prototype.hasPointerCapture = () => false;

// Sem WebGL: os componentes desenhados em canvas mostram a versão parada.
HTMLCanvasElement.prototype.getContext = () => null;

afterEach(() => {
  cleanup();
  localStorage.clear();
  sessionStorage.clear();
  descartarRespostas();
  delete document.documentElement.dataset.tema;
});
