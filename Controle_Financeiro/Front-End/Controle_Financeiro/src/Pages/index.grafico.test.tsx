import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import React, { cloneElement, type ReactElement } from "react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { esperarGraficos } from "../test/interacoes";

// No jsdom o ResponsiveContainer mede 0px e não desenha nada; aqui ele passa um tamanho fixo e as barras
// aparecem sem animação, para o teste conseguir medir a largura delas.
vi.mock("recharts", async (original) => {
  const recharts = await original<typeof import("recharts")>();
  return {
    ...recharts,
    Bar: (props: React.ComponentProps<typeof recharts.Bar>) => <recharts.Bar {...props} isAnimationActive={false} />,
    ResponsiveContainer: ({ children }: { children: ReactElement }) => cloneElement(children, { width: 800, height: 300 } as never),
  };
});
vi.mock("../Services/OrcamentoService", () => ({ listarOrcamentos: vi.fn().mockResolvedValue([]), definirOrcamentos: vi.fn() }));
vi.mock("../Services/MetaService", () => ({ listarMetas: vi.fn().mockResolvedValue([]) }));
vi.mock("../Services/TransacaoService", () => ({ listarTransacoes: vi.fn() }));
vi.mock("../Services/CompraParceladaService", () => ({ listarComprasParceladas: vi.fn() }));
vi.mock("../Services/CartaoService", () => ({ consultarCartoes: vi.fn() }));

import RelatorioFinanceiro from "./index";
import { listarTransacoes } from "../Services/TransacaoService";
import { listarComprasParceladas } from "../Services/CompraParceladaService";
import { consultarCartoes } from "../Services/CartaoService";
import { Finalidade } from "../Types/Finalidade";
import { LARGURA_MAXIMA_BARRA } from "../Utils/barraReceita";

const base = { usuarioId: 1, usuarioNome: "Cauã", categoriaId: 1, categoriaDescricao: "Categoria" };

// A aba Evolução saiu: o gráfico grande abre num modal pelo botão da linha dos gastos da Visão geral.
async function abrirGraficoExpandido() {
  render(
    <MemoryRouter initialEntries={["/"]}>
      <RelatorioFinanceiro />
    </MemoryRouter>,
  );
  await screen.findByRole("tab", { name: /^Cartões · / });
  fireEvent.click(await screen.findByRole("button", { name: "Expandir gráfico de evolução" }));
  await esperarGraficos();
}

describe("gráfico Evolução financeira", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-20T12:00:00"));
    vi.mocked(listarTransacoes).mockResolvedValue([
      { ...base, id: 1, descricao: "Salário", valor: 5000, tipo: 1, finalidadeCategoria: Finalidade.Receita, data: "2026-12-05T00:00:00" },
      { ...base, id: 2, descricao: "Mercado", valor: 3000, tipo: 2, finalidadeCategoria: Finalidade.Despesa, data: "2026-12-10T00:00:00" },
      { ...base, id: 3, descricao: "Tesouro", valor: 1000, tipo: 3, finalidadeCategoria: Finalidade.Investimento, data: "2026-12-12T00:00:00" },
    ]);
    vi.mocked(listarComprasParceladas).mockResolvedValue([]);
    vi.mocked(consultarCartoes).mockResolvedValue([]);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("desenha a coluna de receita/despesa e a barra de investimento com a mesma largura", async () => {
    await abrirGraficoExpandido();

    const grafico = await screen.findByTestId("grafico-evolucao");
    await waitFor(() => expect(grafico.querySelectorAll(".recharts-bar-rectangle path").length).toBe(3));

    const larguras = [...grafico.querySelectorAll(".recharts-bar-rectangle path")].map((barra) => barra.getAttribute("width"));
    // Despesa (vermelho), receita que sobrou (verde) e investimento (azul): todas com a mesma largura.
    expect(new Set(larguras).size).toBe(1);
    expect(Number(larguras[0])).toBeGreaterThan(0);
    expect(Number(larguras[0])).toBeLessThanOrEqual(LARGURA_MAXIMA_BARRA);
  }, 20000);

  it("escolhe o mês no Período ao clicar na coluna do gráfico", async () => {
    await abrirGraficoExpandido();

    const grafico = await screen.findByTestId("grafico-evolucao");
    await waitFor(() => expect(grafico.querySelectorAll(".recharts-bar-rectangle path").length).toBe(3));

    // Sem lançamento no futuro, o gráfico expandido vai de julho a dezembro/2026: 6 colunas em 800px (~133px cada,
    // a partir da margem esquerda de 0); a 5ª (x entre 533 e 667) é novembro/2026.
    const superficie = grafico.querySelector(".recharts-wrapper") as HTMLElement;
    fireEvent.mouseMove(superficie, { clientX: 600, clientY: 150 });
    // O Recharts marca o mês sob o mouse no quadro seguinte; o clique vem depois.
    await new Promise((fim) => setTimeout(fim, 100));
    fireEvent.click(superficie, { clientX: 600, clientY: 150 });

    await waitFor(() => expect(document.getElementById("select-mes")).toHaveTextContent("Novembro de 2026"));
    // O clique também abre a caixinha com os dados de novembro, e o modal continua aberto.
    expect(screen.getByRole("dialog", { name: /novembro de 2026/i })).toHaveTextContent("Receitas");
    expect(screen.getByRole("dialog", { name: "Evolução financeira" })).toBeInTheDocument();
  }, 20000);
});

