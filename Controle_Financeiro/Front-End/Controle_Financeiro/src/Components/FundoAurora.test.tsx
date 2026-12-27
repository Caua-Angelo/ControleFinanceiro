import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { LoginPage } from "../Pages/LoginPage";
import { existe } from "../test/arquivos";
import { FundoAurora } from "./FundoAurora";
import Layout from "./layout";

// O jsdom não tem WebGL: sem ele, a Aurora não desenha e fica a cor de fundo.
beforeEach(() => {
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
});

describe("FundoAurora", () => {
  it("não recebe cliques nem é lido por leitores de tela", () => {
    render(<FundoAurora />);
    expect(screen.getByTestId("fundo-aurora")).toHaveClass("pointer-events-none", "-z-10");
    expect(screen.getByTestId("fundo-aurora")).toHaveAttribute("aria-hidden", "true");
  });

  it.each([
    ["nas telas logadas sem placa de vídeo", <Layout />],
    ["no login", <LoginPage />],
  ])("aparece %s, sobre o azul da paleta", (_, tela) => {
    render(<MemoryRouter>{tela}</MemoryRouter>);
    expect(screen.getByTestId("fundo-aurora").parentElement).toHaveClass("relative", "isolate", "bg-oceano");
  });

  it("guarda a licença do React Bits junto do código copiado", () => {
    expect(existe("src/Components/reactBits/LICENCA.md")).toBe(true);
  });
});
