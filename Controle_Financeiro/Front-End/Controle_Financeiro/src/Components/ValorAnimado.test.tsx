import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { simularTela } from "../test/tela";
import { formatarValor } from "../Utils/formatarValor";
import { ValorAnimado } from "./ValorAnimado";

beforeEach(() => vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance"] }));
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const passar = (ms: number) => act(() => vi.advanceTimersByTime(ms));

describe("ValorAnimado", () => {
  it("espera aparecer na tela e conta de zero até o valor exato", () => {
    const tela = simularTela();
    const { container } = render(<ValorAnimado valor={3466.34} />);
    expect(container).toHaveTextContent("R$ 0,00");

    tela.continuarForaDaTela();
    passar(2000);
    expect(container).toHaveTextContent("R$ 0,00");

    tela.entrarNaTela();
    passar(400);
    expect(container).not.toHaveTextContent("R$ 0,00");
    expect(container).not.toHaveTextContent("R$ 3.466,34");

    passar(1500);
    expect(container.textContent).toBe(formatarValor(3466.34));
  });

  it("sem centavos, conta e termina em reais inteiros", () => {
    const tela = simularTela();
    const { container } = render(<ValorAnimado valor={3466.34} semCentavos />);
    tela.entrarNaTela();
    passar(400);
    expect(container.textContent).not.toContain(",");
    passar(1500);
    expect(container).toHaveTextContent("R$ 3.466");
  });

  it("parte do número que está na tela quando o valor muda", () => {
    const tela = simularTela();
    const { container, rerender } = render(<ValorAnimado valor={1000} />);
    tela.entrarNaTela();
    passar(2000);

    rerender(<ValorAnimado valor={1500} />);
    expect(container.textContent).toBe(formatarValor(1000));
    tela.entrarNaTela();
    passar(2000);
    expect(container.textContent).toBe(formatarValor(1500));
  });

  it("esconde o valor na hora com o olhinho, mesmo no meio da contagem", () => {
    const tela = simularTela();
    const { container, rerender } = render(<ValorAnimado valor={-50} />);
    tela.entrarNaTela();
    passar(300);

    rerender(<ValorAnimado valor={-50} oculto />);
    passar(2000);
    expect(container.textContent).toBe("R$ ••••");

    rerender(<ValorAnimado valor={-50} />);
    expect(container.textContent).toBe(formatarValor(-50));
  });

  it("mostra o valor direto com movimento reduzido", () => {
    simularTela({ movimentoReduzido: true });
    const { container } = render(<ValorAnimado valor={10} />);
    expect(container.textContent).toBe(formatarValor(10));
  });
});
