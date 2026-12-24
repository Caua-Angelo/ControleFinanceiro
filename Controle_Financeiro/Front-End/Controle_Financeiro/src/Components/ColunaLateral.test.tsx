import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import dayjs from "dayjs";
import { afterEach, describe, expect, it, vi } from "vitest";

import { MiniEvolucao } from "./MiniEvolucao";
import { ResumoFatura } from "./ResumoFatura";
import { UltimasTransacoes } from "./UltimasTransacoes";
import { Finalidade } from "../Types/Finalidade";
import type { TransacaoResponse } from "../Types/TransacaoResponse";

const MESES = [
  { chave: "2026-10", receita: 6000, gasto: 2000, sobra: 4000, investimento: 0 },
  { chave: "2026-11", receita: 6200, gasto: 2900, sobra: 3300, investimento: 500 },
  { chave: "2027-01", receita: 0, gasto: 0, sobra: 0, investimento: 0 },
];

describe("MiniEvolucao", () => {
  it("desenha a receita com a parte gasta e o investimento ao lado, destacando o mês escolhido", () => {
    render(<MiniEvolucao dados={MESES} selecionado="2026-11" periodo={6} onPeriodo={vi.fn()} onEscolher={vi.fn()} mesDisponivel={() => true} />);

    expect(screen.getByRole("heading", { name: "Evolução · 6 meses" })).toBeInTheDocument();
    const novembro = screen.getByRole("button", { name: /^novembro de 2026/ });
    expect(novembro).toHaveAttribute("aria-pressed", "true");
    const gasto = novembro.querySelector('[data-parte="gasto"]') as HTMLElement;
    const sobra = novembro.querySelector('[data-parte="sobra"]') as HTMLElement;
    const investimento = novembro.querySelector('[data-parte="investimento"]') as HTMLElement;
    // A coluna mais alta (receita de novembro) usa a altura toda; o gasto é proporcional.
    expect(parseInt(gasto.style.height) + parseInt(sobra.style.height)).toBe(104);
    expect(parseInt(gasto.style.height)).toBe(Math.round((2900 / 6200) * 104));
    expect(parseInt(investimento.style.height)).toBeGreaterThan(0);
  });

  it.each([
    ["6 meses", 6],
    ["12 meses", 12],
  ])("deixa o investimento com a mesma largura da coluna de receita e despesa em %s", (_nome, quantidade) => {
    const dados = Array.from({ length: quantidade }, (_, i) => ({ chave: `2026-${String(i + 1).padStart(2, "0")}`, receita: 5000, gasto: 2000, sobra: 3000, investimento: 500 }));
    render(<MiniEvolucao dados={dados} selecionado="2026-03" periodo={6} onPeriodo={vi.fn()} onEscolher={vi.fn()} mesDisponivel={() => true} />);

    const larguras = (elemento: Element | null | undefined) => [...(elemento?.classList ?? [])].filter((classe) => /(^|:)w-/.test(classe));
    const mes = screen.getAllByTestId("mini-mes")[2];
    const coluna = larguras(mes.querySelector('[data-parte="gasto"]')?.parentElement);
    expect(coluna.length).toBeGreaterThan(0);
    expect(larguras(mes.querySelector('[data-parte="investimento"]'))).toEqual(coluna);
  });

  it("escolhe o mês e o período, sem deixar escolher mês indisponível", async () => {
    const onEscolher = vi.fn();
    const onPeriodo = vi.fn();
    render(
      <MiniEvolucao dados={MESES} selecionado="2026-11" periodo={6} onPeriodo={onPeriodo} onEscolher={onEscolher} mesDisponivel={(chave) => chave !== "2027-01"} />,
    );

    await userEvent.click(screen.getByRole("button", { name: /^outubro de 2026/ }));
    expect(onEscolher).toHaveBeenCalledWith("2026-10");
    expect(screen.getByRole("button", { name: /^janeiro de 2027/ })).toBeDisabled();

    expect(screen.getByRole("button", { name: "6m" })).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(screen.getByRole("button", { name: "12m" }));
    expect(onPeriodo).toHaveBeenCalledWith(12);
  });

  it("abre a caixinha com os dados do mês clicado, dentro do mini card, e fecha com Esc, X e clique fora", async () => {
    const user = userEvent.setup();
    render(<MiniEvolucao dados={MESES} selecionado="2026-11" periodo={6} onPeriodo={vi.fn()} onEscolher={vi.fn()} mesDisponivel={() => true} />);

    expect(screen.queryByTestId("caixa-mes")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^novembro de 2026/ }));
    const caixa = screen.getByRole("dialog", { name: /novembro de 2026/i });
    expect(screen.getByTestId("mini-evolucao")).toContainElement(caixa);
    expect(caixa).toHaveClass("inset-x-2", "bottom-2");
    expect(caixa).toHaveTextContent("Receitas");
    expect(caixa).toHaveTextContent("Despesas");
    expect(caixa).toHaveTextContent("Investimentos");
    // Novembro: 2900 de 6200 → 47%.
    expect(within(caixa).getByTestId("percentual-gasto")).toHaveTextContent("47%");
    expect(within(caixa).getByTestId("sobrou-no-mes")).toHaveTextContent("R$ 2.800,00");

    await user.keyboard("{Escape}");
    expect(screen.queryByTestId("caixa-mes")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^novembro de 2026/ }));
    await user.click(screen.getByRole("button", { name: "Fechar" }));
    expect(screen.queryByTestId("caixa-mes")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^novembro de 2026/ }));
    await user.click(screen.getByRole("heading", { name: "Evolução · 6 meses" }));
    expect(screen.queryByTestId("caixa-mes")).not.toBeInTheDocument();
  });

  it("abre a caixinha pelo teclado e não abre em mês indisponível", async () => {
    const user = userEvent.setup();
    render(
      <MiniEvolucao dados={MESES} selecionado="2026-11" periodo={6} onPeriodo={vi.fn()} onEscolher={vi.fn()} mesDisponivel={(chave) => chave !== "2027-01"} />,
    );

    await user.click(screen.getByRole("button", { name: /^janeiro de 2027/ }));
    expect(screen.queryByTestId("caixa-mes")).not.toBeInTheDocument();

    screen.getByRole("button", { name: /^novembro de 2026/ }).focus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("dialog", { name: /novembro de 2026/i })).toBeInTheDocument();
    // O foco vai para o X, para fechar com Enter também.
    expect(screen.getByRole("button", { name: "Fechar" })).toHaveFocus();
  });
});

