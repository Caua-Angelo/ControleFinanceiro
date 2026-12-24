import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import dayjs from "dayjs";
import toast from "react-hot-toast";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CardMetas } from "./CardMetas";
import { alterarMeta, criarMeta, excluirMeta, guardarNaMeta, listarMetas, retirarDaMeta } from "../Services/MetaService";
import { definirValoresVisiveis } from "../Utils/valoresVisiveis";
import { erroDaApi } from "../test/erroDaApi";

vi.mock("../Services/MetaService", () => ({
  listarMetas: vi.fn(),
  criarMeta: vi.fn(),
  alterarMeta: vi.fn(),
  guardarNaMeta: vi.fn(),
  retirarDaMeta: vi.fn(),
  excluirMeta: vi.fn(),
}));

// Prazos contados a partir de hoje, para o teste valer em qualquer mês.
const mes = (somar: number) => dayjs().startOf("month").add(somar, "month");
const EM_SEIS_MESES = mes(6).format("YYYY-MM-DD");
const FONE = { id: 1, nome: "Fone novo", valor: 350, guardado: 350, prazo: null };
const VIAGEM = { id: 2, nome: "Viagem", valor: 2000, guardado: 600, prazo: EM_SEIS_MESES };
const RESERVA = { id: 3, nome: "Reserva", valor: 6000, guardado: 4500, prazo: null };
const CURSO = { id: 4, nome: "Curso", valor: 500, guardado: 100, prazo: mes(-1).format("YYYY-MM-DD") };

const linha = (nome: string) => screen.findByRole("listitem", { name: nome });

async function abrir(meta: string, botao: string, dialogo: string) {
  const user = userEvent.setup();
  render(<CardMetas />);
  await user.click(within(await linha(meta)).getByRole("button", { name: botao }));
  return { user, modal: within(screen.getByRole("dialog", { name: dialogo })) };
}

beforeEach(() => {
  vi.mocked(listarMetas).mockResolvedValue([FONE, VIAGEM, RESERVA, CURSO]);
});

