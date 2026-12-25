import { strFromU8, unzipSync } from "fflate";
import type { jsPDF } from "jspdf";
import { expect } from "vitest";

export function lerBytes(arquivo: Blob) {
  return new Promise<Uint8Array>((resolve, reject) => {
    const leitor = new FileReader();
    leitor.onload = () => resolve(new Uint8Array(leitor.result as ArrayBuffer));
    leitor.onerror = () => reject(leitor.error);
    leitor.readAsArrayBuffer(arquivo);
  });
}

/** Abre o .xlsx e devolve cada aba como linhas de células, com o tipo gravado no arquivo. */
export async function abrirExcel(arquivo: Blob) {
  const partes = unzipSync(await lerBytes(arquivo));
  const xml = (nome: string) => new DOMParser().parseFromString(strFromU8(partes[nome]), "application/xml");
  const textos = [...xml("xl/sharedStrings.xml").getElementsByTagName("si")].map((si) => si.textContent ?? "");
  const nomes = [...xml("xl/workbook.xml").getElementsByTagName("sheet")].map((s) => s.getAttribute("name"));
  const abas = nomes.map((_, indice) =>
    [...xml(`xl/worksheets/sheet${indice + 1}.xml`).getElementsByTagName("row")].map((linha) =>
      [...linha.getElementsByTagName("c")]
        .filter((celula) => celula.textContent !== "")
        .map((celula) => {
          expect(celula.getElementsByTagName("f")).toHaveLength(0);
          return celula.getAttribute("t") === "s" ? textos[Number(celula.textContent)] : Number(celula.textContent);
        }),
    ),
  );
  return { nomes, abas };
}

/** Número com que o Excel guarda uma data. */
export const serie = (data: string) => Date.parse(`${data}T00:00:00Z`) / 86_400_000 + 25_569;

/** Textos do PDF, na ordem em que foram escritos. */
export function textosDo(pdf: jsPDF) {
  return [...pdf.output().matchAll(/\((.*?[^\\])\) Tj/g)].map(([, texto]) => texto.replace(/\\([()])/g, "$1").replaceAll("\u00A0", " "));
}
