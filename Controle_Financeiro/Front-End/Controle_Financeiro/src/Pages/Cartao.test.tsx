import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Toaster } from "react-hot-toast";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import Cartao from "./Cartao";
import { alterarCartao, consultarCartoes, criarCartao, deletarCartao } from "../Services/CartaoService";
import { erroDaApi } from "../test/erroDaApi";
import { enviarExclusaoPendente } from "../Utils/exclusaoComDesfazer";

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

describe("Cartões: lista", () => {
  const abrir = (quantidade: number) => {
    vi.mocked(consultarCartoes).mockResolvedValue(Array.from({ length: quantidade }, (_, i) => ({ id: i + 1, nome: `Cartão ${i + 1}`, imagem: "", diaFechamento: 10, diaVencimento: 17 })));
    render(
      <MemoryRouter>
        <Cartao />
      </MemoryRouter>,
    );
  };

  it("separa os cartões por uma linha fina, sem caixa, e sem rodapé quando cabem em 10", async () => {
    abrir(2);
    const cartao = (await screen.findByText("Cartão 1")).closest("article")!;
    expect(cartao.className).not.toMatch(/rounded|border|shadow/);
    expect(cartao.parentElement).toHaveClass("divide-y", "divide-borda");
    expect(screen.queryByRole("button", { name: "Próxima" })).not.toBeInTheDocument();
  });

  it("com 12 cartões, mostra 10 e o mesmo rodapé de Transações", async () => {
    abrir(12);
    await screen.findByText("Cartão 1");
    expect(screen.getAllByRole("article")).toHaveLength(10);
    expect(screen.getByText("Mostrando 1–10 de 12 cartões")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Próxima" }));
    expect(screen.getAllByRole("article")).toHaveLength(2);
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
    expect(screen.getByLabelText("Dia de fechamento")).toHaveAccessibleDescription("O dia em que a fatura fecha. Está na fatura ou no app do banco.");
    expect(screen.getByLabelText("Dia de vencimento")).toHaveAccessibleDescription("O último dia para pagar a fatura.");
  });

  it("fica direto na folha, dentro da página de 1600px", async () => {
    vi.mocked(consultarCartoes).mockResolvedValue([]);
    renderizar();

    const titulo = await screen.findByRole("heading", { level: 2, name: "Cartões" });
    const secao = titulo.closest("section");
    expect(secao).toHaveAttribute("data-variante", "folha");
    expect(titulo.closest(".max-w-400")).not.toBeNull();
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
    expect(await screen.findByText("Nenhum cartão cadastrado")).toBeInTheDocument();
    expect(deletarCartao).not.toHaveBeenCalled();
    await act(() => enviarExclusaoPendente());
    expect(deletarCartao).toHaveBeenCalledWith(1);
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
    await user.click(screen.getByRole("button", { name: "Salvar" }));

    expect(screen.getByLabelText("Nome do cartão")).toHaveAccessibleDescription("Escreva o nome do cartão.");
    expect(screen.getByLabelText("Imagem do cartão")).toHaveAccessibleDescription("Escolha a imagem do cartão.");
    expect(screen.getByLabelText("Dia de fechamento")).toHaveAccessibleDescription("O dia em que a fatura fecha. Está na fatura ou no app do banco. Escreva um dia de 1 a 31.");
    expect(screen.getByLabelText("Nome do cartão")).toHaveFocus();
    expect(criarCartao).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText("Nome do cartão"), "Inter");
    expect(screen.getByLabelText("Nome do cartão")).not.toHaveAttribute("aria-invalid");
    expect(screen.getByLabelText("Imagem do cartão")).toHaveAttribute("aria-invalid", "true");
  });

  it("o limite é opcional e entra em reais, digitado como no app do banco", async () => {
    vi.mocked(criarCartao).mockResolvedValue({});
    const user = await abrirNovo();
    await user.type(screen.getByLabelText("Nome do cartão"), "Inter");
    await user.selectOptions(screen.getByLabelText("Imagem do cartão"), "inter.png");
    await user.type(screen.getByLabelText("Dia de fechamento"), "3");
    await user.type(screen.getByLabelText("Dia de vencimento"), "10");
    expect(screen.getByLabelText("Limite do cartão (opcional)")).toHaveAccessibleDescription(/quanto do limite está usado/);

    await user.type(screen.getByLabelText("Limite do cartão (opcional)"), "500000");
    expect(screen.getByLabelText("Limite do cartão (opcional)")).toHaveValue("R$ 5.000,00");
    await user.click(screen.getByRole("button", { name: "Salvar" }));

    await vi.waitFor(() => expect(criarCartao).toHaveBeenCalledWith({ nome: "Inter", imagem: "inter.png", diaFechamento: 3, diaVencimento: 10, limite: 5000 }));
  });

  it("sem limite, o cartão é salvo como antes", async () => {
    vi.mocked(criarCartao).mockResolvedValue({});
    const user = await abrirNovo();
    await user.type(screen.getByLabelText("Nome do cartão"), "Inter");
    await user.selectOptions(screen.getByLabelText("Imagem do cartão"), "inter.png");
    await user.type(screen.getByLabelText("Dia de fechamento"), "3");
    await user.type(screen.getByLabelText("Dia de vencimento"), "10");
    await user.click(screen.getByRole("button", { name: "Salvar" }));

    await vi.waitFor(() => expect(criarCartao).toHaveBeenCalledWith(expect.objectContaining({ limite: null })));
  });

  it("editar traz o limite e mostra o limite no card; apagar o campo tira o limite", async () => {
    vi.mocked(consultarCartoes).mockResolvedValue([{ id: 1, nome: "Nubank", imagem: "nubank.png", diaFechamento: 10, diaVencimento: 17, limite: 8000 }]);
    vi.mocked(alterarCartao).mockResolvedValue({});
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <Cartao />
      </MemoryRouter>,
    );

    expect(await screen.findByText(/Limite: R\$\s8\.000,00/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Editar/ }));
    expect(screen.getByLabelText("Limite do cartão (opcional)")).toHaveValue("R$ 8.000,00");

    await user.clear(screen.getByLabelText("Limite do cartão (opcional)"));
    await user.click(screen.getByRole("button", { name: /Salvar/ }));

    await vi.waitFor(() => expect(alterarCartao).toHaveBeenCalledWith(1, expect.objectContaining({ limite: null })));
  });
});

