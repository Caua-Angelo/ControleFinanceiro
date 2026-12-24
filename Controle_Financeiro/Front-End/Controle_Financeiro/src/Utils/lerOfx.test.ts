import { describe, expect, it } from "vitest";

import { lerExtrato } from "./extrato";
import { lerOfx } from "./lerOfx";

const lancamento = (campos: string) => `<STMTTRN>${campos}</STMTTRN>`;
const conta = (lancamentos: string) =>
  `<OFX><BANKMSGSRSV1><STMTTRNRS><STMTRS><BANKACCTFROM><BANKID>260<ACCTID>123-4</BANKACCTFROM><BANKTRANLIST>${lancamentos}</BANKTRANLIST></STMTRS></STMTTRNRS></BANKMSGSRSV1></OFX>`;

describe("lerOfx", () => {
  it("lê o OFX 1, em que as tags não fecham", () => {
    const texto = `OFXHEADER:100
DATA:OFXSGML

<OFX>
<BANKMSGSRSV1><STMTTRNRS><STMTRS>
<BANKACCTFROM>
<BANKID>0237
<ACCTID>55555-1
</BANKACCTFROM>
<BANKTRANLIST>
<STMTTRN>
<TRNTYPE>CREDIT
<DTPOSTED>20261205000000[-3:BRT]
<TRNAMT>6200.00
<FITID>A1
<MEMO>Salário
</STMTTRN>
<STMTTRN>
<TRNTYPE>DEBIT
<DTPOSTED>20261209
<TRNAMT>-89,90
<FITID>A2
<MEMO>Mercado &amp; Cia
</STMTTRN>
</BANKTRANLIST>
</STMTRS></STMTTRNRS></BANKMSGSRSV1>
</OFX>`;

    expect(lerOfx(texto)).toEqual({
      formato: "ofx",
      cartao: false,
      ignoradas: 0,
      linhas: [
        { data: "2026-12-05", descricao: "Salário", valor: 6200, codigo: "A1", conta: "0237/55555-1" },
        { data: "2026-12-09", descricao: "Mercado & Cia", valor: -89.9, codigo: "A2", conta: "0237/55555-1" },
      ],
    });
  });

  it("lê o OFX 2 de um cartão, em XML numa linha só", () => {
    const { cartao, linhas } = lerOfx(
      `<?xml version="1.0"?><OFX><CREDITCARDMSGSRSV1><CCSTMTTRNRS><CCSTMTRS><CCACCTFROM><ACCTID>9999</ACCTID></CCACCTFROM><BANKTRANLIST>` +
        lancamento("<TRNTYPE>DEBIT</TRNTYPE><DTPOSTED>20261212</DTPOSTED><TRNAMT>-210.15</TRNAMT><FITID>c1</FITID><NAME>Jantar</NAME>") +
        `</BANKTRANLIST></CCSTMTRS></CCSTMTTRNRS></CREDITCARDMSGSRSV1></OFX>`,
    );
    expect(cartao).toBe(true);
    expect(linhas).toEqual([{ data: "2026-12-12", descricao: "Jantar", valor: -210.15, codigo: "c1", conta: "/9999" }]);
  });

  it("junta NAME e MEMO quando dizem coisas diferentes", () => {
    const descricao = (campos: string) => lerOfx(conta(lancamento(`<DTPOSTED>20261201<TRNAMT>-1<FITID>1${campos}`))).linhas[0].descricao;
    expect(descricao("<NAME>PIX ENVIADO<MEMO>Padaria Sol")).toBe("PIX ENVIADO - Padaria Sol");
    expect(descricao("<NAME>Padaria<MEMO>Padaria Sol")).toBe("Padaria Sol");
    expect(descricao("<NAME>Padaria")).toBe("Padaria");
  });

  it("trata como saída o DEBIT que veio sem o sinal", () => {
    expect(lerOfx(conta(lancamento("<TRNTYPE>DEBIT<DTPOSTED>20261201<TRNAMT>50.00<FITID>1<MEMO>Luz"))).linhas[0].valor).toBe(-50);
  });

  it("conta como ignorada a linha sem data ou sem valor", () => {
    const { linhas, ignoradas } = lerOfx(
      conta(lancamento("<DTPOSTED>20261340<TRNAMT>-1<MEMO>Data errada") + lancamento("<DTPOSTED>20261201<TRNAMT>0.00<MEMO>Zero") + lancamento("<DTPOSTED>20261201<TRNAMT>-1<MEMO>Boa")),
    );
    expect(linhas.map((linha) => linha.descricao)).toEqual(["Boa"]);
    expect(ignoradas).toBe(2);
  });

  it("recusa conta e cartão no mesmo arquivo", () => {
    const linha = lancamento("<DTPOSTED>20261201<TRNAMT>-1<MEMO>Luz");
    expect(() => lerOfx(`<OFX><STMTRS>${linha}</STMTRS><CCSTMTRS>${linha}</CCSTMTRS></OFX>`)).toThrow("mistura conta e cartão");
  });
});

describe("lerExtrato", () => {
  const latin1 = (texto: string) => new Blob([Uint8Array.from(texto, (letra) => letra.charCodeAt(0))]);
  const linha = lancamento("<DTPOSTED>20261201<TRNAMT>-1<MEMO>Farmácia São João");

  it("acerta os acentos em UTF-8 e em Windows-1252", async () => {
    expect((await lerExtrato(new Blob([conta(linha)]))).linhas[0].descricao).toBe("Farmácia São João");
    expect((await lerExtrato(latin1(conta(linha)))).linhas[0].descricao).toBe("Farmácia São João");
  });

  it("lê até um arquivo cortado no meio", async () => {
    const cortado = conta(linha + linha).split("</BANKTRANLIST>")[0].slice(0, -30);
    expect((await lerExtrato(new Blob([cortado]))).linhas.length).toBeGreaterThanOrEqual(1);
  });

  it("recusa arquivo sem lançamentos, com linhas demais ou grande demais", async () => {
    await expect(lerExtrato(new Blob([conta("")]))).rejects.toThrow("não tem nenhum lançamento");
    await expect(lerExtrato(new Blob([conta(linha.repeat(501))]))).rejects.toThrow("mais de 500 lançamentos");
    await expect(lerExtrato(new Blob(["a".repeat(2 * 1024 * 1024 + 1)]))).rejects.toThrow("passa de 2 MB");
  });
});
