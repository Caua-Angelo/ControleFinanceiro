import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ComprasParceladas } from "./ComprasParceladas";
import type { CompraParceladaResponse } from "../Types/CompraParceladaResponse";
import { definirValoresVisiveis } from "../Utils/valoresVisiveis";

function compra(id: number, descricao: string, total: number, pagas: number[]): CompraParceladaResponse {
  return {
    id,
    descricao,
    valorTotal: total * 100,
    quantidadeParcelas: total,
    dataCompra: "2026-08-20T00:00:00",
    cartaoId: 10,
    categoriaId: 2,
    // Fora de ordem de propósito: o carnê ordena pelo número.
    parcelas: Array.from({ length: total }, (_, i) => ({
      id: id * 100 + i + 1,
      numero: i + 1,
      valor: 100,
      dataVencimento: `2026-09-${String((i % 28) + 1).padStart(2, "0")}T00:00:00`,
      paga: pagas.includes(i + 1),
    })).reverse(),
  };
}

const NOTEBOOK = compra(1, "Notebook", 4, [1, 2]);
const GELADEIRA = compra(2, "Geladeira", 3, []);

function propriedades(compras = [NOTEBOOK, GELADEIRA]) {
  return {
    compras,
    quantidade: compras.length,
    totalEmAberto: 500,
    cartoes: [{ id: 10, nome: "Nubank", imagem: "nubank.png", diaFechamento: 10, diaVencimento: 17 }],
    parcelasProcessando: [] as number[],
    excluindoId: null,
    edicaoBloqueada: false,
    onAlternarPagamento: vi.fn(),
    onEditar: vi.fn(),
    onExcluir: vi.fn(),
  };
}

function telaPequena() {
  vi.stubGlobal("matchMedia", (consulta: string) => ({
    matches: consulta.includes("max-width"),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
}

const carne = (nome: string) => screen.queryByRole("region", { name: `Carnê de ${nome}` });

afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
});

describe("ComprasParceladas: lista e carnê", () => {
  it("separa as compras por uma linha fina, sem caixa, e marca a escolhida com um fundo leve", () => {
    render(<ComprasParceladas {...propriedades()} />);
    const escolhida = screen.getByRole("button", { pressed: true });
    expect(escolhida).toHaveClass("bg-espuma");
    expect(screen.getAllByRole("button", { pressed: false })[0]).not.toHaveClass("bg-espuma");
    const lista = escolhida.closest("ul")!;
    expect(lista).toHaveClass("divide-y", "divide-borda");
    expect(lista.parentElement!.className).not.toMatch(/rounded|border/);
  });

  it("abre o carnê da primeira compra e troca ao escolher outra", async () => {
    render(<ComprasParceladas {...propriedades()} />);

    expect(carne("Notebook")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Notebook/ })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: /^Notebook/ })).toHaveTextContent("2 de 4 pagas");

    await userEvent.click(screen.getByRole("button", { name: /^Geladeira/ }));
    expect(carne("Geladeira")).toBeInTheDocument();
    expect(carne("Notebook")).not.toBeInTheDocument();
  });

  it("volta para a primeira compra quando a escolhida sai da página", async () => {
    const { rerender } = render(<ComprasParceladas {...propriedades()} />);
    await userEvent.click(screen.getByRole("button", { name: /^Geladeira/ }));

    rerender(<ComprasParceladas {...propriedades([NOTEBOOK])} />);
    expect(carne("Notebook")).toBeInTheDocument();
  });

  it("mostra as folhas em ordem, com a próxima em destaque", () => {
    render(<ComprasParceladas {...propriedades()} />);

    const folhas = within(carne("Notebook")!).getAllByRole("listitem");
    expect(folhas.map((folha) => folha.dataset.estado)).toEqual(["paga", "paga", "proxima", "aberta"]);
    expect(folhas[0]).toHaveTextContent("1Pago01/09/2026R$ 100,00");
    expect(folhas[3]).toHaveTextContent("4Pagar04/09/2026R$ 100,00");
  });

  it("mostra Quitada e nenhuma folha em destaque quando tudo foi pago", () => {
    render(<ComprasParceladas {...propriedades([compra(3, "Fogão", 2, [1, 2])])} />);

    expect(screen.getByRole("button", { name: /^Fogão/ })).toHaveTextContent("Toda paga");
    expect(within(carne("Fogão")!).getAllByRole("listitem").every((folha) => folha.dataset.estado === "paga")).toBe(true);
  });

  it("esconde todos os valores com o olhinho e mantém datas e progresso", () => {
    definirValoresVisiveis(false);
    const { container } = render(<ComprasParceladas {...propriedades()} />);

    expect(container.textContent).not.toMatch(/R\$\s*\d/);
    expect(container).toHaveTextContent("R$ ••••");
    expect(container).toHaveTextContent("01/09/2026");
    expect(container).toHaveTextContent("2 de 4 pagas");
  });
});

