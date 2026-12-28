import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import Cartao from "./Cartao";
import { consultarCartoes, criarCartao, deletarCartao } from "../Services/CartaoService";

vi.mock("../Services/CartaoService", () => ({
  consultarCartoes: vi.fn(),
  criarCartao: vi.fn(),
  alterarCartao: vi.fn(),
  deletarCartao: vi.fn(),
}));

describe("Cartões: cores da paleta Octapod", () => {
  it("renderiza com a API mockada e usa a cor da marca no botão de novo cartão", async () => {
    vi.mocked(consultarCartoes).mockResolvedValue([{ id: 1, nome: "Nubank", imagem: "nubank.png", diaFechamento: 10, diaVencimento: 17 }]);

    render(
      <MemoryRouter>
        <Cartao />
      </MemoryRouter>,
    );

    expect(await screen.findByText("Nubank")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "+ Novo cartão" })).toHaveClass("bg-tinta");
  });
});

describe("Cartões: layout dos cards", () => {
  function renderizar() {
    render(
      <MemoryRouter>
        <Cartao />
      </MemoryRouter>,
    );
  }

  it("tem \"← Voltar\" no topo", async () => {
    vi.mocked(consultarCartoes).mockResolvedValue([]);
    renderizar();

    expect(await screen.findByRole("button", { name: "Voltar" })).toBeInTheDocument();
  });

  it("explica o que são os dias de fechamento e de vencimento", async () => {
    vi.mocked(consultarCartoes).mockResolvedValue([]);
    renderizar();

    await userEvent.click(await screen.findByRole("button", { name: "+ Novo cartão" }));
    expect(screen.getByLabelText(/fechamento/i)).toHaveAccessibleDescription("O dia em que a fatura fecha. Está na fatura ou no app do banco.");
    expect(screen.getByLabelText(/vencimento/i)).toHaveAccessibleDescription("O último dia para pagar a fatura.");
  });

  it("usa o card branco padrão, com selo de ícone, dentro da página de 1600px", async () => {
    vi.mocked(consultarCartoes).mockResolvedValue([]);
    renderizar();

    const titulo = await screen.findByRole("heading", { level: 2, name: "Cartões" });
    const secao = titulo.closest("section");
    expect(secao).toHaveClass("bg-superficie");
    expect(secao).not.toHaveClass("bg-espuma");
    expect(titulo.closest(".max-w-400")).not.toBeNull();
    expect(within(secao as HTMLElement).getByTestId("selo-card")).toBeInTheDocument();
  });

  it("mostra o ícone de cartão quando o cartão não tem imagem", async () => {
    vi.mocked(consultarCartoes).mockResolvedValue([{ id: 2, nome: "Cartão sem imagem", imagem: "", diaFechamento: 10, diaVencimento: 17 }]);
    renderizar();

    const nome = await screen.findByRole("heading", { level: 3, name: "Cartão sem imagem" });
    const card = nome.closest("article") as HTMLElement;
    expect(card.querySelector("img")).toBeNull();
    expect(card.querySelector('[data-testid="icone-cartao"]')).not.toBeNull();
  });

  it("empilha imagem e nome no celular e põe lado a lado a partir de telas médias", async () => {
    vi.mocked(consultarCartoes).mockResolvedValue([{ id: 3, nome: "Cartão Itaú Personnalité Visa Infinite", imagem: "", diaFechamento: 25, diaVencimento: 5 }]);
    renderizar();

    const nome = await screen.findByRole("heading", { level: 3, name: "Cartão Itaú Personnalité Visa Infinite" });
    const blocoImagemENome = nome.parentElement?.parentElement as HTMLElement;
    expect(blocoImagemENome).toHaveClass("flex-col", "sm:flex-row");
    expect(nome.closest("article")).toHaveClass("flex-col", "sm:flex-row");
  });

  it("usa botões com contorno em Editar e Excluir", async () => {
    vi.mocked(consultarCartoes).mockResolvedValue([{ id: 1, nome: "Nubank", imagem: "nubank.png", diaFechamento: 10, diaVencimento: 17 }]);
    renderizar();

    expect(await screen.findByRole("button", { name: "Editar" })).toHaveClass("border-tinta", "bg-superficie");
    expect(screen.getByRole("button", { name: "Excluir" })).toHaveClass("border-despesa", "bg-superficie");
  });
});

