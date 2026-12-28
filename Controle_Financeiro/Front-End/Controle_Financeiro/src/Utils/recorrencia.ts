import dayjs from "dayjs";
import "dayjs/locale/pt-br";

/** Quantos meses o seletor "Até" oferece. */
const MESES_NO_SELETOR = 60;
/** Mesmo limite da API: o primeiro lançamento pode ser de até 12 meses atrás. */
const MESES_NO_PASSADO = 12;

/** Opções do seletor de mês final, a partir do mês da data, com valor "YYYY-MM-01". */
export function mesesFinais(aPartirDe: string) {
  const inicio = dayjs(aPartirDe).startOf("month");
  if (!inicio.isValid()) return [];
  return Array.from({ length: MESES_NO_SELETOR }, (_, i) => {
    const mes = inicio.add(i, "month");
    return { valor: mes.format("YYYY-MM-DD"), rotulo: nomeDoMesFinal(mes.format("YYYY-MM-DD")) };
  });
}

/** "2027-12-01" vira "dezembro de 2027". */
export function nomeDoMesFinal(mesFinal: string) {
  return dayjs(mesFinal).locale("pt-br").format("MMMM [de] YYYY");
}

/** Explica, antes de salvar, quando a recorrência entra e quantas transações são lançadas na hora. */
export function resumoDaRepeticao(data: string, hoje: string, mesFinal: string | null = null) {
  if (!data) return "Escolha a data: a transação se repete nesse dia, todo mês.";

  const primeira = dayjs(data);
  if (primeira.isBefore(dayjs(hoje).subtract(MESES_NO_PASSADO, "month"), "day")) {
    return "A primeira data pode ser de, no máximo, 12 meses atrás.";
  }

  const dia = primeira.date();
  const mesesCurtos = dia > 28 ? " Nos meses mais curtos, entra no último dia." : "";
  if (primeira.isAfter(hoje, "day")) {
    return `Entra sozinha todo dia ${dia}, a partir de ${primeira.format("DD/MM/YYYY")}.${mesesCurtos}`;
  }

  // Somar a partir da primeira data mantém o dia original depois de um mês curto.
  let quantidade = 1;
  const noMes = (indice: number) => primeira.add(indice, "month");
  while (!noMes(quantidade).isAfter(hoje, "day") && !(mesFinal && noMes(quantidade).isAfter(mesFinal, "month"))) quantidade++;

  const agora =
    quantidade === 1
      ? `A de ${primeira.format("DD/MM")} entra agora.`
      : `As ${quantidade} que já passaram, de ${primeira.format("DD/MM/YYYY")} a ${noMes(quantidade - 1).format("DD/MM/YYYY")}, entram agora.`;
  return `Entra sozinha todo dia ${dia}. ${agora}${mesesCurtos}`;
}
