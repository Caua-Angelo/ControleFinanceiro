import { semSimboloDeMoeda } from "./moeda";

const semAcento = (texto: string) => texto.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** "R$ 1.234,56", "US$ 1.234,56", "1234,56" e "1234.56" viram "1234.56"; "45" continua "45". Null quando o texto não é um valor. */
function valorDigitado(texto: string): string | null {
  const limpo = semSimboloDeMoeda(texto).trim();
  if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(limpo)) return limpo.replaceAll(".", "").replace(",", ".");
  if (/^\d+([.,]\d{1,2})?$/.test(limpo)) return limpo.replace(",", ".");
  return null;
}

/** Diz se um lançamento combina com a busca, pela descrição (todas as palavras, sem acento) ou por um dos valores. */
export function criarBusca(texto: string): (descricao: string, valores: number[]) => boolean {
  const palavras = semAcento(texto).split(/\s+/).filter(Boolean);
  const valor = valorDigitado(texto);

  return (descricao, valores) => {
    const alvo = semAcento(descricao);
    if (palavras.every((palavra) => alvo.includes(palavra))) return true;
    if (valor === null) return false;
    // Sem centavos, vale qualquer valor com aqueles reais: "45" acha 45,00 e 45,90.
    return valores.some((v) => (valor.includes(".") ? v.toFixed(2).startsWith(valor) : v.toFixed(2).split(".")[0] === String(Number(valor))));
  };
}
