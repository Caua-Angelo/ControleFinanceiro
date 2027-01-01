import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { simularTela } from "../test/tela";
import { ConhecaPage } from "./ConhecaPage";

const abrir = () =>
  render(
    <MemoryRouter>
      <ConhecaPage />
    </MemoryRouter>,
  );

const assunto = (nome: string) => screen.getByRole("button", { name: new RegExp(`^${nome}`) });
const aceso = () => {
  const acesas = screen.getAllByRole("heading", { level: 2 }).filter((titulo) => titulo.parentElement!.dataset.acesa === "true");
  expect(acesas).toHaveLength(1);
  return acesas[0].textContent;
};
const passar = (ms: number) => act(() => vi.advanceTimersByTime(ms));

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  localStorage.clear();
});

describe("ConhecaPage", () => {
  it("abre sem login, com os links da conta e o aviso de que os dados são inventados", () => {
    abrir();

    expect(document.title).toBe("Conheça · Octapod");
    expect(screen.getByRole("heading", { level: 1, name: "Tudo do seu mês, num lugar só." })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Entrar" })).toHaveAttribute("href", "/login");
    expect(screen.getByRole("link", { name: "Criar conta" })).toHaveAttribute("href", "/register");
    expect(screen.getByRole("link", { name: "Política de privacidade" })).toHaveAttribute("href", "/privacidade");
    expect(screen.getByRole("link", { name: "Contato" })).toHaveAttribute("href", "/contato");
    expect(screen.getByText("Exemplo com dados inventados")).toBeInTheDocument();
  });

  it("com a conta aberta, oferece abrir o Octapod e não mexe na sessão", () => {
    localStorage.setItem("token", "token-de-teste");
    abrir();

    expect(screen.getByRole("link", { name: "Abrir o Octapod" })).toHaveAttribute("href", "/");
    expect(screen.queryByRole("link", { name: "Entrar" })).not.toBeInTheDocument();
    expect(localStorage.getItem("token")).toBe("token-de-teste");
  });

  it("escolher um assunto acende só a parte dele no exemplo", () => {
    abrir();
    expect(aceso()).toBe("Calendário de transações");

    for (const [nome, parte] of [["Fatura do cartão", "Fatura do mês"], ["Limites", "Limites de gasto"], ["Metas", "Metas"], ["Investimentos", "Proventos por mês"]]) {
      fireEvent.click(assunto(nome));
      expect(aceso()).toBe(parte);
      expect(assunto(nome)).toHaveAttribute("aria-pressed", "true");
    }
  });

  it("troca sozinha a cada 4 segundos e volta ao primeiro depois do último", () => {
    simularTela();
    abrir();

    passar(3999);
    expect(aceso()).toBe("Calendário de transações");
    passar(1);
    expect(aceso()).toBe("Fatura do mês");
    for (let i = 0; i < 4; i++) passar(4000);
    expect(aceso()).toBe("Calendário de transações");
  });

  it("para ao pausar ou ao escolher um assunto, e continua pelo botão", () => {
    simularTela();
    abrir();

    fireEvent.click(screen.getByRole("button", { name: "Pausar a troca automática" }));
    passar(9000);
    expect(aceso()).toBe("Calendário de transações");

    fireEvent.click(screen.getByRole("button", { name: "Continuar a troca automática" }));
    passar(4000);
    expect(aceso()).toBe("Fatura do mês");

    fireEvent.click(assunto("Limites"));
    passar(9000);
    expect(aceso()).toBe("Limites de gasto");
    expect(screen.getByRole("button", { name: "Continuar a troca automática" })).toBeInTheDocument();
  });

  it("não troca sozinha para quem pediu menos movimento, e o botão de pausar não aparece", () => {
    simularTela({ movimentoReduzido: true });
    abrir();

    passar(9000);
    expect(aceso()).toBe("Calendário de transações");
    expect(screen.queryByRole("button", { name: /troca automática/ })).not.toBeInTheDocument();
  });

  it("no celular, não troca sozinha e escolher rola até a parte do assunto", () => {
    simularTela();
    vi.stubGlobal("matchMedia", (media: string) => ({ matches: media.includes("max-width: 1023px"), media, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
    const rolar = vi.fn();
    Element.prototype.scrollIntoView = rolar;
    abrir();

    passar(9000);
    expect(aceso()).toBe("Calendário de transações");
    expect(screen.queryByRole("button", { name: /troca automática/ })).not.toBeInTheDocument();

    fireEvent.click(assunto("Investimentos"));
    expect(rolar).toHaveBeenCalledExactlyOnceWith({ block: "center", behavior: "smooth" });
    expect(rolar.mock.contexts[0]).toHaveTextContent(/^Proventos por mês/);
    delete (Element.prototype as Partial<Element>).scrollIntoView;
  });
});
