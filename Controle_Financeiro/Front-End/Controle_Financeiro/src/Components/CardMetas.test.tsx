import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import dayjs from "dayjs";
import toast from "react-hot-toast";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CardMetas } from "./CardMetas";
import { alterarMeta, criarMeta, excluirMeta, listarMetas } from "../Services/MetaService";
import { definirValoresVisiveis } from "../Utils/valoresVisiveis";
import { erroDaApi } from "../test/erroDaApi";
import { enviarExclusaoPendente } from "../Utils/exclusaoComDesfazer";

vi.mock("../Services/MetaService", () => ({
  listarMetas: vi.fn(),
  criarMeta: vi.fn(),
  alterarMeta: vi.fn(),
  excluirMeta: vi.fn(),
}));

// Prazos contados a partir de hoje, para o teste valer em qualquer mês.
const mes = (somar: number) => dayjs().startOf("month").add(somar, "month");
const EM_SEIS_MESES = mes(6).format("YYYY-MM-DD");
const ESTE_MES = mes(0).format("YYYY-MM-DD");
const nomeDoMes = (somar: number) => mes(somar).locale("pt-br").format("MMMM");
const FONE = { id: 1, nome: "Fone novo", valor: 350, guardado: 350, prazo: null, desde: ESTE_MES };
const VIAGEM = { id: 2, nome: "Viagem", valor: 2000, guardado: 600, prazo: EM_SEIS_MESES, desde: ESTE_MES };
const RESERVA = { id: 3, nome: "Reserva", valor: 6000, guardado: 4500, prazo: null, desde: ESTE_MES };
const CURSO = { id: 4, nome: "Curso", valor: 500, guardado: 100, prazo: mes(-1).format("YYYY-MM-DD"), desde: ESTE_MES };

const linha = (nome: string) => screen.findByRole("listitem", { name: nome });

/** Card com a sobra de cada mês informada em `sobras`: 0 é o mês atual, -1 o passado. */
const card = (sobras: Record<number, number> = {}, dadosCompletos: boolean | null = true) => (
  <CardMetas
    dadosCompletos={dadosCompletos}
    sobraDe={(chave) => Object.entries(sobras).find(([somar]) => mes(Number(somar)).format("YYYY-MM") === chave)?.[1] ?? 0}
  />
);

async function abrir(meta: string, botao: string, dialogo: string) {
  const user = userEvent.setup();
  render(card());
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
    render(card());

    const viagem = await linha("Viagem");
    expect(viagem).toHaveTextContent(/R\$\s600,00 de R\$\s2\.000,00/);
    expect(viagem).toHaveTextContent(/30% · faltam R\$\s1\.400,00/);
    expect(viagem).toHaveTextContent(new RegExp(`Guarde R\\$\\s200,00 por mês até ${mes(6).locale("pt-br").format("MMM/YY")}`));
    expect(within(viagem).getByTestId("barra-meta")).toHaveStyle({ width: "30%" });
    expect(within(viagem).getByTestId("tanque-da-meta")).toHaveTextContent("30");

    expect(await linha("Reserva")).toHaveTextContent(/75% · faltam R\$\s1\.500,00Sem prazo/);

    const curso = await linha("Curso");
    expect(curso).toHaveTextContent(/faltam R\$\s400,00O prazo terminou em/);
    expect(curso).not.toHaveTextContent("por mês");

    const fone = await linha("Fone novo");
    expect(fone).toHaveTextContent("100%Concluída");
    expect(within(fone).getByTestId("barra-meta")).toHaveClass("bg-barra-receita");
    expect(screen.queryByRole("button", { name: /Guardar|Retirar/ })).not.toBeInTheDocument();
    // Sem sobra nenhuma, não há previsão para mostrar.
    expect(screen.getByTestId("card-metas")).not.toHaveTextContent("terminar assim");

    expect(screen.getAllByRole("listitem").map((l) => l.getAttribute("aria-label"))).toEqual(["Viagem", "Reserva", "Curso", "Fone novo"]);
    // O "%" do medidor nasce com 9,9px; o mínimo do site é 11px.
    expect(within(viagem).getByTestId("tanque-da-meta").firstElementChild).toHaveClass("[&>span>span:last-child]:text-[11px]!", "[&>span>span:last-child]:opacity-100!");
  });

  it("com o olhinho fechado somem os valores, as porcentagens, as barras e a sobra", async () => {
    render(card({ 0: 480 }));
    await linha("Viagem");

    act(() => definirValoresVisiveis(false));

    expect(screen.queryByTestId("barra-meta")).not.toBeInTheDocument();
    expect(screen.queryByTestId("tanque-da-meta")).not.toBeInTheDocument();
    expect(screen.getByTestId("card-metas")).not.toHaveTextContent(/600|2\.000|1\.400|200,00|30%|75%|faltam|Guarde/);
    expect(await linha("Viagem")).toHaveTextContent("••%");
    expect(screen.queryByTestId("sobra-das-metas")).not.toBeInTheDocument();
    expect(screen.getByTestId("card-metas")).not.toHaveTextContent("terminar assim");
  });

  it("se as metas não carregam, avisa", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(listarMetas).mockRejectedValue(new Error("falhou"));
    render(card());

    expect(await screen.findByText(/Não foi possível carregar as metas/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Nova meta" })).not.toBeInTheDocument();
  });
});

