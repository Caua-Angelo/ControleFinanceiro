import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import dayjs from "dayjs";
import { describe, expect, it } from "vitest";

import { compra, provento } from "../test/operacoes";
import { montarCarteira } from "../Utils/carteira";
import type { Cotacoes } from "../Utils/useCotacoes";
import { SuaCarteira } from "./SuaCarteira";

const TRANSACOES = [
  compra("ITSA4", "2026-08-01", 3220, 300),
  provento("ITSA4", "2026-10-01", 59.8),
  compra("MXRF11", "2026-08-01", 2000, 200),
  compra("Bitcoin", "2026-08-01", 500, 0.001, "Criptomoedas"),
  compra("PETR4", "2026-08-01", 400, null),
];
const PRONTAS: Cotacoes = { situacao: "prontas", precos: { ITSA4: 12.94, MXRF11: 9, PETR4: 41.8 }, semLogo: ["MXRF11"], buscadosEm: "2027-01-04T14:30:00" };

function abrir({ cotacoes = PRONTAS, oculto = false, taxa = 6 as number | null } = {}) {
  const carteira = montarCarteira(TRANSACOES, cotacoes.precos, dayjs("2027-01-04"))!;
  return render(<SuaCarteira carteira={carteira} cotacoes={cotacoes} taxaDosProventos={taxa} oculto={oculto} />);
}
const texto = (elemento: HTMLElement) => elemento.textContent!.replace(/\s/g, " ");
const linhas = () => within(screen.getByRole("table")).getAllByRole("row").slice(1);
const nomes = () => linhas().map((linha) => within(linha).getByRole("rowheader").firstElementChild!.lastChild!.textContent);
const resumo = (nome: string) => texto(screen.getAllByText(nome, { selector: "dt" })[0].nextElementSibling as HTMLElement);
const explicacao = (nome: string) => screen.getByRole("button", { name: `Sobre ${nome}` });

describe("SuaCarteira", () => {
  it("tem uma linha por ativo, com o preço atual e quanto rendeu", () => {
    abrir();
    expect(texto(linhas()[0])).toBe("ITSA4300R$ 10,73R$ 12,9420,56%22,42%R$ 59,80R$ 3.882,0058,98%");
    expect(texto(linhas()[1])).toContain("−10,00%");
    expect(screen.getByText(/Preços de 04\/01, 14:30/)).toBeInTheDocument();
  });

  it("resume a carteira e a taxa dos proventos", () => {
    const { unmount } = abrir();
    expect(resumo("Ativos")).toBe("4");
    expect(resumo("Valor total")).toBe("R$ 6.582,00");
    expect(resumo("Proventos em 12 meses")).toBe("6,0%");
    unmount();
    abrir({ taxa: null });
    expect(resumo("Proventos em 12 meses")).toBe("–");
  });

  it("explica os números só no i", () => {
    abrir();
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    expect(explicacao("Variação")).toHaveAccessibleDescription(/Não conta proventos nem vendas/);
    expect(explicacao("Rentabilidade")).toHaveAccessibleDescription(/a variação do preço, os proventos recebidos e o lucro das vendas/);
    expect(explicacao("Proventos em 12 meses")).toHaveAccessibleDescription(/últimos 12 meses/);
  });

  it("diz no i dos preços quais ativos contam pelo valor pago e por quê", () => {
    abrir();
    expect(explicacao("os preços")).toHaveAccessibleDescription(/Sem preço atual, contando pelo valor pago: Bitcoin\..*Falta a quantidade.*PETR4\./);
    expect(texto(linhas()[3])).toContain("PETR4––R$ 41,80–––R$ 400,00");
  });

  it("ordena pela coluna clicada, e outro clique inverte, com quem não tem o valor no fim", async () => {
    abrir();
    const coluna = (nome: string) => screen.getByRole("columnheader", { name: nome });
    expect(coluna("Saldo")).toHaveAttribute("aria-sort", "descending");

    await userEvent.click(within(coluna("Rentabilidade")).getByRole("button"));
    expect(nomes().slice(0, 2)).toEqual(["ITSA4", "MXRF11"]);
    await userEvent.click(within(coluna("Rentabilidade")).getByRole("button"));
    expect(coluna("Rentabilidade")).toHaveAttribute("aria-sort", "ascending");
    expect(nomes().slice(0, 2)).toEqual(["MXRF11", "ITSA4"]);

    await userEvent.click(within(coluna("Ativo")).getByRole("button"));
    expect(nomes()).toEqual(["Bitcoin", "ITSA4", "MXRF11", "PETR4"]);
  });

  it("mostra o logo, e as duas primeiras letras quando não há ou ele falha", () => {
    abrir();
    const logos = () => linhas()[0].querySelectorAll("img");
    expect(logos()[0].src).toContain("/cotacoes/logos/ITSA4");
    expect(linhas()[1].querySelector("img")).toBeNull();
    fireEvent.error(logos()[0]);
    expect(logos()).toHaveLength(0);
    expect(linhas()[0]).toHaveTextContent(/^IT/);
  });

  it.each([
    ["buscando", "Buscando preços..."],
    ["falhou", "Os preços não carregaram. Valores pagos."],
    ["outra-moeda", "Valores pagos"],
  ] as const)("sem preços (%s), mostra o que foi pago", (situacao, aviso) => {
    abrir({ cotacoes: { situacao, precos: {}, semLogo: [], buscadosEm: null } });
    expect(screen.getByText(aviso)).toBeInTheDocument();
    expect(resumo("Valor total")).toBe("R$ 6.120,00");
    expect(resumo("Rentabilidade")).toBe("–");
  });

  it("com o olhinho fechado, não mostra valores", () => {
    const { container } = abrir({ oculto: true });
    expect(container.textContent).not.toMatch(/R\$\s*\d|\d%/);
  });
});
