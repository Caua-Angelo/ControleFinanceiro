import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { consultarCartoes } from "../Services/CartaoService";
import { consultarCategoria } from "../Services/CategoriaService";
import { listarComprasParceladas } from "../Services/CompraParceladaService";
import { listarTransacoes } from "../Services/TransacaoService";
import { getUsuarioLogado } from "../Services/UsuarioService";
import { CATEGORIAS_IMPOSTO, DADOS_IMPOSTO, lancamento } from "../test/dadosDoImposto";
import { baixarArquivo } from "../Utils/baixarArquivo";
import { gerarImpostoExcel } from "../Utils/impostoExcel";
import { gerarImpostoPdf } from "../Utils/impostoPdf";
import { definirMoeda } from "../Utils/moeda";
import { definirValoresVisiveis } from "../Utils/valoresVisiveis";
import { ImpostoDeRenda } from "./ImpostoDeRenda";

vi.mock("../Services/TransacaoService", () => ({ listarTransacoes: vi.fn() }));
vi.mock("../Services/CompraParceladaService", () => ({ listarComprasParceladas: vi.fn() }));
vi.mock("../Services/CartaoService", () => ({ consultarCartoes: vi.fn() }));
vi.mock("../Services/CategoriaService", () => ({ consultarCategoria: vi.fn() }));
vi.mock("../Services/UsuarioService", () => ({ getUsuarioLogado: vi.fn() }));
vi.mock("../Utils/baixarArquivo", () => ({ baixarArquivo: vi.fn() }));
vi.mock("../Utils/impostoExcel", () => ({ gerarImpostoExcel: vi.fn() }));
vi.mock("../Utils/impostoPdf", () => ({ gerarImpostoPdf: vi.fn() }));

const usuario = { id: 1, nome: "Cauã", dataNascimento: "1996-01-01", email: "teste@exemplo.test", emailConfirmado: true };
const card = (name: string) => screen.getByRole("region", { name });
const total = (name: string) => within(card(name)).getByTestId("total").textContent?.replace(/\s/g, " ");

async function abrir() {
  const tela = render(<ImpostoDeRenda />, { wrapper: MemoryRouter });
  await screen.findByRole("region", { name: "Proventos" });
  return tela;
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2027, 2, 10, 12));
  localStorage.clear();
  definirValoresVisiveis(true);
  vi.mocked(getUsuarioLogado).mockResolvedValue(usuario);
  vi.mocked(listarTransacoes).mockResolvedValue(DADOS_IMPOSTO.transacoes);
  vi.mocked(listarComprasParceladas).mockResolvedValue(DADOS_IMPOSTO.compras);
  vi.mocked(consultarCartoes).mockResolvedValue(DADOS_IMPOSTO.cartoes);
  vi.mocked(consultarCategoria).mockResolvedValue(CATEGORIAS_IMPOSTO);
  vi.mocked(gerarImpostoExcel).mockResolvedValue(new Blob());
  vi.mocked(gerarImpostoPdf).mockReturnValue(new Blob());
});

afterEach(() => {
  vi.useRealTimers();
  vi.clearAllMocks();
});