describe("CardMetas: sobra do mês", () => {
  it("avança com os meses fechados e mostra o atual como previsão, na ordem das metas", async () => {
    const desde = mes(-1).format("YYYY-MM-DD");
    vi.mocked(listarMetas).mockResolvedValue([
      { ...RESERVA, valor: 1500, guardado: 640, desde },
      { ...VIAGEM, guardado: 0, desde },
    ]);
    render(card({ [-1]: 710, 0: 480 }));

    const reserva = await linha("Reserva");
    expect(reserva).toHaveTextContent(/1º Reserva.*R\$\s1\.350,00 de R\$\s1\.500,00/);
    expect(reserva).toHaveTextContent(new RegExp(`\\+ R\\$\\s150,00 se ${nomeDoMes(0)} terminar assim`));
    expect(within(reserva).getByTestId("barra-prevista")).toHaveStyle({ width: "10%" });
    const viagem = await linha("Viagem");
    expect(viagem).toHaveTextContent(/2º Viagem.*R\$\s0,00 de/);
    expect(viagem).toHaveTextContent(/\+ R\$\s330,00 se .* terminar assim/);

    const sobra = screen.getByTestId("sobra-das-metas");
    expect(sobra).toHaveTextContent(new RegExp(`Sobrou em ${nomeDoMes(-1)}: R\\$\\s710,00`));
    expect(sobra).toHaveTextContent(new RegExp(`Sobrou em ${nomeDoMes(0)} até agora: R\\$\\s480,00`));
    expect(within(sobra).getByRole("button", { name: "Sobre o que entra nas metas" })).toHaveAccessibleDescription("Entra nas metas quando o mês acabar.");
  });

  it("mês no vermelho mostra que desconta, sem barra prevista", async () => {
    vi.mocked(listarMetas).mockResolvedValue([VIAGEM]);
    render(card({ 0: -80 }));

    const viagem = await linha("Viagem");
    expect(viagem).toHaveTextContent(/600,00 de/);
    expect(viagem).toHaveTextContent(/− R\$\s80,00 se .* terminar assim/);
    expect(viagem).not.toHaveTextContent("1º");
    expect(within(viagem).queryByTestId("barra-prevista")).not.toBeInTheDocument();
    expect(screen.getByTestId("sobra-das-metas")).toHaveTextContent(/Sai das metas quando o mês acabar/);
    expect(screen.getByTestId("sobra-das-metas")).toHaveTextContent(/^Faltou em \S+ até agora: R\$\s80,00/);
  });

  it("espera os lançamentos e, se faltarem, avisa em vez de calcular", async () => {
    const { rerender } = render(card({}, null));
    await act(async () => {});
    expect(screen.getByText("Carregando metas...")).toBeInTheDocument();

    rerender(card({}, false));
    expect(screen.getByText(/Não foi possível calcular as metas/)).toBeInTheDocument();
    expect(screen.queryByRole("listitem")).not.toBeInTheDocument();

    rerender(card({}, true));
    expect(await linha("Viagem")).toBeInTheDocument();
  });
});

