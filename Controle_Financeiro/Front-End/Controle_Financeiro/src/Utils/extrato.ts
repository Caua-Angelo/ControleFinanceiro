import { lerCsv } from "./lerCsv";
import { lerOfx } from "./lerOfx";

/** Uma linha do arquivo do banco, do jeito que veio. */
export interface LinhaArquivo {
  /** "YYYY-MM-DD". */
  data: string;
  descricao: string;
  /** Com o sinal do arquivo. */
  valor: number;
  /** Código que o banco deu à linha, quando existe. */
  codigo: string;
  /** Banco e conta do arquivo; vazio no CSV. Só entra no identificador, nunca é enviado. */
  conta: string;
}

export interface Extrato {
  formato: "ofx" | "csv";
  /** O arquivo diz que é de cartão de crédito. */
  cartao: boolean;
  linhas: LinhaArquivo[];
  /** Linhas sem data ou sem valor, como títulos e totais. */
  ignoradas: number;
}

/** Problema no arquivo, com uma mensagem que pode ser mostrada para a pessoa. */
export class ErroExtrato extends Error {}

const TAMANHO_MAXIMO = 2 * 1024 * 1024;
/** Mesmo limite da API. */
const LINHAS_MAXIMAS = 500;

/** Lê o arquivo no navegador. O formato vem do conteúdo, porque alguns bancos usam outra extensão. */
export async function lerExtrato(arquivo: Blob): Promise<Extrato> {
  if (arquivo.size > TAMANHO_MAXIMO) throw new ErroExtrato("O arquivo passa de 2 MB. Baixe um período menor.");

  const texto = decodificar(await arquivo.arrayBuffer());
  const extrato = /<OFX>/i.test(texto) ? lerOfx(texto) : lerCsv(texto);

  if (extrato.linhas.length === 0) throw new ErroExtrato("O arquivo não tem nenhum lançamento.");
  if (extrato.linhas.length > LINHAS_MAXIMAS) {
    throw new ErroExtrato(`O arquivo tem mais de ${LINHAS_MAXIMAS} lançamentos. Baixe um período menor.`);
  }
  return extrato;
}

/** Muitos bancos ainda usam Windows-1252, e nem sempre o arquivo diz a verdade sobre isso. */
function decodificar(bytes: ArrayBuffer) {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder("windows-1252").decode(bytes);
  }
}

/** "1.234,56", "-89.90", "R$ 10,00" ou "50,00-". Devolve null quando não é um valor. */
export function lerValor(texto: string): number | null {
  let limpo = texto.replace(/R\$|\s/g, "").replace(/[−–]/g, "-");
  const negativo = /^-|-$/.test(limpo);
  limpo = limpo.replace(/^[+-]|[+-]$/g, "");
  if (!/^\d[\d.,]*$/.test(limpo)) return null;

  // O último separador é o decimal, a não ser que só haja pontos separando grupos de três: "1.234".
  const decimal = limpo.includes(",") ? (limpo.lastIndexOf(",") > limpo.lastIndexOf(".") ? "," : ".") : /^\d{1,3}(\.\d{3})+$/.test(limpo) ? "," : ".";
  const numero = Number(limpo.split(decimal === "," ? "." : ",").join("").replace(",", "."));
  if (!Number.isFinite(numero)) return null;
  return negativo ? -numero : numero;
}

/** Confere se o dia existe. Devolve "YYYY-MM-DD" ou null. */
export function montarData(ano: string, mes: string, dia: string): string | null {
  const texto = `${ano}-${mes.padStart(2, "0")}-${dia.padStart(2, "0")}`;
  const data = new Date(`${texto}T00:00:00Z`);
  return !Number.isNaN(data.getTime()) && data.toISOString().startsWith(texto) ? texto : null;
}