describe("ImpostoDeRenda", () => {
  it("em março, abre no ano anterior com os totais e os avisos", async () => {
    await abrir();

    expect(screen.getByLabelText("Ano")).toHaveValue("2026");
    expect(screen.getByText("Declaração de 2027")).toBeInTheDocument();
    expect(total("Proventos")).toBe("R$ 34,60");
    expect(within(card("Proventos")).getByText("2 pagamentos")).toBeInTheDocument();
    expect(total("Vendas")).toBe("R$ 40.000,01");
    expect(within(card("Vendas")).getAllByText(/^Passou de R\$ 20\.000/)).toHaveLength(1);
    expect(within(card("Vendas")).getByText(/passaram de R\$ 40\.000/)).toBeInTheDocument();
    expect(total("Gastos que podem diminuir o imposto")).toBe("R$ 4.430,00");
    expect(within(card("Gastos que podem diminuir o imposto")).getByText(/vai até R\$ 3\.561,50 por pessoa/)).toBeInTheDocument();
    expect(within(card("Outros valores do ano")).getByText(/vai o valor bruto, que está no informe da empresa/)).toBeInTheDocument();
    expect(screen.getByText(/Não substitui os informes/)).toHaveTextContent(/limites são os da declaração de 2026/);
  });

  it("mostra os valores em reais, qualquer que seja a moeda da conta", async () => {
    definirMoeda("USD");
    await abrir();

    expect(total("Proventos")).toBe("R$ 34,60");
    expect(within(card("Proventos")).getAllByText(/R\$/).length).toBeGreaterThan(0);
    expect(screen.queryByText(/US\$/)).not.toBeInTheDocument();
  });

  it("trocar o ano muda o resumo e avisa a compra do ano anterior", async () => {
    await abrir();
    await userEvent.selectOptions(screen.getByLabelText("Ano"), "2027");

    expect(total("Proventos")).toBe("R$ 2,10");
    expect(screen.getByText("Nenhuma venda neste ano.")).toBeInTheDocument();
    expect(screen.getAllByText("Compra feita em 2026. Confira em que ano declarar.")).toHaveLength(2);
  });

  it("desmarcar tira do total, vai para o arquivo e continua ao reabrir, só nesta conta", async () => {
    const { unmount } = await abrir();
    await userEvent.click(screen.getByRole("checkbox", { name: /Farmácia/ }));
    expect(total("Gastos que podem diminuir o imposto")).toBe("R$ 4.350,00");

    await userEvent.click(screen.getByRole("button", { name: "Baixar PDF" }));
    await vi.waitFor(() => expect(baixarArquivo).toHaveBeenCalledWith(expect.any(Blob), "octapod-imposto-de-renda-2026.pdf"));
    expect(vi.mocked(gerarImpostoPdf).mock.calls[0][1].size).toBe(1);

    unmount();
    const segunda = await abrir();
    expect(screen.getByRole("checkbox", { name: /Farmácia/ })).not.toBeChecked();

    segunda.unmount();
    vi.mocked(getUsuarioLogado).mockResolvedValue({ ...usuario, id: 2 });
    await abrir();
    expect(screen.getByRole("checkbox", { name: /Farmácia/ })).toBeChecked();
  });

  describe("gastos com o mesmo nome", () => {
    beforeEach(() => {
      vi.mocked(listarTransacoes).mockResolvedValue([
        lancamento("2026-06-09", "Saúde", "Farmácia", 60),
        lancamento("2026-07-09", "Saúde", " farmacia", 30),
        lancamento("2026-12-09", "Saúde", "Farmácia", 10),
      ]);
      vi.mocked(listarComprasParceladas).mockResolvedValue([]);
    });

    const grupo = () => screen.getByRole("checkbox", { name: "Farmácia, 3 gastos, de jun a dez" }) as HTMLInputElement;

    it("ficam numa linha só, que marca e desmarca todos", async () => {
      await abrir();
      expect(screen.getAllByRole("checkbox")).toHaveLength(1);
      expect(total("Gastos que podem diminuir o imposto")).toBe("R$ 100,00");

      await userEvent.click(grupo());
      expect(total("Gastos que podem diminuir o imposto")).toBe("R$ 0,00");
      await userEvent.click(grupo());
      expect(total("Gastos que podem diminuir o imposto")).toBe("R$ 100,00");
    });

    it("abrem para desmarcar um só, e a linha mostra que nem todos estão marcados", async () => {
      await abrir();
      await userEvent.click(screen.getByRole("button", { name: "Ver um por um: Farmácia" }));
      await userEvent.click(screen.getByRole("checkbox", { name: /09\/07\/2026/ }));

      expect(total("Gastos que podem diminuir o imposto")).toBe("R$ 70,00");
      expect(grupo().indeterminate).toBe(true);
      expect(screen.getByText(/2 marcados/)).toBeInTheDocument();

      await userEvent.click(grupo());
      expect(total("Gastos que podem diminuir o imposto")).toBe("R$ 100,00");
      expect(grupo().indeterminate).toBe(false);
    });

    it("com compra feita em outro ano, já vêm abertos com o aviso", async () => {
      vi.mocked(listarTransacoes).mockResolvedValue([
        lancamento("2025-12-20", "Saúde", "Dentista", 50, 10),
        lancamento("2026-03-02", "Saúde", "Dentista", 50),
      ]);
      await abrir();

      expect(screen.getByRole("button", { name: "Esconder: Dentista" })).toHaveAttribute("aria-expanded", "true");
      expect(screen.getByText("Compra feita em 2025. Confira em que ano declarar.")).toBeInTheDocument();
    });
  });

  it("baixa o Excel e, se falhar, deixa tentar de novo", async () => {
    vi.spyOn(console, "error").mockImplementationOnce(() => {});
    vi.mocked(gerarImpostoExcel).mockRejectedValueOnce(new Error("falhou"));
    await abrir();
    const botao = screen.getByRole("button", { name: "Baixar Excel" });

    await userEvent.click(botao);
    await vi.waitFor(() => expect(botao).toBeEnabled());
    expect(baixarArquivo).not.toHaveBeenCalled();

    await userEvent.click(botao);
    await vi.waitFor(() => expect(baixarArquivo).toHaveBeenCalledWith(expect.any(Blob), "octapod-imposto-de-renda-2026.xlsx"));
  });

  it("com o olhinho fechado, esconde os valores da conta e avisa sobre o arquivo", async () => {
    definirValoresVisiveis(false);
    await abrir();

    expect(total("Proventos")).toBe("R$ ••••");
    expect(document.body.textContent).not.toMatch(/34,60|5\.500|4\.430|250,00/);
    expect(screen.getByText(/aparecem no arquivo/)).toBeInTheDocument();
  });

  it("se uma consulta falha, não mostra totais nem oferece baixar", async () => {
    vi.spyOn(console, "error").mockImplementationOnce(() => {});
    vi.mocked(consultarCartoes).mockRejectedValue(new Error("fora do ar"));
    render(<ImpostoDeRenda />, { wrapper: MemoryRouter });

    expect(await screen.findByRole("alert")).toHaveTextContent(/Não foi possível carregar/);
    expect(screen.getAllByRole("button").map((botao) => botao.textContent)).toEqual(["← Voltar", "Tentar de novo"]);
  });

  it("sem transações, explica e não oferece baixar", async () => {
    vi.mocked(listarTransacoes).mockResolvedValue([]);
    vi.mocked(listarComprasParceladas).mockResolvedValue([]);
    render(<ImpostoDeRenda />, { wrapper: MemoryRouter });

    expect(await screen.findByText("Ainda não há transações para resumir.")).toBeInTheDocument();
    expect(screen.getAllByRole("button").map((botao) => botao.textContent)).toEqual(["← Voltar"]);
  });
});