describe("CardMetas: criar, editar e excluir", () => {
  it("sem metas explica para que serve e cria a primeira, com prazo", async () => {
    vi.mocked(listarMetas).mockResolvedValueOnce([]).mockResolvedValue([{ ...VIAGEM, guardado: 300 }]);
    vi.mocked(criarMeta).mockResolvedValue(VIAGEM);
    const user = userEvent.setup();
    render(card());
    expect(await screen.findByText(/Crie uma meta para o que quer juntar/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Nova meta" }));
    const modal = within(screen.getByRole("dialog", { name: "Nova meta" }));
    await user.type(modal.getByLabelText("Nome"), " Viagem ");
    await user.type(modal.getByLabelText("Quanto quer juntar"), "200000");
    await user.selectOptions(modal.getByLabelText("Até (opcional)"), EM_SEIS_MESES);
    await user.type(modal.getByLabelText("Quanto você já tem guardado (opcional)"), "30000");
    expect(modal.queryByLabelText("Qual meta recebe a sobra primeiro")).not.toBeInTheDocument();
    await user.click(modal.getByRole("button", { name: "Criar meta" }));

    expect(criarMeta).toHaveBeenCalledWith({ nome: "Viagem", valor: 2000, prazo: EM_SEIS_MESES, guardado: 300 });
    expect(await linha("Viagem")).toHaveTextContent(/R\$\s300,00 de R\$\s2\.000,00/);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("sem nome ou sem valor marca o campo e não salva", async () => {
    const erro = vi.spyOn(toast, "error");
    const { user, modal } = await abrir("Viagem", "Editar", "Editar meta");

    await user.clear(modal.getByLabelText("Nome"));
    await user.click(modal.getByRole("button", { name: "Salvar" }));
    expect(modal.getByLabelText("Nome")).toHaveAccessibleDescription("Escreva o nome da meta.");
    expect(modal.getByLabelText("Nome")).toHaveFocus();

    await user.type(modal.getByLabelText("Nome"), "Férias");
    expect(modal.getByLabelText("Nome")).not.toHaveAttribute("aria-invalid");
    await user.clear(modal.getByLabelText("Quanto quer juntar"));
    await user.type(modal.getByLabelText("Quanto quer juntar"), "abc{Enter}");
    expect(modal.getByLabelText("Quanto quer juntar")).toHaveValue("");
    expect(modal.getByLabelText("Quanto quer juntar")).toHaveAccessibleDescription("Escreva quanto quer juntar.");
    expect(erro).not.toHaveBeenCalled();
    expect(alterarMeta).not.toHaveBeenCalled();
  });

  it("com algo digitado, fechar pergunta antes de descartar", async () => {
    const { user, modal } = await abrir("Viagem", "Editar", "Editar meta");
    await user.type(modal.getByLabelText("Nome"), " longa");
    await user.keyboard("{Escape}");
    await user.click(screen.getByRole("button", { name: "Continuar editando" }));
    expect(modal.getByLabelText("Nome")).toHaveValue("Viagem longa");
    expect(screen.getByRole("dialog", { name: "Editar meta" })).toBeInTheDocument();
  });

  it("editar mantém um prazo que já passou e o valor já guardado, e lê a lista de novo", async () => {
    vi.mocked(alterarMeta).mockResolvedValue(CURSO);
    const { user, modal } = await abrir("Curso", "Editar", "Editar meta");
    expect(modal.getByLabelText("Quanto quer juntar")).toHaveValue("R$ 500,00");
    expect(modal.getByLabelText("Até (opcional)")).toHaveValue(CURSO.prazo);
    expect(modal.getByLabelText("Quanto você já tem guardado (opcional)")).toHaveValue("R$ 100,00");
    expect(modal.getByLabelText("Qual meta recebe a sobra primeiro")).toHaveDisplayValue("3º, depois de Reserva");

    vi.mocked(listarMetas).mockResolvedValue([{ ...CURSO, nome: "Curso de inglês" }]);
    await user.type(modal.getByLabelText("Nome"), " de inglês");
    await user.click(modal.getByRole("button", { name: "Salvar" }));

    expect(alterarMeta).toHaveBeenCalledWith(4, { nome: "Curso de inglês", valor: 500, prazo: CURSO.prazo, guardado: 100 });
    expect(await linha("Curso de inglês")).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("mudar a ordem manda a posição contando também as concluídas", async () => {
    vi.mocked(alterarMeta).mockResolvedValue(CURSO);
    const { user, modal } = await abrir("Curso", "Editar", "Editar meta");

    await user.selectOptions(modal.getByLabelText("Qual meta recebe a sobra primeiro"), "1º, antes de Viagem");
    await user.click(modal.getByRole("button", { name: "Salvar" }));

    // O "Fone novo", já concluído, continua na posição 1.
    expect(alterarMeta).toHaveBeenCalledWith(4, expect.objectContaining({ posicao: 2 }));
  });

  it("uma meta concluída não tem lugar na ordem", async () => {
    const { modal } = await abrir("Fone novo", "Editar", "Editar meta");
    expect(modal.queryByLabelText("Qual meta recebe a sobra primeiro")).not.toBeInTheDocument();
  });

  it("quando a API recusa, mostra o motivo e mantém o modal; o Esc fecha", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(alterarMeta).mockRejectedValue(erroDaApi(400, "O valor já guardado é alto demais."));
    const { user, modal } = await abrir("Viagem", "Editar", "Editar meta");
    await user.click(modal.getByRole("button", { name: "Salvar" }));

    await vi.waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("O valor já guardado é alto demais."));
    await user.click(modal.getByLabelText("Nome"));
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("excluir pede confirmação antes", async () => {
    vi.mocked(excluirMeta).mockResolvedValue();
    const { user, modal } = await abrir("Viagem", "Editar", "Editar meta");

    await user.click(modal.getByRole("button", { name: "Excluir" }));
    const janela = screen.getByRole("dialog", { name: 'Excluir a meta "Viagem"?' });
    expect(janela).toHaveTextContent("passa para as outras metas");
    // O Esc fecha só a confirmação, não a edição que está atrás dela.
    await user.keyboard("{Escape}");
    expect(janela).not.toBeInTheDocument();
    expect(screen.getByRole("dialog", { name: "Editar meta" })).toBeInTheDocument();
    expect(excluirMeta).not.toHaveBeenCalled();

    vi.mocked(listarMetas).mockResolvedValue([FONE, RESERVA, CURSO]);
    await user.click(modal.getByRole("button", { name: "Excluir" }));
    await user.click(within(screen.getByRole("dialog", { name: 'Excluir a meta "Viagem"?' })).getByRole("button", { name: "Excluir" }));
    await vi.waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    // Some na hora, mas a API só recebe depois do prazo de desfazer.
    expect(screen.queryByRole("listitem", { name: "Viagem" })).not.toBeInTheDocument();
    expect(excluirMeta).not.toHaveBeenCalled();
    await act(() => enviarExclusaoPendente());
    expect(excluirMeta).toHaveBeenCalledWith(2);
    expect(screen.queryByRole("listitem", { name: "Viagem" })).not.toBeInTheDocument();
  });

  it("se as metas não carregam, Tentar de novo busca outra vez", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(listarMetas).mockRejectedValueOnce(new Error("rede"));
    render(card());
    expect(await screen.findByRole("alert")).toHaveTextContent("Não foi possível carregar as metas");

    await userEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(await linha("Viagem")).toBeInTheDocument();
  });
});
