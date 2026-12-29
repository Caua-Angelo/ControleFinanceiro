import type { ClipboardEvent, ChangeEvent } from "react";
import { lerValor } from "./lerValor";
import { semSimboloDeMoeda, simboloDaMoeda } from "./moeda";

/** Até 999.999.999,99: mais algarismos são ignorados. */
const MAXIMO_DE_ALGARISMOS = 11;

const formatar = (numero: number) => numero.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Valor guardado para um campo em reais: 1234.5 vira "1.234,50". */
export const valorParaCampo = (valor: number) => formatar(valor);

/** Os algarismos digitados, com os dois últimos nos centavos: "1234567" vira "12.345,67". Sem algarismos, fica vazio. */
export function formatarAlgarismos(texto: string): string {
  const algarismos = texto.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, MAXIMO_DE_ALGARISMOS);
  return algarismos === "" ? "" : formatar(Number(algarismos) / 100);
}

/** Um valor colado é lido como está escrito: "1.200,50" e "1200" continuam 1.200,50 e 1.200,00. */
export function formatarColado(texto: string): string {
  const numero = lerValor(semSimboloDeMoeda(texto));
  return numero === null ? formatarAlgarismos(texto) : formatar(Math.min(numero, 999_999_999.99));
}

/** Atributos de um campo de valor que se formata ao digitar, com o símbolo da moeda da conta. `valor` vem sem o símbolo, como "1.234,56". */
export function atributosDoValor(valor: string, onMudar: (valor: string) => void) {
  return {
    type: "text",
    inputMode: "numeric" as const,
    autoComplete: "off",
    value: valor === "" ? "" : `${simboloDaMoeda()} ${valor}`,
    onChange: (evento: ChangeEvent<HTMLInputElement>) => onMudar(formatarAlgarismos(evento.target.value)),
    onPaste: (evento: ClipboardEvent<HTMLInputElement>) => {
      evento.preventDefault();
      onMudar(formatarColado(evento.clipboardData.getData("text")));
    },
  };
}