describe("ComprasParceladas: ações", () => {
  it("paga a próxima, adianta uma futura e reabre uma paga", async () => {
    const props = propriedades();
    render(<ComprasParceladas {...props} />);

    await userEvent.click(screen.getByRole("button", { name: "Pagar parcela 3 de 4" }));
    await userEvent.click(screen.getByRole("button", { name: "Pagar parcela 4 de 4" }));
    await userEvent.click(screen.getByRole("button", { name: "Desfazer o pagamento da parcela 1 de 4" }));

    expect(props.onAlternarPagamento.mock.calls).toEqual([
      [103, false],
      [104, false],
      [101, true],
    ]);
  });

  it("trava a folha enquanto salva", () => {
    render(<ComprasParceladas {...propriedades()} parcelasProcessando={[103]} />);

    expect(screen.getByRole("button", { name: "Pagar parcela 3 de 4" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Pagar parcela 4 de 4" })).toBeEnabled();
  });

  it("deixa editar e excluir qualquer compra, também com parcela paga", async () => {
    const props = propriedades();
    render(<ComprasParceladas {...props} />);

    await userEvent.click(screen.getByRole("button", { name: "Editar compra" }));
    expect(props.onEditar).toHaveBeenLastCalledWith(NOTEBOOK);
    await userEvent.click(screen.getByRole("button", { name: "Excluir compra" }));
    expect(props.onExcluir).toHaveBeenCalledWith(NOTEBOOK);

    await userEvent.click(screen.getByRole("button", { name: /^Geladeira/ }));
    await userEvent.click(screen.getByRole("button", { name: "Editar compra" }));
    expect(props.onEditar).toHaveBeenLastCalledWith(GELADEIRA);
  });
});

describe("ComprasParceladas: celular", () => {
  it("abre o carnê dentro da compra tocada e fecha ao tocar de novo", async () => {
    telaPequena();
    render(<ComprasParceladas {...propriedades()} />);

    const geladeira = screen.getByRole("button", { name: /^Geladeira/ });
    await userEvent.click(geladeira);
    expect(geladeira).toHaveAttribute("aria-expanded", "true");
    expect(geladeira.closest("li")).toContainElement(carne("Geladeira"));
    expect(carne("Notebook")).not.toBeInTheDocument();
    expect(carne("Geladeira")).toHaveTextContent("Comprado em 20/08/2026 por R$ 300,00");
    expect(within(carne("Geladeira")!).getByRole("button", { name: "Editar compra" })).toBeEnabled();

    await userEvent.click(geladeira);
    expect(geladeira).toHaveAttribute("aria-expanded", "false");
    expect(carne("Geladeira")).not.toBeInTheDocument();

    await userEvent.click(geladeira);
    expect(carne("Geladeira")).toBeInTheDocument();
  });

  it("mostra o dia útil do pagamento e o vencimento original só quando a data muda", () => {
    const sofa = compra(4, "Sofá", 2, []);
    sofa.parcelas = [
      { id: 1, numero: 1, valor: 100, dataVencimento: "2027-01-10T00:00:00", paga: false },
      { id: 2, numero: 2, valor: 100, dataVencimento: "2027-02-10", paga: false },
    ];
    render(<ComprasParceladas {...propriedades([sofa])} />);

    const folhas = within(carne("Sofá")!).getAllByRole("listitem");
    expect(folhas[0]).toHaveTextContent("1Pagar11/01/2027vence 10/01R$ 100,00");
    expect(folhas[1]).toHaveTextContent("2Pagar10/02/2027R$ 100,00");
  });
});

describe("ComprasParceladas: fatura paga", () => {
  const SOFA: CompraParceladaResponse = {
    id: 9,
    descricao: "Sofá",
    valorTotal: 300,
    quantidadeParcelas: 3,
    dataCompra: "2026-11-20T00:00:00",
    cartaoId: 10,
    categoriaId: 2,
    parcelas: ["2026-12", "2027-01", "2027-02"].map((mes, i) => ({ id: 900 + i, numero: i + 1, valor: 100, dataVencimento: `${mes}-17T00:00:00`, paga: i === 0 })),
  };

  it("a parcela de uma fatura toda paga aparece paga com a fatura, sem desfazer pelo carimbo, e o destaque passa para a seguinte", () => {
    const { rerender } = render(<ComprasParceladas {...propriedades([SOFA])} faturasPagas={new Set(["10-2027-01"])} />);

    const folhas = within(carne("Sofá")!).getAllByRole("listitem");
    expect(folhas.map((folha) => folha.dataset.estado)).toEqual(["paga", "paga", "proxima"]);
    expect(folhas[1]).toHaveTextContent("Paga coma fatura");
    expect(within(folhas[1]).queryByRole("button")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Sofá/ })).toHaveTextContent("2 de 3 pagas");
    expect(screen.getByRole("button", { name: /^Sofá/ })).toHaveTextContent(/R\$\s100,00/);

    // Excluído o pagamento, a fatura deixa de estar paga e a folha volta a ficar em aberto.
    rerender(<ComprasParceladas {...propriedades([SOFA])} faturasPagas={new Set()} />);
    expect(within(carne("Sofá")!).getAllByRole("listitem").map((folha) => folha.dataset.estado)).toEqual(["paga", "proxima", "aberta"]);
  });
});
