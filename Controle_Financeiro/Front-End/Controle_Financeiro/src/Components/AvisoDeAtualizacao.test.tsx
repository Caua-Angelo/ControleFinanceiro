import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AvisoDeAtualizacao, TEMPO_DO_AVISO } from "./AvisoDeAtualizacao";

const aviso = () => screen.getByRole("status");
const icone = () => aviso().querySelector("[aria-hidden=true]");
const passar = (tempo: number) => act(() => vi.advanceTimersByTime(tempo));

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

describe("AvisoDeAtualizacao", () => {
  it("fica pelo menos 1 segundo na tela, mesmo se a API responder antes", () => {
    const { rerender } = render(<AvisoDeAtualizacao atualizando dadosDe={null} />);
    passar(200);
    rerender(<AvisoDeAtualizacao atualizando={false} dadosDe={null} />);

    passar(TEMPO_DO_AVISO - 201);
    expect(aviso()).toHaveTextContent("Atualizando...");
    passar(1);
    expect(aviso()).toBeEmptyDOMElement();
  });

  it("continua até a resposta, se ela demorar, e some na hora", () => {
    const { rerender } = render(<AvisoDeAtualizacao atualizando dadosDe={null} />);
    passar(TEMPO_DO_AVISO * 5);
    expect(aviso()).toHaveTextContent("Atualizando...");

    rerender(<AvisoDeAtualizacao atualizando={false} dadosDe={null} />);
    expect(aviso()).toBeEmptyDOMElement();
  });

  it("não aparece se não há o que atualizar", () => {
    render(<AvisoDeAtualizacao atualizando={false} dadosDe={null} />);

    expect(aviso()).toBeEmptyDOMElement();
  });

  it("depois de uma falha diz de quando são os dados, sem o ícone", () => {
    render(<AvisoDeAtualizacao atualizando={false} dadosDe={new Date(2026, 11, 26, 14, 30).getTime()} />);

    expect(aviso()).toHaveTextContent("Dados de 26/12 às 14:30");
    expect(icone()).toBeNull();
  });

  it("o ícone só gira para quem não pediu menos movimento, e o aviso não recebe cliques", () => {
    render(<AvisoDeAtualizacao atualizando dadosDe={null} />);

    expect(icone()).toHaveClass("motion-safe:animate-spin");
    expect(icone()).not.toHaveClass("animate-spin");
    expect(aviso()).toHaveClass("pointer-events-none", "absolute");
  });

  it("fica por cima do cabeçalho, para a etiqueta aparecer inteira no celular", () => {
    render(<AvisoDeAtualizacao atualizando dadosDe={null} />);

    expect(aviso()).toHaveClass("z-51");
  });
});