describe("gráfico Fatura total por mês", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-20T12:00:00"));
    vi.mocked(listarTransacoes).mockResolvedValue([]);
    vi.mocked(consultarCartoes).mockResolvedValue([{ id: 10, nome: "Nubank", imagem: "nubank.png", diaFechamento: 28, diaVencimento: 5 }]);
    vi.mocked(listarComprasParceladas).mockResolvedValue([
      {
        id: 1,
        descricao: "Notebook",
        valorTotal: 2000,
        quantidadeParcelas: 2,
        dataCompra: "2026-11-03T00:00:00",
        cartaoId: 10,
        categoriaId: 1,
        parcelas: [
          { id: 11, numero: 1, valor: 1000, dataVencimento: "2026-11-10T00:00:00", paga: true },
          { id: 12, numero: 2, valor: 1000, dataVencimento: "2026-12-10T00:00:00", paga: false },
        ],
      },
    ]);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("o mês já pago mostra a coluna com o valor cheio", async () => {
    render(
      <MemoryRouter initialEntries={["/?aba=cartoes"]}>
        <RelatorioFinanceiro />
      </MemoryRouter>,
    );

    const grafico = await screen.findByTestId("grafico-fatura");
    // Novembro (paga) e dezembro (em aberto) têm o mesmo valor: duas colunas da mesma altura.
    await waitFor(() => expect(grafico.querySelectorAll(".recharts-bar-rectangle path")).toHaveLength(2));
    const alturas = [...grafico.querySelectorAll(".recharts-bar-rectangle path")].map((barra) => Number(barra.getAttribute("height")));
    expect(alturas[0]).toBeGreaterThan(0);
    expect(alturas[0]).toBe(alturas[1]);
  }, 20000);

  it("tem o próprio período, que não muda o da linha dos gastos", async () => {
    render(
      <MemoryRouter initialEntries={["/?aba=cartoes"]}>
        <RelatorioFinanceiro />
      </MemoryRouter>,
    );
    const meses = () => within(screen.getByTestId("meses-fatura")).getAllByRole("button");
    await screen.findByTestId("grafico-fatura");
    expect(meses()).toHaveLength(6);

    fireEvent.click(screen.getByRole("button", { name: "Período do gráfico de faturas: jul/26 a dez/26" }));
    fireEvent.click(screen.getByRole("button", { name: "24m" }));
    expect(meses()).toHaveLength(24);
    expect(meses()[0]).toHaveTextContent("Ver janeiro de 2025");

    fireEvent.click(screen.getByRole("tab", { name: "Visão geral" }));
    expect(await screen.findByRole("button", { name: "Período da linha dos gastos: jul/26 a dez/26" })).toBeInTheDocument();
  }, 20000);

  it("ao passar o mouse num mês, mostra a dica sem marcar a coluna inteira", async () => {
    render(
      <MemoryRouter initialEntries={["/?aba=cartoes"]}>
        <RelatorioFinanceiro />
      </MemoryRouter>,
    );

    const grafico = await screen.findByTestId("grafico-fatura");
    await waitFor(() => expect(grafico.querySelectorAll(".recharts-bar-rectangle path")).toHaveLength(2));
    fireEvent.mouseMove(grafico.querySelector(".recharts-wrapper")!, { clientX: 400, clientY: 100 });

    await waitFor(() => expect(grafico.querySelector(".recharts-tooltip-wrapper")).toHaveTextContent("Fatura total"));
    expect(grafico.querySelector(".recharts-tooltip-cursor")).toBeNull();
  }, 20000);
});
