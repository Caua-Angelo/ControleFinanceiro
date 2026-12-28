import { useState } from "react";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import toast from "react-hot-toast";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CardOrcamento } from "./CardOrcamento";
import { ModalLimites } from "./ModalLimites";
import { consultarCategoria } from "../Services/CategoriaService";
import { definirOrcamentos, listarOrcamentos } from "../Services/OrcamentoService";
import { Finalidade } from "../Types/Finalidade";
import type { ReceitaDosLimites } from "../Utils/orcamento";
import { useLimites } from "../Utils/useLimites";
import { definirValoresVisiveis } from "../Utils/valoresVisiveis";
import { erroDaApi } from "../test/erroDaApi";

vi.mock("../Services/OrcamentoService", () => ({ listarOrcamentos: vi.fn(), definirOrcamentos: vi.fn() }));
vi.mock("../Services/CategoriaService", () => ({ consultarCategoria: vi.fn() }));

const DESPESAS = [
  { categoriaId: 1, valor: 860 },
  { categoriaId: 2, valor: 120 },
  { categoriaId: 3, valor: 270 },
];

const DEZEMBRO: ReceitaDosLimites = { mes: "2026-12", valor: 6200, doMesAnterior: false };

/** O card e a janela ligados como na página. */
function Tela({ mes, receita }: { mes: string; receita: ReceitaDosLimites }) {
  const { trocar, ...limites } = useLimites();
  const [aberta, setAberta] = useState(false);
  return (
    <>
      <CardOrcamento {...limites} mes={mes} despesas={DESPESAS} receita={receita} onDefinir={() => setAberta(true)} />
      {aberta && (
        <ModalLimites
          {...limites}
          receita={receita}
          onFechar={() => setAberta(false)}
          onSalvou={(salvos) => {
            trocar(salvos);
            setAberta(false);
          }}
        />
      )}
    </>
  );
}

const renderizar = (mes = "2026-12", receita = DEZEMBRO) => render(<Tela mes={mes} receita={receita} />);
const linha = (nome: string) => screen.findByRole("listitem", { name: nome });

async function abrirModal() {
  const user = userEvent.setup();
  renderizar();
  await user.click(await screen.findByRole("button", { name: "Definir limites" }));
  return { user, modal: within(screen.getByRole("dialog", { name: "Limites de gasto" })) };
}

const unidade = (modal: ReturnType<typeof within>, nome: string, qual: "%" | "R$") =>
  within(modal.getByRole("group", { name: `Unidade de ${nome}` })).getByRole("button", { name: qual });

beforeEach(() => {
  vi.mocked(consultarCategoria).mockResolvedValue([
    { id: 2, descricao: "Lazer", finalidade: Finalidade.Despesa },
    { id: 1, descricao: "Mercado", finalidade: Finalidade.Despesa },
    { id: 4, descricao: "Saúde", finalidade: Finalidade.Despesa },
    { id: 3, descricao: "Transporte", finalidade: Finalidade.Despesa },
    { id: 6, descricao: "Outros", finalidade: Finalidade.Despesa },
    { id: 5, descricao: "Salário", finalidade: Finalidade.Receita },
  ]);
  vi.mocked(listarOrcamentos).mockResolvedValue([
    { categoriaId: 1, valor: 800, percentual: null },
    { categoriaId: 2, valor: 300, percentual: null },
    { categoriaId: 3, valor: 300, percentual: null },
  ]);
  vi.mocked(definirOrcamentos).mockImplementation(async (limites) => limites);
});