describe("MiniEvolucao: gráfico expandido", () => {
  it("tem o botão de expandir com área de toque de 40px, que avisa o Resumo", async () => {
    const onExpandir = vi.fn();
    render(<MiniEvolucao dados={MESES} selecionado="2026-11" periodo={6} onPeriodo={vi.fn()} onEscolher={vi.fn()} mesDisponivel={() => true} onExpandir={onExpandir} />);

    const botao = screen.getByRole("button", { name: "Expandir gráfico de evolução" });
    expect(botao).toHaveClass("alvo-toque");
    await userEvent.click(botao);
    expect(onExpandir).toHaveBeenCalledTimes(1);
  });

  it("no celular de 360px o título não quebra linha: fonte um pouco menor e botões mais juntos", () => {
    render(<MiniEvolucao dados={MESES} selecionado="2026-11" periodo={12} onPeriodo={vi.fn()} onEscolher={vi.fn()} mesDisponivel={() => true} onExpandir={vi.fn()} />);

    expect(screen.getByRole("heading", { name: "Evolução · 12 meses" })).toHaveClass("whitespace-nowrap", "text-[15px]", "sm:text-base");
    const grupo = screen.getByRole("group", { name: "Período do mini gráfico" });
    expect(grupo).toHaveClass("gap-1");
    expect(grupo).not.toHaveClass("gap-2");
    for (const botao of within(grupo).getAllByRole("button")) expect(botao).toHaveClass("px-1", "sm:px-1.5");
    expect(screen.getByRole("button", { name: "Expandir gráfico de evolução" })).not.toHaveClass("ml-1");
  });
});

