import { describe, expect, it } from "vitest";

import type { CompraDaFatura } from "./fatura";
import { mesDeAbertura } from "./mesDeAbertura";

const cartao = (id: number, diaVencimento: number) => ({ id, nome: `Cartão ${id}`, imagem: "", diaFechamento: 1, diaVencimento });
const compra = (cartaoId: number, mes: string): CompraDaFatura => ({
  id: 1,
  valor: 100,
  mes,
  dataCompra: `${mes}-01`,
  descricaoCompra: "Mercado",
  origem: "avista",
  paga: false,
  cartaoId,
  categoriaId: 1,
});

const CARTOES = [cartao(1, 10), cartao(2, 15)];
const DEZEMBRO = [compra(1, "2026-12"), compra(2, "2026-12")];
const COM_JANEIRO = new Set(["2026-12", "2027-01"]);

describe("mesDeAbertura", () => {
  it.each([
    ["antes de todas", "2026-12-09", "2026-12"],
    ["entre a primeira e a última", "2026-12-11", "2026-12"],
    ["no dia de pagar a última", "2026-12-15", "2026-12"],
    ["no dia seguinte, virando o ano", "2026-12-16", "2027-01"],
  ])("%s", (_, hoje, esperado) => {
    expect(mesDeAbertura(DEZEMBRO, CARTOES, COM_JANEIRO, hoje)).toBe(esperado);
  });

  it("espera o dia útil quando o vencimento cai no fim de semana seguido de feriado", () => {
    const abrir = (hoje: string) => mesDeAbertura([compra(1, "2026-10")], [cartao(1, 10)], new Set(["2026-11"]), hoje);

    expect(abrir("2026-10-13")).toBe("2026-10");
    expect(abrir("2026-10-14")).toBe("2026-11");
  });

  it("cartão sem fatura no mês não segura a troca", () => {
    expect(mesDeAbertura([compra(1, "2026-12")], CARTOES, COM_JANEIRO, "2026-12-11")).toBe("2027-01");
  });

  it("sem nenhuma fatura no mês, vale o vencimento de todos os cartões", () => {
    expect(mesDeAbertura([], CARTOES, COM_JANEIRO, "2026-12-01")).toBe("2026-12");
    expect(mesDeAbertura([], CARTOES, COM_JANEIRO, "2026-12-15")).toBe("2026-12");
    expect(mesDeAbertura([], CARTOES, COM_JANEIRO, "2026-12-16")).toBe("2027-01");
  });

  it("fica no mês atual sem cartão ou sem nada lançado no seguinte", () => {
    expect(mesDeAbertura([], [], COM_JANEIRO, "2026-12-31")).toBe("2026-12");
    expect(mesDeAbertura(DEZEMBRO, CARTOES, new Set(["2026-12"]), "2026-12-31")).toBe("2026-12");
  });
});