afterEach(() => {
  act(() => definirValoresVisiveis(true));
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

describe("CardMetas", () => {
  it("mostra o progresso de cada meta, com as concluídas no fim", async () => {
    render(<CardMetas />);

    const viagem = await linha("Viagem");
    expect(viagem).toHaveTextContent(/R\$\s600,00 de R\$\s2\.000,00/);
    expect(viagem).toHaveTextContent(/30% · faltam R\$\s1\.400,00/);
    expect(viagem).toHaveTextContent(new RegExp(`Guarde R\\$\\s200,00 por mês até ${mes(6).locale("pt-br").format("MMM/YY")}`));
    expect(within(viagem).getByTestId("barra-meta")).toHaveStyle({ width: "30%" });

    expect(await linha("Reserva")).toHaveTextContent(/75% · faltam R\$\s1\.500,00Sem prazo/);

    const curso = await linha("Curso");
    expect(curso).toHaveTextContent(/faltam R\$\s400,00O prazo terminou em/);
    expect(curso).not.toHaveTextContent("por mês");

    const fone = await linha("Fone novo");
    expect(fone).toHaveTextContent("100%Concluída");
    expect(within(fone).getByTestId("barra-meta")).toHaveClass("bg-receita");
    expect(within(fone).queryByRole("button", { name: "Guardar" })).not.toBeInTheDocument();

    expect(screen.getAllByRole("listitem").map((l) => l.getAttribute("aria-label"))).toEqual(["Viagem", "Reserva", "Curso", "Fone novo"]);
  });

  it("com o olhinho fechado somem os valores, as porcentagens e as barras", async () => {
    render(<CardMetas />);
    await linha("Viagem");

    act(() => definirValoresVisiveis(false));

    expect(screen.queryByTestId("barra-meta")).not.toBeInTheDocument();
    expect(screen.getByTestId("card-metas")).not.toHaveTextContent(/600|2\.000|1\.400|200,00|30%|75%|faltam|Guarde/);
    expect(await linha("Viagem")).toHaveTextContent("••%");
    await userEvent.click(within(await linha("Viagem")).getByRole("button", { name: "Guardar" }));
    expect(screen.getByRole("dialog", { name: "Viagem" })).not.toHaveTextContent("600");
  });

  it("se as metas não carregam, avisa", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(listarMetas).mockRejectedValue(new Error("falhou"));
    render(<CardMetas />);

    expect(await screen.findByText(/Não foi possível carregar as metas/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Nova meta" })).not.toBeInTheDocument();
  });
});

describe("CardMetas: criar, editar e excluir", () => {
  it("sem metas explica para que serve e cria a primeira, com prazo", async () => {
    vi.mocked(listarMetas).mockResolvedValue([]);
    vi.mocked(criarMeta).mockResolvedValue({ ...VIAGEM, guardado: 0 });
    const user = userEvent.setup();
    render(<CardMetas />);
    expect(await screen.findByText(/Crie uma meta para o que quer juntar/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Nova meta" }));
    const modal = within(screen.getByRole("dialog", { name: "Nova meta" }));
    await user.type(modal.getByLabelText("Nome"), " Viagem ");
    await user.type(modal.getByLabelText("Quanto quer juntar"), "2.000");
    await user.selectOptions(modal.getByLabelText("Até (opcional)"), EM_SEIS_MESES);
    await user.click(modal.getByRole("button", { name: "Criar meta" }));

    expect(criarMeta).toHaveBeenCalledWith({ nome: "Viagem", valor: 2000, prazo: EM_SEIS_MESES });
    expect(await linha("Viagem")).toHaveTextContent(/R\$\s0,00 de R\$\s2\.000,00/);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("sem nome ou com valor inválido avisa e não salva", async () => {
    const erro = vi.spyOn(toast, "error");
    const { user, modal } = await abrir("Viagem", "Editar", "Editar meta");

    await user.clear(modal.getByLabelText("Nome"));
    await user.click(modal.getByRole("button", { name: "Salvar" }));
    expect(erro).toHaveBeenLastCalledWith("Informe o nome da meta.");

    await user.type(modal.getByLabelText("Nome"), "Férias");
    await user.clear(modal.getByLabelText("Quanto quer juntar"));
    await user.type(modal.getByLabelText("Quanto quer juntar"), "abc{Enter}");
    expect(erro).toHaveBeenLastCalledWith("Informe um valor válido.");
    expect(alterarMeta).not.toHaveBeenCalled();
  });

  it("editar mantém um prazo que já passou e troca a meta na lista", async () => {
    vi.mocked(alterarMeta).mockImplementation(async (id, dados) => ({ ...CURSO, ...dados, id }));
    const { user, modal } = await abrir("Curso", "Editar", "Editar meta");
    expect(modal.getByLabelText("Quanto quer juntar")).toHaveValue("500,00");
    expect(modal.getByLabelText("Até (opcional)")).toHaveValue(CURSO.prazo);

    await user.type(modal.getByLabelText("Nome"), " de inglês");
    await user.click(modal.getByRole("button", { name: "Salvar" }));

    expect(alterarMeta).toHaveBeenCalledWith(4, { nome: "Curso de inglês", valor: 500, prazo: CURSO.prazo });
    expect(await linha("Curso de inglês")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(4);
  });

  it("excluir pede confirmação antes", async () => {
    const confirmar = vi.spyOn(window, "confirm").mockReturnValue(false);
    vi.mocked(excluirMeta).mockResolvedValue();
    const { user, modal } = await abrir("Viagem", "Editar", "Editar meta");

    await user.click(modal.getByRole("button", { name: "Excluir" }));
    expect(excluirMeta).not.toHaveBeenCalled();

    confirmar.mockReturnValue(true);
    await user.click(modal.getByRole("button", { name: "Excluir" }));
    expect(excluirMeta).toHaveBeenCalledWith(2);
    await vi.waitFor(() => expect(screen.queryByRole("listitem", { name: "Viagem" })).not.toBeInTheDocument());
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

describe("CardMetas: guardar e retirar", () => {
  it("guarda o valor e atualiza o progresso", async () => {
    vi.mocked(guardarNaMeta).mockResolvedValue({ ...VIAGEM, guardado: 1000 });
    const { user, modal } = await abrir("Viagem", "Guardar", "Viagem");
    expect(modal.getByText("Não cria transação e não muda o seu saldo.")).toBeInTheDocument();

    await user.type(modal.getByLabelText("Valor"), "400{Enter}");

    expect(guardarNaMeta).toHaveBeenCalledWith(2, 400);
    await vi.waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(await linha("Viagem")).toHaveTextContent(/50% · faltam R\$\s1\.000,00/);
  });

  it("ao alcançar a meta dá os parabéns", async () => {
    const sucesso = vi.spyOn(toast, "success");
    vi.mocked(guardarNaMeta).mockResolvedValue({ ...VIAGEM, guardado: 2000 });
    const { user, modal } = await abrir("Viagem", "Guardar", "Viagem");
    await user.type(modal.getByLabelText("Valor"), "1.400{Enter}");

    await vi.waitFor(() => expect(sucesso).toHaveBeenCalledWith("Parabéns, você alcançou a meta!"));
    expect(await linha("Viagem")).toHaveTextContent("Concluída");
  });

  it("uma meta concluída ainda deixa retirar", async () => {
    vi.mocked(retirarDaMeta).mockResolvedValue({ ...FONE, guardado: 300 });
    const { user, modal } = await abrir("Fone novo", "Retirar", "Fone novo");
    expect(modal.getByRole("button", { name: "Retirar" })).toHaveAttribute("aria-pressed", "true");

    await user.type(modal.getByLabelText("Valor"), "50");
    await user.click(modal.getByRole("button", { name: "Retirar valor" }));

    expect(retirarDaMeta).toHaveBeenCalledWith(1, 50);
    expect(await linha("Fone novo")).toHaveTextContent(/85% · faltam R\$\s50,00/);
  });

  it("quando a API recusa, mostra o motivo e mantém o valor; o Esc fecha", async () => {
    const erro = vi.spyOn(toast, "error");
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(retirarDaMeta).mockRejectedValue(erroDaApi(400, "Não dá para retirar mais do que há guardado na meta."));
    const { user, modal } = await abrir("Viagem", "Guardar", "Viagem");
    await user.click(modal.getByRole("button", { name: "Retirar" }));
    await user.type(modal.getByLabelText("Valor"), "900{Enter}");

    await vi.waitFor(() => expect(erro).toHaveBeenCalledWith("Não dá para retirar mais do que há guardado na meta."));
    expect(modal.getByLabelText("Valor")).toHaveValue("900");

    await user.click(modal.getByLabelText("Valor"));
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(await linha("Viagem")).toHaveTextContent("30%");
  });
});
