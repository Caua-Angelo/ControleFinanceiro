import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";

import { CHAVE_TEMA } from "../Utils/tema";
import { salvarTema } from "../Services/UsuarioService";
import { simularTela } from "../test/tela";
import { DURACAO_TROCA_DE_TEMA, raioAteOCanto } from "../Utils/animacoes";
import { BotaoTema } from "./BotaoTema";

vi.mock("../Services/UsuarioService", () => ({ getUsuarioLogado: vi.fn(), salvarTema: vi.fn().mockResolvedValue(undefined) }));

type Troca = (mudar: () => void) => { ready: Promise<void> };

afterEach(() => {
  vi.unstubAllGlobals();
  delete (document as { startViewTransition?: Troca }).startViewTransition;
});

/** Imita a View Transitions API: roda a troca na hora e devolve a transição pronta. */
function simularTransicao() {
  const animar = vi.fn();
  document.documentElement.animate = animar;
  const iniciar = vi.fn<Troca>((mudar) => {
    mudar();
    return { ready: Promise.resolve() };
  });
  (document as { startViewTransition?: Troca }).startViewTransition = iniciar;
  return { iniciar, animar };
}

it("troca o modo da página, guarda a escolha no navegador e na conta e diz o que o próximo clique faz", async () => {
  render(<BotaoTema />);

  await userEvent.click(screen.getByRole("button", { name: "Usar modo escuro" }));
  expect(document.documentElement).toHaveAttribute("data-tema", "escuro");
  expect(localStorage.getItem(CHAVE_TEMA)).toBe("escuro");
  expect(salvarTema).toHaveBeenLastCalledWith("escuro");

  const botao = screen.getByRole("button", { name: "Usar modo claro" });
  expect(botao).toHaveAttribute("title", "Usar modo claro");
  expect(botao).toHaveClass("alvo-toque");
  await userEvent.click(botao);
  expect(document.documentElement).toHaveAttribute("data-tema", "claro");
  expect(localStorage.getItem(CHAVE_TEMA)).toBe("claro");
  expect(salvarTema).toHaveBeenLastCalledWith("claro");
});

it("espalha o modo novo num círculo que sai do centro do botão e cobre a tela até o canto mais longe", async () => {
  simularTela();
  vi.stubGlobal("innerWidth", 1000);
  vi.stubGlobal("innerHeight", 800);
  const { iniciar, animar } = simularTransicao();
  render(<BotaoTema />);
  const botao = screen.getByRole("button", { name: "Usar modo escuro" });
  botao.getBoundingClientRect = () => ({ left: 900, top: 10, width: 40, height: 40 }) as DOMRect;

  await userEvent.click(botao);

  expect(iniciar).toHaveBeenCalledTimes(1);
  expect(document.documentElement).toHaveAttribute("data-tema", "escuro");
  expect(screen.getByRole("button", { name: "Usar modo claro" })).toBeInTheDocument();
  expect(salvarTema).toHaveBeenLastCalledWith("escuro");
  const raio = Math.hypot(920, 770);
  expect(animar).toHaveBeenCalledWith(
    { clipPath: ["circle(0px at 920px 30px)", `circle(${raio}px at 920px 30px)`] },
    { duration: DURACAO_TROCA_DE_TEMA, easing: "ease-in-out", pseudoElement: "::view-transition-new(root)" },
  );
});

it("troca na hora, sem círculo, quando o aparelho pede para reduzir o movimento", async () => {
  simularTela({ movimentoReduzido: true });
  const { iniciar, animar } = simularTransicao();
  render(<BotaoTema />);

  await userEvent.click(screen.getByRole("button", { name: "Usar modo escuro" }));

  expect(iniciar).not.toHaveBeenCalled();
  expect(animar).not.toHaveBeenCalled();
  expect(document.documentElement).toHaveAttribute("data-tema", "escuro");
});

it("mede o raio até o canto mais longe da tela", () => {
  expect(raioAteOCanto(0, 0, 300, 400)).toBe(500);
  expect(raioAteOCanto(300, 400, 300, 400)).toBe(500);
  expect(raioAteOCanto(150, 200, 300, 400)).toBe(250);
});