describe("MiniEvolucao com 12 meses", () => {
  it("com mais de 10 colunas usa barras finas e mostra o nome de um mês sim, um não, sempre com o mês escolhido", () => {
    const meses = Array.from({ length: 16 }, (_, i) => {
      const data = dayjs("2026-01-01").add(i, "month");
      return { ...MESES[0], mes: data.format("MM/YY"), chave: data.format("YYYY-MM") };
    });
    render(<MiniEvolucao dados={meses} selecionado="2026-12" periodo={12} onPeriodo={vi.fn()} onEscolher={vi.fn()} mesDisponivel={() => true} />);

    const nomes = screen.getAllByTestId("nome-mini-mes");
    const visiveis = nomes.filter((nome) => !nome.classList.contains("invisible")).map((nome) => nome.textContent);
    expect(visiveis).toEqual(["fev", "abr", "jun", "ago", "out", "dez", "fev", "abr"]);
    expect(screen.getAllByTestId("mini-mes")[11].querySelector("[data-parte=gasto]")?.parentElement).toHaveClass("w-1.5", "sm:w-2");
  });

  it("com até 10 colunas mostra o nome de todos os meses", () => {
    render(<MiniEvolucao dados={MESES} selecionado="2026-11" periodo={6} onPeriodo={vi.fn()} onEscolher={vi.fn()} mesDisponivel={() => true} />);

    expect(screen.getAllByTestId("nome-mini-mes").every((nome) => !nome.classList.contains("invisible"))).toBe(true);
  });
});

describe("MiniEvolucao no computador (com mouse)", () => {
  const comMouse = () =>
    vi.stubGlobal(
      "matchMedia",
      vi.fn(() => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() })),
    );
  afterEach(() => vi.unstubAllGlobals());

  it("mostra a dica com os dados do mês ao passar o mouse e esconde ao tirar", async () => {
    comMouse();
    const user = userEvent.setup();
    render(<MiniEvolucao dados={MESES} selecionado="2026-11" periodo={6} onPeriodo={vi.fn()} onEscolher={vi.fn()} mesDisponivel={() => true} />);

    const novembro = screen.getByRole("button", { name: /^novembro de 2026/ });
    await user.hover(novembro);
    const dica = screen.getByRole("tooltip");
    expect(dica).toHaveTextContent(/novembro de 2026/i);
    expect(dica).toHaveTextContent("Receitas");
    expect(dica).toHaveTextContent("Despesas");
    expect(dica).toHaveTextContent("Investimentos");
    expect(within(dica).getByTestId("percentual-gasto")).toHaveTextContent("47%");
    expect(within(dica).getByTestId("sobrou-no-mes")).toHaveTextContent("R$ 2.800,00");
    expect(novembro).toHaveAttribute("aria-describedby", dica.id);
    // Presa ao mini card, logo abaixo dele (sem cobrir as colunas) e sem receber o mouse.
    expect(screen.getByTestId("mini-evolucao")).toContainElement(dica);
    expect(dica).toHaveClass("pointer-events-none", "top-full");

    await user.unhover(novembro);
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("mostra a dica no foco, esconde com Esc e fica presa à borda do lado do mês", async () => {
    comMouse();
    const user = userEvent.setup();
    render(<MiniEvolucao dados={MESES} selecionado="2026-11" periodo={6} onPeriodo={vi.fn()} onEscolher={vi.fn()} mesDisponivel={() => true} />);

    // Primeira coluna (outubro): dica presa à esquerda.
    screen.getByRole("button", { name: /^outubro de 2026/ }).focus();
    expect(await screen.findByRole("tooltip")).toHaveClass("left-2");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();

    // Última coluna (janeiro): dica presa à direita.
    screen.getByRole("button", { name: /^janeiro de 2027/ }).focus();
    expect(await screen.findByRole("tooltip")).toHaveClass("right-2");
  });

  it("no computador o clique só escolhe o mês, sem abrir a caixinha", async () => {
    comMouse();
    const onEscolher = vi.fn();
    const user = userEvent.setup();
    render(<MiniEvolucao dados={MESES} selecionado="2026-11" periodo={6} onPeriodo={vi.fn()} onEscolher={onEscolher} mesDisponivel={() => true} />);

    await user.click(screen.getByRole("button", { name: /^outubro de 2026/ }));
    expect(onEscolher).toHaveBeenCalledWith("2026-10");
    expect(screen.queryByTestId("caixa-mes")).not.toBeInTheDocument();
  });

  it("no celular (sem mouse) não mostra dica e o toque abre a caixinha", async () => {
    vi.stubGlobal("matchMedia", vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })));
    const user = userEvent.setup();
    render(<MiniEvolucao dados={MESES} selecionado="2026-11" periodo={6} onPeriodo={vi.fn()} onEscolher={vi.fn()} mesDisponivel={() => true} />);

    const novembro = screen.getByRole("button", { name: /^novembro de 2026/ });
    await user.hover(novembro);
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    await user.click(novembro);
    expect(screen.getByRole("dialog", { name: /novembro de 2026/i })).toBeInTheDocument();
  });
});

