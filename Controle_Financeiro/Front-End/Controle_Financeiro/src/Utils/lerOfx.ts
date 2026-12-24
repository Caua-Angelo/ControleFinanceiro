import { ErroExtrato, lerValor, montarData, type Extrato, type LinhaArquivo } from "./extrato";

const ENTIDADES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

/**
 * Lê OFX 1 (SGML, em que as tags não precisam fechar) e OFX 2 (XML).
 * Só procura os campos usados, então os dois formatos passam pelo mesmo caminho.
 */
export function lerOfx(texto: string): Extrato {
  const extratos = [...texto.matchAll(/<(CC)?STMTRS>([\s\S]*?)(?=<\/(?:CC)?STMTRS>|<(?:CC)?STMTRS>|$)/gi)];
  const cartao = extratos.some((extrato) => extrato[1]);
  if (cartao && extratos.some((extrato) => !extrato[1])) {
    throw new ErroExtrato("O arquivo mistura conta e cartão. Baixe um arquivo para cada um.");
  }

  let ignoradas = 0;
  const linhas = extratos.flatMap(([, , conteudo]) => {
    const conta = `${campo(conteudo, "BANKID")}/${campo(conteudo, "ACCTID")}`;
    return [...conteudo.matchAll(/<STMTTRN>([\s\S]*?)(?=<\/STMTTRN>|<STMTTRN>|<\/BANKTRANLIST>|$)/gi)].flatMap(([, bloco]): LinhaArquivo[] => {
      const data = lerDataOfx(campo(bloco, "DTPOSTED"));
      const valor = lerValor(campo(bloco, "TRNAMT"));
      if (!data || !valor) {
        ignoradas++;
        return [];
      }
      // Alguns bancos mandam a saída sem o sinal e só avisam pelo tipo.
      const saida = campo(bloco, "TRNTYPE").toUpperCase() === "DEBIT";
      return [{ data, descricao: descricaoOfx(bloco), valor: saida ? -Math.abs(valor) : valor, codigo: campo(bloco, "FITID"), conta }];
    });
  });

  return { formato: "ofx", cartao, linhas, ignoradas };
}

function campo(bloco: string, nome: string) {
  const valor = new RegExp(`<${nome}>([^<\\r\\n]*)`, "i").exec(bloco)?.[1] ?? "";
  return valor
    .replace(/&(#\d+|\w+);/g, (original, entidade: string) =>
      entidade.startsWith("#") ? String.fromCharCode(Number(entidade.slice(1))) : (ENTIDADES[entidade.toLowerCase()] ?? original),
    )
    .trim();
}

/** Uns bancos usam NAME, outros MEMO, e alguns os dois com partes diferentes. */
function descricaoOfx(bloco: string) {
  const nome = campo(bloco, "NAME");
  const memo = campo(bloco, "MEMO");
  if (memo.includes(nome)) return memo;
  return nome.includes(memo) ? nome : `${nome} - ${memo}`;
}

/** "20261209120000[-3:BRT]" vira "2026-12-09": o dia escrito no arquivo já é o do banco. */
function lerDataOfx(texto: string) {
  const partes = /^(\d{4})(\d{2})(\d{2})/.exec(texto);
  return partes && montarData(partes[1], partes[2], partes[3]);
}
