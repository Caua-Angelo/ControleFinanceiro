import { render, screen } from "@testing-library/react";
import dayjs from "dayjs";
import { describe, expect, it } from "vitest";

import { compra, venda } from "../test/operacoes";
import { montarVendas } from "../Utils/carteira";
import { VendasDeAtivos } from "./VendasDeAtivos";

const VENDAS = montarVendas([compra("PETR4", "2026-05-01", 984.67, 30), compra("VALE3", "2026-05-01", 600, 10), venda("PETR4", "2026-06-01", 962, 30), venda("VALE3", "2026-07-01", 700, 10), venda("WEGE3", "2026-08-01", 300, null)], dayjs("2027-01-01"));
const texto = (elemento: HTMLElement) => elemento.textContent!.replace(/\s/g, " ");

describe("VendasDeAtivos", () => {
  it("mostra o lucro ou o prejuízo de cada venda e o total", () => {
    render(<VendasDeAtivos vendas={VENDAS} oculto={false} />);
    const [semCalculo, lucro, prejuizo] = screen.getAllByRole("listitem");
    expect(texto(semCalculo)).toContain("WEGE3 01/08/2026Vendeu por R$ 300,00Sem cálculo");
    expect(screen.getByRole("button", { name: "Sobre a venda de WEGE3" })).toHaveAccessibleDescription(/Falta a quantidade/);
    expect(texto(lucro)).toBe("VALE3 01/07/2026Pagou R$ 600,00, vendeu por R$ 700,00Lucro de R$ 100,00");
    expect(texto(prejuizo)).toContain("Prejuízo de R$ 22,67");
    expect(screen.getByText(/no total/).textContent!.replace(/\s/g, " ")).toBe("Lucro de R$ 77,33 no total");
  });

  it("deixa as mais antigas na próxima página", () => {
    const linhas = Array.from({ length: 12 }, (_, i) => ({ ...VENDAS.linhas[1], id: i }));
    render(<VendasDeAtivos vendas={{ linhas, lucro: 800 }} oculto={false} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(10);
    expect(screen.getByText("Mostrando 1–10 de 12 vendas")).toBeInTheDocument();
  });

  it("com o olhinho fechado, não mostra valores nem se foi prejuízo", () => {
    const { container } = render(<VendasDeAtivos vendas={VENDAS} oculto />);
    expect(container.textContent).not.toMatch(/R\$\s*\d|Prejuízo/);
  });
});