describe("ResumoFatura", () => {
  const faturas = [
    { cartaoId: 1, cartaoNome: "Nubank", total: 810.15, quantidade: 3, compras: [{ descricaoCompra: "Notebook (parcela)" }, { descricaoCompra: "Jantar" }, { descricaoCompra: "Feira" }], pagamento: "2027-01-11" },
    { cartaoId: 2, cartaoNome: "Itaú Personnalité", total: 400, quantidade: 1, compras: [{ descricaoCompra: "Hotel" }], pagamento: "2027-01-15" },
  ];

  it("mostra o total, o total por cartão e os nomes das compras", async () => {
    const onParceladas = vi.fn();
    const onVerFatura = vi.fn();
    render(<ResumoFatura mes="jan/27" total={1210.15} faturas={faturas} onParceladas={onParceladas} onVerFatura={onVerFatura} />);

    const secao = screen.getByTestId("resumo-fatura");
    expect(within(secao).getByRole("heading", { name: "Fatura de jan/27" })).toBeInTheDocument();
    expect(screen.getByTestId("total-resumo-fatura").textContent?.replace(/\s/g, " ")).toBe("R$ 1.210,15");
    expect(within(secao).getByText("Nubank · 3 compras")).toBeInTheDocument();
    expect(within(secao).getByText("Itaú Personnalité · 1 compra")).toBeInTheDocument();
    expect(within(secao).getAllByRole("listitem").map((item) => within(item).getByText(/^Pagar até/).textContent)).toEqual(["Pagar até seg, 11/01", "Pagar até sex, 15/01"]);
    expect(within(secao).getByText("Notebook (parcela) · Jantar · Feira · +1")).toBeInTheDocument();

    await userEvent.click(within(secao).getByRole("button", { name: "Parceladas →" }));
    expect(onParceladas).toHaveBeenCalled();
    await userEvent.click(within(secao).getByRole("button", { name: "Fatura de jan/27" }));
    expect(onVerFatura).toHaveBeenCalled();
  });

  it("avisa quando não há compras nos cartões", () => {
    render(<ResumoFatura mes="dez/26" total={0} faturas={[]} onParceladas={vi.fn()} onVerFatura={vi.fn()} />);

    expect(screen.getByText("Nenhuma compra nos cartões neste mês.")).toBeInTheDocument();
  });
});

describe("UltimasTransacoes", () => {
  const base = { usuarioId: 1, usuarioNome: "Cauã", categoriaId: 1, categoriaDescricao: "Cat" };
  const transacoes: TransacaoResponse[] = [
    { ...base, id: 1, descricao: "Salário", valor: 6200, tipo: 1, finalidadeCategoria: Finalidade.Receita, data: "2026-11-05T00:00:00" },
    { ...base, id: 2, descricao: "Mercado", valor: 700, tipo: 2, finalidadeCategoria: Finalidade.Despesa, data: "2026-11-09T00:00:00" },
    { ...base, id: 3, descricao: "Aluguel", valor: 1800, tipo: 2, finalidadeCategoria: Finalidade.Despesa, data: "2026-11-10T00:00:00" },
    { ...base, id: 4, descricao: "Tesouro Selic", valor: 500, tipo: 2, finalidadeCategoria: Finalidade.Investimento, data: "2026-11-20T00:00:00" },
    { ...base, id: 5, descricao: "Padaria", valor: 20, tipo: 2, finalidadeCategoria: Finalidade.Despesa, data: "2026-11-01T00:00:00" },
  ];

  it("mostra as 4 mais recentes com data, sinal e cor do tipo, investimento em azul", async () => {
    const onVerTodas = vi.fn();
    render(<UltimasTransacoes transacoes={transacoes} onVerTodas={onVerTodas} />);

    const itens = within(screen.getByTestId("ultimas-transacoes")).getAllByRole("listitem");
    expect(itens).toHaveLength(4);
    expect(itens[0]).toHaveTextContent("20/11 · Tesouro Selic (Investimento)");
    expect(within(itens[0]).getByText("−500,00")).toHaveClass("text-investimento");
    expect(within(itens[3]).getByText("+6.200,00")).toHaveClass("text-receita");
    expect(screen.queryByText(/Padaria/)).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Ver todas →" }));
    expect(onVerTodas).toHaveBeenCalled();
  });
});
