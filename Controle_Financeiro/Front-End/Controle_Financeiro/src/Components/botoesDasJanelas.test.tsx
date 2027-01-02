import { render, screen, within } from "@testing-library/react";
import { readdirSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";

import { lerArquivo } from "../test/arquivos";
import { BotoesDaJanela } from "./BotoesDaJanela";

const rotulos = () => within(screen.getByTestId("botoes-da-janela")).getAllByRole("button").map((botao) => botao.textContent);

describe("Botões das janelas", () => {
  it("Cancelar vem antes do principal, com as outras ações no lugar delas e o erro acima", () => {
    render(<BotoesDaJanela onCancelar={vi.fn()} rotulo="Salvar" erro="Não deu." inicio={<button>Excluir</button>} meio={<button>Salvar e adicionar outra</button>} />);

    expect(rotulos()).toEqual(["Excluir", "Cancelar", "Salvar e adicionar outra", "Salvar"]);
    const erro = screen.getByRole("alert");
    expect(erro.compareDocumentPosition(screen.getByTestId("botoes-da-janela"))).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it("no celular estreito o principal fica em cima", () => {
    render(<BotoesDaJanela onCancelar={vi.fn()} rotulo="Salvar" />);
    expect(screen.getByTestId("botoes-da-janela")).toHaveClass("flex-wrap-reverse", "justify-end");
  });

  it("enquanto envia, os dois ficam desligados e o principal diz o que está fazendo", () => {
    render(<BotoesDaJanela onCancelar={vi.fn()} rotulo="Salvar" ocupado />);
    for (const name of ["Cancelar", "Salvando..."]) expect(screen.getByRole("button", { name })).toBeDisabled();
  });

  it("toda janela com formulário usa estes botões", () => {
    const janelas = ["src/Components", "src/Pages"].flatMap((pasta) =>
      readdirSync(pasta)
        .filter((nome) => nome.endsWith(".tsx") && !nome.includes(".test."))
        .map((nome) => `${pasta}/${nome}`)
        .filter((caminho) => /useDialogo\(/.test(lerArquivo(caminho)) && /onEnviar=/.test(lerArquivo(caminho))),
    );
    expect(janelas.length).toBeGreaterThan(5);
    expect(janelas.filter((caminho) => !lerArquivo(caminho).includes("<BotoesDaJanela"))).toEqual([]);
  });
});