describe("Cartões: nome sugerido pela imagem", () => {
  it("escolher a imagem não apaga o nome que a pessoa já digitou, mas sugere o nome quando o campo está vazio", async () => {
    vi.mocked(consultarCartoes).mockResolvedValue([]);
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <Cartao />
      </MemoryRouter>,
    );

    await user.click(await screen.findByRole("button", { name: "+ Novo cartão" }));
    const nome = screen.getByLabelText("Nome do cartão");
    const imagem = screen.getByLabelText("Imagem do cartão");

    await user.selectOptions(imagem, "santander.png");
    expect(nome).toHaveValue("Santander");
    // Trocar a imagem com o nome ainda sugerido atualiza a sugestão.
    await user.selectOptions(imagem, "inter.png");
    expect(nome).toHaveValue("Inter");

    await user.clear(nome);
    await user.type(nome, "Nubank da Ana");
    await user.selectOptions(imagem, "nubank.png");
    expect(nome).toHaveValue("Nubank da Ana");
  });
});

describe("Cartões: excluir", () => {
  it("só exclui depois da confirmação na janela", async () => {
    vi.mocked(consultarCartoes).mockResolvedValue([{ id: 1, nome: "Nubank", imagem: "nubank.png", diaFechamento: 10, diaVencimento: 17 }]);
    vi.mocked(deletarCartao).mockResolvedValue(undefined as never);
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <Cartao />
      </MemoryRouter>,
    );

    await user.click(await screen.findByRole("button", { name: "Excluir" }));
    expect(screen.getByRole("dialog", { name: 'Excluir o cartão "Nubank"?' })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(deletarCartao).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Excluir" }));
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Excluir" }));
    expect(deletarCartao).toHaveBeenCalledWith(1);
    expect(await screen.findByText("Nenhum cartão cadastrado.")).toBeInTheDocument();
  });
});

describe("Cartões: janela do formulário", () => {
  async function abrirNovo() {
    vi.mocked(consultarCartoes).mockResolvedValue([]);
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <Cartao />
      </MemoryRouter>,
    );
    await user.click(await screen.findByRole("button", { name: "+ Novo cartão" }));
    return user;
  }

  it("sem nada digitado, Esc fecha e o foco volta para \"+ Novo cartão\"", async () => {
    const user = await abrirNovo();
    expect(screen.getByRole("dialog", { name: "Novo cartão" })).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "+ Novo cartão" })).toHaveFocus();
  });

  it("com algo digitado, pergunta antes de descartar", async () => {
    const user = await abrirNovo();
    await user.type(screen.getByLabelText("Nome do cartão"), "Inter");
    await user.click(screen.getByRole("button", { name: "Cancelar" }));

    expect(screen.getByRole("alertdialog", { name: "Descartar o que você digitou?" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Continuar editando" }));
    expect(screen.getByLabelText("Nome do cartão")).toHaveValue("Inter");

    await user.keyboard("{Escape}");
    await user.click(screen.getByRole("button", { name: "Descartar" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("marca cada campo com erro, leva o foco ao primeiro e não salva", async () => {
    const user = await abrirNovo();
    await user.type(screen.getByLabelText("Dia de fechamento"), "40");
    await user.click(screen.getByRole("button", { name: "Cadastrar cartão" }));

    expect(screen.getByLabelText("Nome do cartão")).toHaveAccessibleDescription("Escreva o nome do cartão.");
    expect(screen.getByLabelText("Imagem do cartão")).toHaveAccessibleDescription("Escolha a imagem do cartão.");
    expect(screen.getByLabelText("Dia de fechamento")).toHaveAccessibleDescription("O dia em que a fatura fecha. Está na fatura ou no app do banco. Escreva um dia de 1 a 31.");
    expect(screen.getByLabelText("Nome do cartão")).toHaveFocus();
    expect(criarCartao).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText("Nome do cartão"), "Inter");
    expect(screen.getByLabelText("Nome do cartão")).not.toHaveAttribute("aria-invalid");
    expect(screen.getByLabelText("Imagem do cartão")).toHaveAttribute("aria-invalid", "true");
  });
});
