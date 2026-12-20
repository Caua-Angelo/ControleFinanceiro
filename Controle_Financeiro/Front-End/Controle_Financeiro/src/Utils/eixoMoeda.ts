// Rótulo curto para o eixo dos gráficos, para caber no celular: "R$ 350", "R$ 1,5 mil", "R$ 12 mil".
export function formatarEixoMoeda(valor: number): string {
  const absoluto = Math.abs(valor);
  const sinal = valor < 0 ? "-" : "";

  if (absoluto < 1000) return `${sinal}R$ ${Math.round(absoluto)}`;

  const milhares = absoluto / 1000;
  const texto = milhares.toLocaleString("pt-BR", { maximumFractionDigits: milhares < 10 ? 1 : 0 });
  return `${sinal}R$ ${texto} mil`;
}
