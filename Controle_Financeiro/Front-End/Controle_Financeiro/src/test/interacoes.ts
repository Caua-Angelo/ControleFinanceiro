import { enviarExclusaoPendente, temExclusaoPendente } from "../Utils/exclusaoComDesfazer";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";
import { expect } from "vitest";

/** Escolhe um tipo no filtro do Resumo pelo teclado: abre, digita a primeira letra e confirma. */
export async function escolherTipo(user: UserEvent, nome: "Todos os tipos" | "Receitas" | "Despesas" | "Investimentos") {
  const filtro = screen.getByRole("combobox", { name: "Tipo de transação" });
  filtro.focus();
  await user.keyboard(`{ArrowDown}${nome[0].toLowerCase()}{Enter}`);
  await waitFor(() => expect(filtro).toHaveTextContent(nome));
}

/** Segura o botão até ele encher (1,2 segundo) e solta. */
export async function segurar(botao: HTMLElement, aconteceu: () => void) {
  fireEvent.pointerDown(botao, { button: 0, isPrimary: true, pointerId: 1 });
  await waitFor(aconteceu, { timeout: 3000 });
  fireEvent.pointerUp(botao, { pointerId: 1 });
}

/** Segura "Excluir" até a transação sair da tela e já envia a exclusão, sem esperar o prazo de desfazer. */
export async function excluirSegurando(botao: HTMLElement) {
  await segurar(botao, () => expect(temExclusaoPendente()).toBe(true));
  await enviarExclusaoPendente();
}

/** Os gráficos de barras (aba Cartões e gráfico expandido) são baixados à parte, então demoram um instante para aparecer. */
export const esperarGraficos = () =>
  // O primeiro teste do arquivo ainda carrega a biblioteca, o que passa de 1 segundo num computador ocupado.
  waitFor(() => expect(screen.queryByText("Carregando...")).not.toBeInTheDocument(), { timeout: 4000 });
