import { expect, it } from "vitest";

import { formatarEixoMoeda } from "../Utils/eixoMoeda";
import { formatarValor } from "../Utils/formatarValor";
import { lerArquivo, listarArquivos } from "./arquivos";

const ARQUIVOS = listarArquivos("src", (arquivo) => /\.tsx?$/.test(arquivo) && !arquivo.includes(".test.") && !/\/(test|reactBits)\//.test(arquivo));
const semComentarios = (texto: string) => texto.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/.*/g, "");

/** Os trechos do código que combinam com a busca, com o arquivo na frente. */
const achar = (busca: RegExp, fora = /$^/) =>
  ARQUIVOS.filter((arquivo) => !fora.test(arquivo)).flatMap((arquivo) => [...semComentarios(lerArquivo(arquivo)).matchAll(busca)].map(([trecho]) => `${arquivo}: ${trecho.trim()}`));

it("o dinheiro que sai usa o mesmo sinal de menos em todas as telas", () => {
  expect(achar(/"- "|[`"]- ?\$\{|[`"]-R\$/g)).toEqual([]);
  expect(formatarValor(-58)).toMatch(/^−R\$/);
  expect(formatarEixoMoeda(-500)).toBe("−R$ 500");
});

it("as datas com ano aparecem como 19/01/2027, e o mês abreviado como jan/27", () => {
  expect(achar(/"(?:MMM\/YYYY|DD\/MM\/YY)"/g)).toEqual([]);
});

it("os textos dizem transação, e não lançamento, recorrência nem saldo final", () => {
  // O lerCsv procura esses nomes nas colunas do extrato do banco.
  expect(achar(/>[^<>{}=;()]*\b(?:lançamentos?|recorrências?|saldo final)\b[^<>{}=;()]*<|"[^"\n]*\b(?:lançamentos?|recorrências?|saldo final)\b[^"\n]*"/gi, /lerCsv/)).toEqual([]);
});

it("o botão que grava se chama Salvar", () => {
  expect(achar(/"(?:Salvar (?:transação|alterações|limites|meta|cartão)|Criar meta)"/g)).toEqual([]);
});

it("avisos de uma frase terminam com ponto e não têm exclamação", () => {
  const avisos = ARQUIVOS.flatMap((arquivo) => [...lerArquivo(arquivo).matchAll(/toast(?:\.\w+)?\((["`])([^"`]*)\1|feito: (")([^"]*)"/g)].map((achado) => achado[2] ?? achado[4]));
  expect(avisos.length).toBeGreaterThan(5);
  expect(avisos.filter((aviso) => !/[.?}]$/.test(aviso) || aviso.includes("!"))).toEqual([]);
});

it("títulos só têm maiúscula na primeira palavra e em nomes próprios", () => {
  const titulos = achar(/titulo="[^"]+"/g).filter((titulo) => /"\S+ (?:.* )?[A-ZÀ-Ú][a-zà-ú]/.test(titulo.replace(/Excel|Octapod|Saúde|Educação|Google/g, "")));
  expect(titulos).toEqual([]);
});
