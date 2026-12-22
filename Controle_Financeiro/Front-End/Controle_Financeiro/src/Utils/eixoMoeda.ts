import type { OpcoesOcultar } from "./formatarValor";

// Rótulo curto para o eixo dos gráficos, para caber no celular: "R$ 350", "R$ 1,5 mil", "R$ 12 mil".
// Com os valores escondidos, o eixo fica sem números.
export function formatarEixoMoeda(valor: number, { oculto = false }: OpcoesOcultar = {}): string {
  if (oculto) return "";
  const absoluto = Math.abs(valor);
  const sinal = valor < 0 ? "-" : "";

  if (absoluto < 1000) return `${sinal}R$ ${Math.round(absoluto)}`;

  const milhares = absoluto / 1000;
  const texto = milhares.toLocaleString("pt-BR", { maximumFractionDigits: milhares < 10 ? 1 : 0 });
  return `${sinal}R$ ${texto} mil`;
}