describe("Cartões: falha e desfazer", () => {
  const NUBANK = { id: 1, nome: "Nubank", imagem: "nubank.png", diaFechamento: 10, diaVencimento: 17 };
  const abrir = () =>
    render(
      <MemoryRouter>
        <Cartao />
        <Toaster />
      </MemoryRouter>,
    );

  it("se a API falha, diz isso em vez de lista vazia, e Tentar de novo traz os cartões", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(consultarCartoes).mockRejectedValueOnce(new Error("rede")).mockResolvedValueOnce([NUBANK]);
    abrir();

    expect(await screen.findByRole("alert")).toHaveTextContent("Não foi possível carregar os cartões.");
    expect(screen.queryByText("Nenhum cartão cadastrado")).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(await screen.findByText("Nubank")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    vi.mocked(console.error).mockRestore();
  });

  it("se a API recusa excluir, o cartão volta com o motivo", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(consultarCartoes).mockResolvedValue([NUBANK]);
    vi.mocked(deletarCartao).mockRejectedValue(erroDaApi(409, "Este cartão tem compras e não pode ser excluído."));
    abrir();
    await userEvent.click(await screen.findByRole("button", { name: "Excluir" }));
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Excluir" }));
    expect(screen.queryByText("Nubank")).not.toBeInTheDocument();

    await act(() => enviarExclusaoPendente());
    expect(screen.getByText("Nubank")).toBeInTheDocument();
    expect(screen.getByText("Este cartão tem compras e não pode ser excluído.")).toBeInTheDocument();
    vi.mocked(console.error).mockRestore();
  });
});
