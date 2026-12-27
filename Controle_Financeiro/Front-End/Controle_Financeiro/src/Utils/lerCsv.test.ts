import { describe, expect, it } from "vitest";

import { lerValor } from "./extrato";
import { lerCsv } from "./lerCsv";

describe("lerCsv", () => {
  it("lê o extrato da conta do Nubank", () => {
    const { cartao, linhas } = lerCsv(
      "Data,Valor,Identificador,Descrição\n05/12/2026,6200.00,abc-1,Transferência recebida\n09/12/2026,-89.90,abc-2,\"Compra no débito, Mercado \"\"Central\"\"\"\n",
    );
    expect(cartao).toBe(false);
    expect(linhas).toEqual([
      { data: "2026-12-05", descricao: "Transferência recebida", valor: 6200, codigo: "abc-1", conta: "" },
      { data: "2026-12-09", descricao: 'Compra no débito, Mercado "Central"', valor: -89.9, codigo: "abc-2", conta: "" },
    ]);
  });

  it("reconhece a fatura do Nubank como cartão", () => {
    const { cartao, linhas } = lerCsv("date,title,amount\r\n2026-12-12,Jantar,210.15\r\n");
    expect(cartao).toBe(true);
    expect(linhas).toEqual([{ data: "2026-12-12", descricao: "Jantar", valor: 210.15, codigo: "", conta: "" }]);
  });

  it("lê crédito e débito em colunas separadas, com texto antes do cabeçalho e total no fim", () => {
    const { linhas, ignoradas } = lerCsv(
      "\uFEFFExtrato de: Ag: 1 | Conta: 2;;;;;\n\nData;Histórico;Docto.;Crédito (R$);Débito (R$);Saldo (R$)\n01/12/26;SALDO ANTERIOR;;;;1.000,00\n05/12/26;PIX RECEBIDO;1;1.234,56;;2.234,56\n09/12/26;CONTA DE LUZ;2;;-184,30;2.050,26\n;Total;;1.234,56;-184,30;\n",
    );
    expect(linhas.map(({ data, descricao, valor }) => [data, descricao, valor])).toEqual([
      ["2026-12-05", "PIX RECEBIDO", 1234.56],
      ["2026-12-09", "CONTA DE LUZ", -184.3],
    ]);
    expect(ignoradas).toBe(2);
  });

  it("prefere a primeira coluna de data conhecida e aceita quebra de linha entre aspas", () => {
    const { linhas } = lerCsv('Data da compra;Data;Descrição;Valor (R$)\n01/11/2026;09/12/2026;"Loja\nCentro";R$ 10,00\n');
    expect(linhas[0]).toMatchObject({ data: "2026-12-09", descricao: "Loja\nCentro", valor: 10 });
  });

  it("ignora datas que não existem", () => {
    expect(lerCsv("Data;Descrição;Valor\n31/02/2026;Luz;-10,00\n").ignoradas).toBe(1);
  });

  it("sem as colunas conhecidas, explica e sugere o OFX", () => {
    expect(() => lerCsv("quando;quanto\n01/12/2026;10,00\n")).toThrow(/Não encontramos a data, a descrição e o valor.*OFX/);
    expect(() => lerCsv("%PDF-1.7 qualquer coisa")).toThrow(/Não encontramos a data, a descrição e o valor/);
  });
});

describe("lerValor", () => {
  it.each([
    ["1.234,56", 1234.56],
    ["1,234.56", 1234.56],
    ["1234.56", 1234.56],
    ["1.234", 1234],
    ["1.234.567,8", 1234567.8],
    ["89,9", 89.9],
    ["-89.90", -89.9],
    ["50,00-", -50],
    ["- R$ 1.000,00", -1000],
    ["−10,00", -10],
    ["+7", 7],
  ])("%s vira %d", (texto, valor) => expect(lerValor(texto)).toBe(valor));

  it.each(["", "abc", "12/12", "1e5", "10,00 D"])("%s não é um valor", (texto) => expect(lerValor(texto)).toBeNull());
});