afterEach(() => {
  act(() => definirValoresVisiveis(true));
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

describe("CardOrcamento", () => {
  it("mostra gasto, limite, cor e quanto falta ou passou, do mais apertado ao mais folgado", async () => {
    renderizar();

    const mercado = await linha("Mercado");
    expect(mercado).toHaveTextContent(/R\$\s860,00 de R\$\s800,00/);
    expect(mercado).toHaveTextContent(/108% do limitePassou R\$\s60,00 do limite/);
    const barra = within(mercado).getByTestId("barra-orcamento");
    expect(barra).toHaveClass("bg-barra-despesa");
    expect(barra).toHaveStyle({ width: "100%" });

    const lazer = await linha("Lazer");
    expect(lazer).toHaveTextContent(/40% do limiteAinda dá para gastar R\$\s180,00/);
    expect(within(lazer).getByTestId("barra-orcamento")).toHaveClass("bg-barra-receita");
    expect(within(lazer).getByTestId("barra-orcamento")).toHaveStyle({ width: "40%" });

    expect(within(await linha("Transporte")).getByTestId("barra-orcamento")).toHaveClass("bg-amber-500");
    expect(screen.getAllByRole("listitem").map((l) => l.getAttribute("aria-label"))).toEqual(["Mercado", "Transporte", "Lazer"]);
    expect(screen.getByText(/R\$\s1\.250,00 de R\$\s1\.400,00/)).toHaveTextContent(/dezembro de 2026/);
  });

  it("com o olhinho fechado somem os valores, as porcentagens e as barras", async () => {
    renderizar();
    await linha("Mercado");

    act(() => definirValoresVisiveis(false));

    expect(screen.queryByTestId("barra-orcamento")).not.toBeInTheDocument();
    expect(screen.getByTestId("card-orcamento")).not.toHaveTextContent(/860|800|108|60,00|Passou|Ainda dá/);
    expect(await linha("Mercado")).toHaveTextContent("••%");
  });

  it("sem nenhum limite explica para que serve e oferece definir", async () => {
    vi.mocked(listarOrcamentos).mockResolvedValue([]);
    renderizar();

    expect(await screen.findByText(/Defina quanto quer gastar por mês/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Definir limites" })).toBeInTheDocument();
  });

  it("com Todos os meses pede para escolher um mês", async () => {
    renderizar("todos");

    expect(await screen.findByText("Escolha um mês para comparar os gastos com os limites.")).toBeInTheDocument();
    expect(screen.queryByRole("listitem")).not.toBeInTheDocument();
  });

  it("se os limites não carregam, não deixa salvar por cima deles", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(listarOrcamentos).mockRejectedValue(new Error("falhou"));
    renderizar();

    expect(await screen.findByText(/Não foi possível carregar os limites/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Definir limites" })).not.toBeInTheDocument();
  });
});

describe("CardOrcamento: limites em % da receita", () => {
  beforeEach(() => {
    vi.mocked(listarOrcamentos).mockResolvedValue([
      { categoriaId: null, valor: null, percentual: 60 },
      { categoriaId: 1, valor: null, percentual: 12.5 },
      { categoriaId: 2, valor: 300, percentual: null },
    ]);
  });

  it("mostra quanto a % dá em reais no mês, sem listar o limite do total", async () => {
    renderizar();
    expect(await linha("Mercado")).toHaveTextContent(/R\$\s860,00 de R\$\s775,00.*111% do limite de 12,5% da receitaPassou R\$\s85,00 do limite/);
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByTestId("card-orcamento")).not.toHaveTextContent("Os limites em % usam");
  });

  it("avisa quando usa a receita do mês anterior", async () => {
    renderizar("2026-12", { mes: "2026-11", valor: 6200, doMesAnterior: true });
    expect(await screen.findByText("Os limites em % usam a receita de nov, porque a de dez ainda é menor.")).toBeInTheDocument();
  });

  it("sem receita explica a falta do limite em % e mantém o em reais", async () => {
    renderizar("2026-12", { ...DEZEMBRO, valor: 0 });
    expect(await linha("Mercado")).toHaveTextContent(/de 12,5% da receitaAdicione uma receita neste mês para calcular o limite\./);
    expect(await linha("Lazer")).toHaveTextContent(/40% do limite/);
    expect(screen.getByText(/R\$\s120,00 de R\$\s300,00/, { selector: "p" })).toBeInTheDocument();
  });

  it("com o olhinho fechado some também a % definida", async () => {
    renderizar();
    await linha("Mercado");
    act(() => definirValoresVisiveis(false));
    expect(await linha("Mercado")).toHaveTextContent("••% do limite de ••% da receita");
  });

  it("a janela abre com o que está salvo, mostra a % em reais e grava total e categoria", async () => {
    const { user, modal } = await abrirModal();
    expect(modal.getByLabelText("Total de gastos")).toHaveValue("60");
    expect(modal.getByLabelText("Mercado")).toHaveValue("12,5");
    expect(unidade(modal, "Mercado", "%")).toHaveAttribute("aria-pressed", "true");
    expect(unidade(modal, "Lazer", "R$")).toHaveAttribute("aria-pressed", "true");
    expect(modal.getByLabelText("Mercado")).toHaveAccessibleDescription(/R\$\s775,00 pela receita de dez/);

    // Trocar a unidade limpa o campo: 300 reais não viram 300%.
    await user.click(unidade(modal, "Lazer", "%"));
    expect(modal.getByLabelText("Lazer")).toHaveValue("");
    expect(modal.getByLabelText("Lazer")).toHaveFocus();
    await user.keyboard("5");
    await user.clear(modal.getByLabelText("Total de gastos"));
    await user.type(modal.getByLabelText("Total de gastos"), "55,5");
    await user.click(modal.getByRole("button", { name: "Salvar limites" }));

    expect(definirOrcamentos).toHaveBeenCalledWith([
      { categoriaId: null, valor: null, percentual: 55.5 },
      { categoriaId: 2, valor: null, percentual: 5 },
      { categoriaId: 1, valor: null, percentual: 12.5 },
    ]);
  });

  it("% acima de 100 avisa e não salva", async () => {
    const erro = vi.spyOn(toast, "error");
    const { user, modal } = await abrirModal();
    await user.type(modal.getByLabelText("Saúde"), "101{Enter}");
    expect(erro).toHaveBeenCalledWith('Em "Saúde", escreva uma porcentagem de até 100 ou deixe vazio.');
    expect(definirOrcamentos).not.toHaveBeenCalled();
  });
});

describe("CardOrcamento: modal de limites", () => {
  it("lista só as categorias de despesa, na ordem da API, e salva definindo, trocando e tirando limite", async () => {
    const { user, modal } = await abrirModal();
    expect(modal.getAllByRole("textbox").map((campo) => (campo as HTMLInputElement).labels![0].textContent)).toEqual(["Total de gastos", "Lazer", "Mercado", "Saúde", "Transporte", "Outros"]);
    expect(modal.getByLabelText("Mercado")).toHaveValue("800,00");

    await user.clear(modal.getByLabelText("Mercado"));
    await user.type(modal.getByLabelText("Mercado"), "1.000");
    await user.click(unidade(modal, "Saúde", "R$"));
    await user.type(modal.getByLabelText("Saúde"), "250,50");
    await user.clear(modal.getByLabelText("Lazer"));
    await user.click(modal.getByRole("button", { name: "Salvar limites" }));

    expect(definirOrcamentos).toHaveBeenCalledWith([
      { categoriaId: 1, valor: 1000, percentual: null },
      { categoriaId: 4, valor: 250.5, percentual: null },
      { categoriaId: 3, valor: 300, percentual: null },
    ]);
    await vi.waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(await linha("Mercado")).toHaveTextContent(/86% do limiteAinda dá para gastar R\$\s140,00/);
    expect(screen.queryByRole("listitem", { name: "Lazer" })).not.toBeInTheDocument();
  });

  it("valor inválido avisa qual categoria e não salva", async () => {
    const erro = vi.spyOn(toast, "error");
    const { user, modal } = await abrirModal();
    await user.click(unidade(modal, "Saúde", "R$"));
    await user.type(modal.getByLabelText("Saúde"), "abc{Enter}");

    expect(erro).toHaveBeenCalledWith('Em "Saúde", escreva um valor como 1.200,00 ou deixe vazio.');
    expect(definirOrcamentos).not.toHaveBeenCalled();
  });

  it("quando a API recusa, mostra o motivo e mantém o que foi digitado; o Esc fecha sem salvar", async () => {
    const erro = vi.spyOn(toast, "error");
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(definirOrcamentos).mockRejectedValue(erroDaApi(409, "Os limites acabaram de mudar."));
    const { user, modal } = await abrirModal();
    await user.type(modal.getByLabelText("Saúde"), "90");
    await user.click(modal.getByRole("button", { name: "Salvar limites" }));

    await vi.waitFor(() => expect(erro).toHaveBeenCalledWith("Os limites acabaram de mudar."));
    expect(modal.getByLabelText("Saúde")).toHaveValue("90");

    await user.click(modal.getByLabelText("Saúde"));
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.queryByRole("listitem", { name: "Saúde" })).not.toBeInTheDocument();
  });
});
