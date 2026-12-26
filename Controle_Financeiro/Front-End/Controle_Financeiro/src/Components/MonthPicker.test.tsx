import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { MENSAGEM_MES_SEM_LANCAMENTO, MonthPicker } from "./MonthPicker";

// Hoje fictício: dezembro de 2026; em 2027 só março tem lançamento.
const disponivel = (chave: string) => chave <= "2026-12" || chave === "2027-03";
const permiteAnoSeguinte = (ano: number) => ano < 2027;

function renderizar(value = "2026-12", onChange = vi.fn()) {
  render(
    <div>
      <MonthPicker value={value} onChange={onChange} isMesDisponivel={disponivel} permiteAnoSeguinte={permiteAnoSeguinte} />
      <p>Fora do seletor</p>
    </div>,
  );

  return { onChange, user: userEvent.setup() };
}

describe("MonthPicker", () => {
  it("mostra o rótulo do mês escolhido", () => {
    renderizar("2026-12");

    expect(screen.getByRole("button", { name: /Dezembro de 2026/ })).toBeInTheDocument();
  });

  it("mostra Todos os meses quando o valor é todos", () => {
    renderizar("todos");

    expect(screen.getByRole("button", { name: /Todos os meses/ })).toBeInTheDocument();
  });

  it("troca o ano pelas setas", async () => {
    const { user } = renderizar("2026-12");

    await user.click(screen.getByRole("button", { name: /Dezembro de 2026/ }));
    expect(screen.getByText("2026")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Ano anterior" }));
    expect(screen.getByText("2025")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "maio de 2025" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Próximo ano" }));
    await user.click(screen.getByRole("button", { name: "Próximo ano" }));
    expect(screen.getByText("2027")).toBeInTheDocument();
  });

  it("clique num mês disponível chama onChange com YYYY-MM e fecha o painel", async () => {
    const { user, onChange } = renderizar("2026-12");

    await user.click(screen.getByRole("button", { name: /Dezembro de 2026/ }));
    await user.click(screen.getByRole("button", { name: "Ano anterior" }));
    await user.click(screen.getByRole("button", { name: "maio de 2025" }));

    expect(onChange).toHaveBeenCalledWith("2025-05");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("mês indisponível fica desabilitado e não chama onChange", async () => {
    const { user, onChange } = renderizar("2026-12");

    await user.click(screen.getByRole("button", { name: /Dezembro de 2026/ }));
    await user.click(screen.getByRole("button", { name: "Próximo ano" }));

    const abril = screen.getByRole("button", { name: "abril de 2027" });
    expect(abril).toBeDisabled();
    expect(abril).toHaveAttribute("aria-disabled", "true");

    await user.click(abril);
    expect(onChange).not.toHaveBeenCalled();

    expect(screen.getByRole("button", { name: "março de 2027" })).toBeEnabled();
  });

  it("seta de próximo ano fica desabilitada sem lançamentos em anos seguintes", async () => {
    const { user } = renderizar("2026-12");

    await user.click(screen.getByRole("button", { name: /Dezembro de 2026/ }));
    expect(screen.getByRole("button", { name: "Próximo ano" })).toBeEnabled();

    await user.click(screen.getByRole("button", { name: "Próximo ano" }));
    expect(screen.getByRole("button", { name: "Próximo ano" })).toBeDisabled();
  });

  it("Todos os meses chama onChange com todos", async () => {
    const { user, onChange } = renderizar("2026-12");

    await user.click(screen.getByRole("button", { name: /Dezembro de 2026/ }));
    await user.click(screen.getByRole("button", { name: "Todos os meses" }));

    expect(onChange).toHaveBeenCalledWith("todos");
  });

  it("fecha com Esc", async () => {
    const { user } = renderizar("2026-12");

    await user.click(screen.getByRole("button", { name: /Dezembro de 2026/ }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("fecha com clique fora", async () => {
    const { user } = renderizar("2026-12");

    await user.click(screen.getByRole("button", { name: /Dezembro de 2026/ }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await user.click(screen.getByText("Fora do seletor"));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("hover em mês indisponível mostra a dica, e ela some ao tirar o mouse", async () => {
    const { user } = renderizar("2026-12");

    await user.click(screen.getByRole("button", { name: /Dezembro de 2026/ }));
    await user.click(screen.getByRole("button", { name: "Próximo ano" }));

    const abril = screen.getByRole("button", { name: "abril de 2027" });

    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();

    await user.hover(abril.parentElement!);

    const dica = screen.getByRole("tooltip");
    expect(dica).toHaveTextContent(MENSAGEM_MES_SEM_LANCAMENTO);
    expect(abril).toHaveAttribute("aria-describedby", dica.id);

    await user.unhover(abril.parentElement!);

    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("hover em mês disponível não mostra a dica", async () => {
    const { user } = renderizar("2026-12");

    await user.click(screen.getByRole("button", { name: /Dezembro de 2026/ }));
    await user.click(screen.getByRole("button", { name: "Próximo ano" }));

    await user.hover(screen.getByRole("button", { name: "março de 2027" }));
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Ano anterior" }));
    await user.hover(screen.getByRole("button", { name: "maio de 2026" }));
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("dica aparece com o foco do teclado no mês indisponível", async () => {
    const { user } = renderizar("2026-12");

    await user.click(screen.getByRole("button", { name: /Dezembro de 2026/ }));
    await user.click(screen.getByRole("button", { name: "Próximo ano" }));

    const involucro = screen.getByRole("button", { name: "abril de 2027" }).parentElement!;

    act(() => involucro.focus());
    expect(screen.getByRole("tooltip")).toHaveTextContent(MENSAGEM_MES_SEM_LANCAMENTO);

    act(() => involucro.blur());
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("sem permiteTodos, o painel não mostra a opção Todos os meses", async () => {
    const user = userEvent.setup();
    render(
      <MonthPicker value="2026-12" onChange={vi.fn()} isMesDisponivel={disponivel} permiteAnoSeguinte={permiteAnoSeguinte} permiteTodos={false} />,
    );

    await user.click(screen.getByRole("button", { name: /Dezembro de 2026/ }));

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Todos os meses" })).not.toBeInTheDocument();
  });

  it("usa o rótulo externo como nome do botão", () => {
    render(
      <div>
        <span id="rotulo-teste">Mês da fatura</span>
        <MonthPicker id="seletor-teste" value="2026-12" onChange={vi.fn()} isMesDisponivel={disponivel} permiteAnoSeguinte={permiteAnoSeguinte} ariaLabelledby="rotulo-teste" />
      </div>,
    );

    expect(screen.getByRole("button", { name: "Mês da fatura Dezembro de 2026" })).toBeInTheDocument();
  });
});

describe("MonthPicker: setas de mês anterior e próximo", () => {
  it("volta e avança um mês, virando o ano", async () => {
    const { onChange, user } = renderizar("2026-01");

    await user.click(screen.getByRole("button", { name: "Mês anterior" }));
    expect(onChange).toHaveBeenLastCalledWith("2025-12");

    await user.click(screen.getByRole("button", { name: "Próximo mês" }));
    expect(onChange).toHaveBeenLastCalledWith("2026-02");
  });

  it("avança de dezembro para janeiro do ano seguinte quando o mês tem lançamento", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<MonthPicker value="2026-12" onChange={onChange} isMesDisponivel={() => true} permiteAnoSeguinte={() => true} />);

    await user.click(screen.getByRole("button", { name: "Próximo mês" }));
    expect(onChange).toHaveBeenCalledWith("2027-01");
  });

  it("desabilita a seta de próximo mês no limite, com a dica de mês sem lançamento", async () => {
    const { onChange, user } = renderizar("2026-12");

    const proximo = screen.getByRole("button", { name: "Próximo mês" });
    expect(proximo).toBeDisabled();
    expect(proximo.parentElement).toHaveAttribute("title", MENSAGEM_MES_SEM_LANCAMENTO);
    await user.click(proximo);
    expect(onChange).not.toHaveBeenCalled();
    // Para o passado não há limite.
    expect(screen.getByRole("button", { name: "Mês anterior" })).toBeEnabled();
  });

  it("desabilita a seta de mês anterior quando o mês anterior não pode ser escolhido", () => {
    render(<MonthPicker value="2026-03" onChange={vi.fn()} isMesDisponivel={(chave) => chave >= "2026-03" && chave <= "2026-12"} permiteAnoSeguinte={permiteAnoSeguinte} />);

    expect(screen.getByRole("button", { name: "Mês anterior" })).toBeDisabled();
  });

  it("diz ao leitor de tela por que o próximo mês está desabilitado", () => {
    renderizar("2026-12");
    expect(screen.getByRole("button", { name: "Próximo mês" })).toHaveAccessibleDescription(MENSAGEM_MES_SEM_LANCAMENTO);
  });

  it("não dá explicação quando o próximo mês pode ser escolhido", () => {
    renderizar("2026-11");
    expect(screen.getByRole("button", { name: "Próximo mês" })).not.toHaveAccessibleDescription();
  });

  it("desabilita as duas setas em Todos os meses", () => {
    renderizar("todos");

    expect(screen.getByRole("button", { name: "Mês anterior" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Próximo mês" })).toBeDisabled();
  });

  it("tem área de toque de 40px e fica dos dois lados do seletor", () => {
    renderizar("2026-11");

    const anterior = screen.getByRole("button", { name: "Mês anterior" });
    const proximo = screen.getByRole("button", { name: "Próximo mês" });
    expect(anterior).toHaveClass("alvo-toque");
    expect(proximo).toHaveClass("alvo-toque");
    const seletor = screen.getByRole("button", { name: /Novembro de 2026/ });
    expect(anterior.compareDocumentPosition(seletor) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(proximo.compareDocumentPosition(seletor) & Node.DOCUMENT_POSITION_PRECEDING).toBeTruthy();
  });
});
