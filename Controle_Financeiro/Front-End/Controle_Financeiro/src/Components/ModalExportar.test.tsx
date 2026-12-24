import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import toast from "react-hot-toast";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ModalExportar } from "./ModalExportar";
import { consultarCategoria } from "../Services/CategoriaService";
import { baixarArquivo } from "../Utils/baixarArquivo";
import { gerarExcel } from "../Utils/exportarExcel";
import { gerarPdf } from "../Utils/exportarPdf";
import { definirValoresVisiveis } from "../Utils/valoresVisiveis";
import { CATEGORIAS, DADOS } from "../test/dadosDoRelatorio";

vi.mock("../Services/CategoriaService", () => ({ consultarCategoria: vi.fn() }));
vi.mock("../Utils/baixarArquivo", () => ({ baixarArquivo: vi.fn() }));
vi.mock("../Utils/exportarExcel", () => ({ gerarExcel: vi.fn() }));
vi.mock("../Utils/exportarPdf", () => ({ gerarPdf: vi.fn() }));

const EXCEL = new Blob(["excel"]);
const PDF = new Blob(["pdf"]);
const onFechar = vi.fn();

function renderizar(props: Partial<Parameters<typeof ModalExportar>[0]> = {}) {
  render(<ModalExportar {...DADOS} mesDaTela="2026-12" dadosCompletos onFechar={onFechar} {...props} />);
  return userEvent.setup();
}
const botao = (name: string) => screen.getByRole("button", { name });

beforeEach(() => {
  vi.mocked(consultarCategoria).mockResolvedValue(CATEGORIAS);
  vi.mocked(gerarExcel).mockResolvedValue(EXCEL);
  vi.mocked(gerarPdf).mockReturnValue(PDF);
});

afterEach(() => {
  act(() => definirValoresVisiveis(true));
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

describe("ModalExportar", () => {
  it("começa no mês da tela e baixa o Excel dele", async () => {
    const user = renderizar();
    expect(screen.getByLabelText("Qual mês")).toHaveValue("2026-12");
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Janeiro de 2027", "Dezembro de 2026", "Novembro de 2026"]);

    await user.click(botao("Baixar"));

    await vi.waitFor(() => expect(baixarArquivo).toHaveBeenCalledWith(EXCEL, "octapod-2026-12.xlsx"));
    const relatorio = vi.mocked(gerarExcel).mock.calls[0][0];
    expect(relatorio.totais.despesas).toBe(560.45);
    expect(relatorio.linhas.find((l) => l.descricao === "Notebook (1/2)")?.categoria).toBe("Eletrônicos");
    expect(onFechar).toHaveBeenCalled();
  });

  it("baixa o PDF de um ano", async () => {
    const user = renderizar();
    await user.click(botao("Ano"));
    expect(screen.getByLabelText("Qual ano")).toHaveValue("2026");
    await user.click(botao("PDF"));
    await user.click(botao("Baixar"));

    await vi.waitFor(() => expect(baixarArquivo).toHaveBeenCalledWith(PDF, "octapod-2026.pdf"));
    expect(gerarExcel).not.toHaveBeenCalled();
  });

  it("sem lançamento no mês da tela, começa no mais próximo antes dele", () => {
    renderizar({ mesDaTela: "2027-05" });
    expect(screen.getByLabelText("Qual mês")).toHaveValue("2027-01");
  });

  it("sem lançamentos, ou com dados incompletos, explica e não oferece baixar", () => {
    renderizar({ transacoes: [], compras: [] });
    expect(screen.getByText("Ainda não há lançamentos para exportar.")).toBeInTheDocument();
    renderizar({ dadosCompletos: false });
    expect(screen.getByText(/Não foi possível carregar todos os lançamentos/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Baixar" })).not.toBeInTheDocument();
  });

  it("com o olhinho fechado avisa que os valores aparecem no arquivo", () => {
    renderizar();
    expect(screen.queryByText(/aparecem no arquivo/)).not.toBeInTheDocument();
    act(() => definirValoresVisiveis(false));
    expect(screen.getByText(/aparecem no arquivo/)).toBeInTheDocument();
  });

  it("enquanto gera, não aceita outro toque nem fecha com Esc", async () => {
    let terminar: (arquivo: Blob) => void = () => {};
    vi.mocked(gerarExcel).mockReturnValue(new Promise((resolve) => (terminar = resolve)));
    const user = renderizar();
    await user.dblClick(botao("Baixar"));

    expect(await screen.findByRole("button", { name: "Gerando..." })).toBeDisabled();
    await user.keyboard("{Escape}");
    expect(onFechar).not.toHaveBeenCalled();

    terminar(EXCEL);
    await vi.waitFor(() => expect(baixarArquivo).toHaveBeenCalledTimes(1));
  });

  it("quando falha, avisa e deixa tentar de novo", async () => {
    const erro = vi.spyOn(toast, "error");
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(gerarExcel).mockRejectedValue(new Error("falhou"));
    const user = renderizar();
    await user.click(botao("Baixar"));

    await vi.waitFor(() => expect(erro).toHaveBeenCalledWith("Não foi possível gerar o arquivo. Tente de novo."));
    expect(botao("Baixar")).toBeEnabled();
    expect(baixarArquivo).not.toHaveBeenCalled();
  });
});
